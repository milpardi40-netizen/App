import type { RealtimeChannel, User } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { supabase } from './supabase';
import { adminClient } from './educationAdmin';
import { MANAGEMENT_BUILD } from './features';
import { readableSupabaseError } from './errors';
import { requireOnlineAudioEnabled } from './onlineAudioPolicy';

export interface RealContact {
  id: string;
  conversationId: string;
  displayName: string;
  avatarEmoji: string;
  englishLevel: string;
  lastSeen: string | null;
}

/** Everyone in a thread can send text, voice notes, photos, video, files and stickers. */
export type DirectMessageType = 'text' | 'voice' | 'system' | 'image' | 'video' | 'file' | 'sticker';

/** Attachment kinds that are uploaded to the private media bucket. */
export type ChatAttachmentKind = 'image' | 'video' | 'file';

export interface DirectMessage {
  id: string;
  conversationId: string;
  senderId: string;
  type: DirectMessageType;
  body: string | null;
  mediaPath: string | null;
  readAt: string | null;
  createdAt: string;
  /** Original file name, kept for the download chip. */
  mediaName?: string | null;
  mediaMime?: string | null;
  mediaSize?: number | null;
  /** Set when the sender rewrote the text of the message. */
  editedAt?: string | null;
}

/** Private bucket for photos, video and files. Voice notes keep their own bucket. */
export const CHAT_MEDIA_BUCKET = 'chat-media';
export const CHAT_VOICE_BUCKET = 'chat-voice';
export const CHAT_ATTACHMENT_LIMIT_BYTES = 24 * 1024 * 1024;

export const CHAT_ATTACHMENT_LABEL: Record<DirectMessageType, string> = {
  text: 'پیام',
  voice: 'پیام صوتی',
  system: '',
  image: '📷 عکس',
  video: '🎬 ویدیو',
  file: '📎 فایل',
  sticker: 'استیکر',
};

/** Learners use the anonymous/learner session; the manager APK uses the manager session. */
function chatDb() {
  return MANAGEMENT_BUILD ? adminClient() : supabase;
}

function isMissingChatModerationSchema(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  return error.code === '42P01' || error.code === 'PGRST205'
    || (/user_chat_access|chat_conversation_moderation/.test(error.message || '')
      && /not found|does not exist|schema cache/i.test(error.message || ''));
}

export { SUPABASE_NOT_CONFIGURED_MESSAGE, readableSupabaseError } from './errors';

const HIDDEN_CONVERSATIONS_KEY = 'milo_hidden_conversations_v1';

async function getHiddenConversationIds(): Promise<Set<string>> {
  try {
    const raw = Platform.OS === 'web'
      ? (typeof window === 'undefined' ? null : window.localStorage.getItem(HIDDEN_CONVERSATIONS_KEY))
      : await AsyncStorage.getItem(HIDDEN_CONVERSATIONS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(parsed) ? parsed.filter(value => typeof value === 'string') : []);
  } catch {
    return new Set();
  }
}

async function writeHiddenConversationIds(hidden: Set<string>): Promise<void> {
  const value = JSON.stringify(Array.from(hidden).slice(-200));
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined') window.localStorage.setItem(HIDDEN_CONVERSATIONS_KEY, value);
  } else {
    await AsyncStorage.setItem(HIDDEN_CONVERSATIONS_KEY, value);
  }
}

async function hideConversationLocally(conversationId: string): Promise<void> {
  try {
    const hidden = await getHiddenConversationIds();
    hidden.add(conversationId);
    await writeHiddenConversationIds(hidden);
  } catch {
    // Continue with the RLS-protected remote delete when local storage is full.
  }
}

async function unhideConversationLocally(conversationId: string): Promise<void> {
  try {
    const hidden = await getHiddenConversationIds();
    if (hidden.delete(conversationId)) await writeHiddenConversationIds(hidden);
  } catch {
    // A remote contact remains authoritative if local storage is unavailable.
  }
}

export async function ensureChatIdentity(displayName = 'زبان‌آموز'): Promise<User> {
  const { data: sessionData } = await chatDb().auth.getSession();
  if (MANAGEMENT_BUILD) {
    // The manager never gets an anonymous identity and keeps the profile name set by the backend.
    const managerUser = sessionData.session?.user ?? null;
    if (!managerUser) throw new Error('ADMIN_REQUIRED');
    return managerUser;
  }
  let user = sessionData.session?.user ?? null;
  if (!user) {
    const { data, error } = await chatDb().auth.signInAnonymously();
    if (error || !data.user) throw new Error(readableSupabaseError(error));
    user = data.user;
  }

  const { error: profileError } = await chatDb().from('profiles').upsert(
    { id: user.id, display_name: displayName, last_seen: new Date().toISOString() },
    { onConflict: 'id' },
  );
  if (profileError) throw new Error(readableSupabaseError(profileError));
  return user;
}

/**
 * True when the given conversation id is the thread that backs a support request.
 * Used to route in-app chat banners without trusting user-controlled names.
 * Returns false on any failure (offline, RLS, missing table), so callers
 * default to the regular peer room experience.
 */
export async function isSupportConversationId(conversationId: string): Promise<boolean> {
  if (!conversationId) return false;
  try {
    const { data, error } = await chatDb()
      .from('support_requests')
      .select('conversation_id')
      .eq('conversation_id', conversationId)
      .maybeSingle();
    if (error) return false;
    return !!data;
  } catch {
    return false;
  }
}

/** True when a send/read failed because the learner is no longer a member of the conversation. */
export function isConversationClosedError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error ?? '');
  return /این گفتگو دیگر فعال نیست|row-level security policy for table "messages"/.test(message);
}

/**
 * After the manager closes a support conversation, the server hands out a fresh
 * one. Returns the replacement id when it differs from the current conversation.
 */
export async function recoverSupportConversation(currentConversationId: string): Promise<string | null> {
  if (MANAGEMENT_BUILD) return null;
  try {
    const fresh = await ensureSupportConversation();
    return fresh && fresh !== currentConversationId ? fresh : null;
  } catch {
    return null;
  }
}

/** One private conversation per learner with the manager. Returns the conversation id. */
export async function ensureSupportConversation(displayName = 'زبان‌آموز'): Promise<string> {
  await ensureChatIdentity(displayName);
  const { data, error } = await chatDb().rpc('ensure_support_conversation', { p_display_name: displayName });
  if (error && /SUPPORT_UNAVAILABLE/.test(String(error.message))) {
    throw new Error('حساب پشتیبانی هنوز در پایگاه‌داده ثبت نشده است. ایمیل مدیر را در جدول education_admins ثبت کنید.');
  }
  if (error || typeof data !== 'string') throw new Error(readableSupabaseError(error));
  await unhideConversationLocally(data);
  return data;
}

export async function createRealContactInvite(displayName = 'زبان‌آموز'): Promise<string> {
  await ensureChatIdentity(displayName);
  const { data, error } = await chatDb().rpc('create_contact_invite', { p_display_name: displayName });
  if (error || typeof data !== 'string') throw new Error(readableSupabaseError(error));
  return data;
}

export async function claimRealContactInvite(code: string, displayName = 'زبان‌آموز'): Promise<string> {
  await ensureChatIdentity(displayName);
  const { data, error } = await chatDb().rpc('claim_contact_invite', {
    p_code: code.trim(),
    p_display_name: displayName,
  });
  if (error || typeof data !== 'string') throw new Error(readableSupabaseError(error));
  await unhideConversationLocally(data);
  return data;
}

export async function listRealContacts(includeDeleted = false): Promise<RealContact[]> {
  const currentUser = await ensureChatIdentity();
  const { data: accessControl, error: accessError } = await chatDb()
    .from('user_chat_access')
    .select('is_blocked')
    .eq('user_id', currentUser.id)
    .maybeSingle();
  if (accessError && !isMissingChatModerationSchema(accessError)) throw new Error(readableSupabaseError(accessError));
  if (accessControl?.is_blocked) return [];

  const { data, error } = await chatDb()
    .from('learning_contacts')
    .select('conversation_id,created_at,contact_id')
    .order('created_at', { ascending: false });
  if (error) throw new Error(readableSupabaseError(error));

  if (!data?.length) return [];
  const hiddenConversationIds = await getHiddenConversationIds();
  let visibleRows = data.filter(row => !hiddenConversationIds.has(row.conversation_id));
  if (!visibleRows.length) return [];
  const { data: moderationRows, error: moderationError } = await chatDb()
    .from('chat_conversation_moderation')
    .select('conversation_id,deleted_at')
    .in('conversation_id', visibleRows.map(row => row.conversation_id));
  if (moderationError && !isMissingChatModerationSchema(moderationError)) throw new Error(readableSupabaseError(moderationError));
  const deletedIds = new Set((moderationRows || [])
    .filter(row => Boolean(row.deleted_at))
    .map(row => row.conversation_id));
  if (!includeDeleted) visibleRows = visibleRows.filter(row => !deletedIds.has(row.conversation_id));
  if (!visibleRows.length) return [];
  // contact_id references auth.users, not profiles. Fetch profiles separately;
  // both queries remain subject to the current user's RLS policies.
  const { data: profiles, error: profilesError } = await chatDb()
    .from('profiles')
    .select('id,display_name,avatar_emoji,english_level,last_seen')
    .in('id', Array.from(new Set(visibleRows.map((row) => row.contact_id))));
  if (profilesError) throw new Error(readableSupabaseError(profilesError));
  const profilesById = new Map((profiles || []).map((profile) => [profile.id, profile]));

  return visibleRows.flatMap((row) => {
    const contact = profilesById.get(row.contact_id);
    if (!contact) return [];
    return [{
      id: contact.id,
      conversationId: row.conversation_id,
      displayName: contact.display_name,
      avatarEmoji: contact.avatar_emoji || '🙂',
      englishLevel: contact.english_level || 'Foundation',
      lastSeen: contact.last_seen ?? null,
    } satisfies RealContact];
  });
}

export async function deleteConversationForMe(conversationId: string): Promise<'deleted' | 'hidden'> {
  if (!conversationId) throw new Error('گفتگو مشخص نیست.');
  // Hide first so deletion remains responsive and private on this device even
  // while offline or before the production database receives the new grant.
  await hideConversationLocally(conversationId);
  try {
    const user = await ensureChatIdentity();
    const { error } = await chatDb()
      .from('learning_contacts')
      .delete()
      .eq('user_id', user.id)
      .eq('conversation_id', conversationId);
    if (error) return 'hidden';
    return 'deleted';
  } catch {
    return 'hidden';
  }
}

function mapMessage(row: any): DirectMessage {
  return {
    id: row.id,
    conversationId: row.conversation_id,
    senderId: row.sender_id,
    type: row.message_type as DirectMessageType,
    body: row.body,
    mediaPath: row.media_path,
    readAt: row.read_at,
    createdAt: row.created_at,
    mediaName: row.media_name ?? null,
    mediaMime: row.media_mime ?? null,
    mediaSize: typeof row.media_size === 'number' ? row.media_size : null,
    editedAt: row.edited_at ?? null,
  };
}

export async function listMessages(conversationId: string): Promise<DirectMessage[]> {
  await ensureChatIdentity();
  const { data, error } = await chatDb()
    .from('messages')
    .select('*')
    .eq('conversation_id', conversationId)
    .order('created_at', { ascending: false })
    .limit(200);
  if (error) throw new Error(readableSupabaseError(error));
  return (data || []).reverse().map(mapMessage);
}

export async function sendTextMessage(conversationId: string, body: string): Promise<DirectMessage> {
  const user = await ensureChatIdentity();
  const clean = body.trim();
  if (!clean) throw new Error('پیام خالی است.');
  const { data, error } = await chatDb()
    .from('messages')
    .insert({ conversation_id: conversationId, sender_id: user.id, message_type: 'text', body: clean })
    .select('*')
    .single();
  if (error || !data) throw new Error(readableSupabaseError(error));
  return mapMessage(data);
}

/**
 * System markers sync the shared conversation plan (e.g. the chosen lesson) and
 * are never rendered as chat content. The push trigger only announces a new
 * message without leaking the marker body.
 */
/**
 * Database without the media migration: the raw Postgres error is useless to a
 * learner, so every attachment path explains the one-paste fix instead.
 */
const CHAT_MEDIA_SETUP_HINT = 'برای ارسال عکس، ویدیو و فایل یک‌بار فایل SETUP-CHAT-MEDIA-ONCE.sql را در Supabase اجرا کنید.';

function friendlyAttachmentError(error: { message?: string; code?: string } | null | undefined, fallback: string): string {
  const message = error?.message || '';
  if (/message_type_check|violates check constraint|chat-media|bucket not found|not found/i.test(message)) return CHAT_MEDIA_SETUP_HINT;
  if (/row-level security|permission denied/i.test(message)) return 'اجازهٔ ارسال این فایل در این گفتگو وجود ندارد.';
  if (/exceeded the maximum allowed size|too large/i.test(message)) return 'حجم فایل بیش از حد مجاز است (۲۴ مگابایت).';
  return message ? readableSupabaseError(error as never) : fallback;
}

/** Random suffix keeps two uploads in the same millisecond apart. */
function mediaSuffix(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

const MIME_TO_EXTENSION: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/heic': 'heic',
  'video/mp4': 'mp4',
  'video/quicktime': 'mov',
  'video/webm': 'webm',
  'audio/mpeg': 'mp3',
  'audio/mp4': 'm4a',
  'application/pdf': 'pdf',
  'application/zip': 'zip',
  'text/plain': 'txt',
};

function extensionForMedia(name: string | undefined, mime: string): string {
  const fromName = (name || '').split('.').pop()?.toLowerCase();
  if (fromName && /^[a-z0-9]{1,5}$/.test(fromName)) return fromName;
  return MIME_TO_EXTENSION[mime] || 'bin';
}

/**
 * The metadata columns arrive with the media migration. Until it is applied the
 * insert is retried without them so sending keeps working on an older database.
 */
async function insertMessageRow(payload: Record<string, unknown>): Promise<DirectMessage> {
  const first = await chatDb().from('messages').insert(payload).select('*').single();
  if (!first.error && first.data) return mapMessage(first.data);
  const message = first.error?.message || '';
  if (/media_name|media_mime|media_size|edited_at|schema cache/i.test(message)) {
    const slim = { ...payload };
    delete slim.media_name;
    delete slim.media_mime;
    delete slim.media_size;
    delete slim.edited_at;
    const second = await chatDb().from('messages').insert(slim).select('*').single();
    if (!second.error && second.data) return mapMessage(second.data);
    throw new Error(friendlyAttachmentError(second.error, 'ارسال پیام ممکن نشد.'));
  }
  throw new Error(friendlyAttachmentError(first.error, 'ارسال پیام ممکن نشد.'));
}

/** Uploads a photo, video or file to the private bucket and posts it into the thread. */
export async function sendMediaMessage(
  conversationId: string,
  input: { uri: string; kind: ChatAttachmentKind; name?: string; mime?: string; size?: number; caption?: string },
): Promise<DirectMessage> {
  const user = await ensureChatIdentity();
  const mime = input.mime || (input.kind === 'image' ? 'image/jpeg' : input.kind === 'video' ? 'video/mp4' : 'application/octet-stream');
  const response = await fetch(input.uri);
  if (!response.ok) throw new Error('فایل خوانده نشد.');
  const buffer = await response.arrayBuffer();
  if (!buffer.byteLength) throw new Error('فایل خالی است.');
  if (buffer.byteLength > CHAT_ATTACHMENT_LIMIT_BYTES) throw new Error('حجم فایل باید کمتر از ۲۴ مگابایت باشد.');

  const name = input.name || `${input.kind}-${mediaSuffix()}.${extensionForMedia(undefined, mime)}`;
  const mediaPath = `${conversationId}/${user.id}/${mediaSuffix()}-${Math.random().toString(36).slice(2, 6)}.${extensionForMedia(name, mime)}`;
  const { error: uploadError } = await chatDb().storage
    .from(CHAT_MEDIA_BUCKET)
    .upload(mediaPath, buffer, { contentType: mime, upsert: false });
  if (uploadError) throw new Error(friendlyAttachmentError(uploadError, 'بارگذاری فایل ممکن نشد.'));

  try {
    return await insertMessageRow({
      conversation_id: conversationId,
      sender_id: user.id,
      message_type: input.kind,
      body: (input.caption || '').trim() || CHAT_ATTACHMENT_LABEL[input.kind],
      media_path: mediaPath,
      media_name: name,
      media_mime: mime,
      media_size: buffer.byteLength,
    });
  } catch (error) {
    await chatDb().storage.from(CHAT_MEDIA_BUCKET).remove([mediaPath]);
    throw error;
  }
}

/** Stickers and emoji boards travel as their own message type so they render large. */
export async function sendStickerMessage(conversationId: string, sticker: string): Promise<DirectMessage> {
  const user = await ensureChatIdentity();
  const clean = sticker.trim();
  if (!clean) throw new Error('استیکر خالی است.');
  return insertMessageRow({
    conversation_id: conversationId,
    sender_id: user.id,
    message_type: 'sticker',
    body: clean,
  });
}

/** Rewriting keeps the original row (and its position) and stamps the edit time. */
export async function editTextMessage(messageId: string, body: string): Promise<DirectMessage> {
  await ensureChatIdentity();
  const clean = body.trim();
  if (!clean) throw new Error('پیام خالی است.');
  const editedAt = new Date().toISOString();
  const first = await chatDb().from('messages').update({ body: clean, edited_at: editedAt }).eq('id', messageId).select('*').single();
  if (!first.error && first.data) return mapMessage(first.data);
  if (/edited_at|schema cache/i.test(first.error?.message || '')) {
    const second = await chatDb().from('messages').update({ body: clean }).eq('id', messageId).select('*').single();
    if (!second.error && second.data) return { ...mapMessage(second.data), editedAt };
    throw new Error(readableSupabaseError(second.error));
  }
  throw new Error(readableSupabaseError(first.error));
}

export async function sendSystemMessage(conversationId: string, body: string): Promise<DirectMessage> {
  const user = await ensureChatIdentity();
  const clean = body.trim();
  if (!clean) throw new Error('پیام خالی است.');
  const { data, error } = await chatDb()
    .from('messages')
    .insert({ conversation_id: conversationId, sender_id: user.id, message_type: 'system', body: clean })
    .select('*')
    .single();
  if (error || !data) throw new Error(readableSupabaseError(error));
  return mapMessage(data);
}

/** Publish my current course level so a conversation partner can compute our shared level. */
export async function syncMyEnglishLevel(cefr: string): Promise<void> {
  const user = await ensureChatIdentity();
  const { error } = await chatDb().from('profiles').update({ english_level: cefr }).eq('id', user.id);
  if (error) throw new Error(readableSupabaseError(error));
}

/** The other participant's stored level for one direct conversation, when readable. */
export async function getPartnerEnglishLevel(conversationId: string): Promise<string | null> {
  const user = await ensureChatIdentity();
  const { data: row, error } = await chatDb()
    .from('learning_contacts')
    .select('contact_id')
    .eq('conversation_id', conversationId)
    .eq('user_id', user.id)
    .maybeSingle();
  if (error || !row) return null;
  const { data: profile, error: profileError } = await chatDb()
    .from('profiles')
    .select('english_level')
    .eq('id', row.contact_id)
    .maybeSingle();
  if (profileError) return null;
  return profile?.english_level ?? null;
}

export async function sendVoiceMessage(
  conversationId: string,
  audioUri: string,
  durationSeconds: number,
): Promise<DirectMessage> {
  requireOnlineAudioEnabled();
  const user = await ensureChatIdentity();
  const response = await fetch(audioUri);
  if (!response.ok) throw new Error('فایل صوتی خوانده نشد.');
  const audio = await response.arrayBuffer();
  if (!audio.byteLength) throw new Error('فایل صوتی خالی است.');
  if (audio.byteLength > 12 * 1024 * 1024) throw new Error('پیام صوتی باید کمتر از ۱۲ مگابایت باشد.');

  const extension = audioUri.toLowerCase().includes('.webm') ? 'webm' : 'm4a';
  const mediaPath = `${conversationId}/${user.id}/${Date.now()}-${Math.random().toString(36).slice(2)}.${extension}`;
  const { error: uploadError } = await chatDb().storage
    .from('chat-voice')
    .upload(mediaPath, audio, { contentType: extension === 'webm' ? 'audio/webm' : 'audio/mp4', upsert: false });
  if (uploadError) throw new Error(friendlyAttachmentError(uploadError, 'بارگذاری فایل ممکن نشد.'));

  const { data, error } = await chatDb()
    .from('messages')
    .insert({
      conversation_id: conversationId,
      sender_id: user.id,
      message_type: 'voice',
      body: String(Math.max(1, Math.round(durationSeconds))),
      media_path: mediaPath,
    })
    .select('*')
    .single();
  if (error || !data) {
    await chatDb().storage.from('chat-voice').remove([mediaPath]);
    throw new Error(readableSupabaseError(error));
  }
  return mapMessage(data);
}

/** Signed URL for a voice note, photo, video or file. Links expire after an hour. */
export async function getChatMediaUrl(mediaPath: string, type: DirectMessageType = 'voice'): Promise<string> {
  await ensureChatIdentity();
  const bucket = type === 'voice' ? CHAT_VOICE_BUCKET : CHAT_MEDIA_BUCKET;
  const { data, error } = await chatDb().storage.from(bucket).createSignedUrl(mediaPath, 60 * 60);
  if (error || !data?.signedUrl) throw new Error(readableSupabaseError(error));
  return data.signedUrl;
}

export function getVoiceMessageUrl(mediaPath: string): Promise<string> {
  return getChatMediaUrl(mediaPath, 'voice');
}

export async function currentChatUserId(): Promise<string | null> {
  const { data } = await chatDb().auth.getSession();
  return data.session?.user.id ?? null;
}

export type SupportRequestStatus = 'open' | 'resolved';

export interface AdminChatModeration {
  blockedUsers: Record<string, boolean>;
  deletedConversations: Record<string, boolean>;
}

export async function loadAdminChatModeration(
  userIds: string[],
  conversationIds: string[],
): Promise<AdminChatModeration> {
  if (!MANAGEMENT_BUILD) throw new Error('ADMIN_REQUIRED');
  await ensureChatIdentity();
  const [accessResult, moderationResult] = await Promise.all([
    userIds.length
      ? chatDb().from('user_chat_access').select('user_id,is_blocked').in('user_id', userIds)
      : Promise.resolve({ data: [], error: null }),
    conversationIds.length
      ? chatDb().from('chat_conversation_moderation').select('conversation_id,deleted_at').in('conversation_id', conversationIds)
      : Promise.resolve({ data: [], error: null }),
  ]);
  if (isMissingChatModerationSchema(accessResult.error) || isMissingChatModerationSchema(moderationResult.error)) {
    throw new Error('برای کنترل دسترسی و حذف گفتگو، فایل supabase/SETUP-MULTI-CONTACT-ADMIN-ONCE.sql را ابتدا در SQL Editor داشبورد Supabase اجرا کنید.');
  }
  if (accessResult.error) throw new Error(readableSupabaseError(accessResult.error));
  if (moderationResult.error) throw new Error(readableSupabaseError(moderationResult.error));
  return {
    blockedUsers: Object.fromEntries((accessResult.data || []).map(row => [row.user_id, Boolean(row.is_blocked)])),
    deletedConversations: Object.fromEntries((moderationResult.data || []).map(row => [row.conversation_id, Boolean(row.deleted_at)])),
  };
}

export async function setChatUserBlocked(userId: string, blocked: boolean): Promise<void> {
  if (!MANAGEMENT_BUILD) throw new Error('ADMIN_REQUIRED');
  const { error } = await chatDb().rpc('admin_set_chat_access', {
    p_user_id: userId,
    p_blocked: blocked,
    p_reason: blocked ? 'مدیریت دسترسی گفتگو' : null,
  });
  if (error) throw new Error(readableSupabaseError(error));
}

export async function setChatConversationDeleted(conversationId: string, deleted: boolean): Promise<void> {
  if (!MANAGEMENT_BUILD) throw new Error('ADMIN_REQUIRED');
  const { error } = await chatDb().rpc('admin_set_conversation_deleted', {
    p_conversation_id: conversationId,
    p_deleted: deleted,
  });
  if (error) throw new Error(readableSupabaseError(error));
}

export async function listSupportRequestStatuses(): Promise<Record<string, SupportRequestStatus>> {
  await ensureChatIdentity();
  const { data, error } = await chatDb()
    .from('support_requests')
    .select('conversation_id,status');
  if (error) throw new Error(readableSupabaseError(error));
  return Object.fromEntries((data || []).map(row => [
    row.conversation_id,
    row.status === 'resolved' ? 'resolved' : 'open',
  ]));
}

export async function updateSupportRequestStatus(
  conversationId: string,
  status: SupportRequestStatus,
): Promise<void> {
  const user = await ensureChatIdentity();
  if (!MANAGEMENT_BUILD) throw new Error('ADMIN_REQUIRED');
  const { data, error } = await chatDb()
    .from('support_requests')
    .update({ status })
    .eq('conversation_id', conversationId)
    .eq('manager_id', user.id)
    .select('conversation_id');
  if (error) throw new Error(readableSupabaseError(error));
  if (!data?.length) throw new Error('درخواست پشتیبانی پیدا نشد یا دسترسی کافی نیست.');
}

export function subscribeToMessages(
  conversationId: string,
  onMessage: (message: DirectMessage) => void,
  /** Optional live refresh for edits made by either side. */
  onUpdate?: (message: DirectMessage) => void,
): RealtimeChannel {
  const channel = chatDb()
    .channel(`messages:${conversationId}`)
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'messages', filter: `conversation_id=eq.${conversationId}` },
      (payload) => onMessage(mapMessage(payload.new)),
    );
  if (onUpdate) {
    channel.on(
      'postgres_changes',
      { event: 'UPDATE', schema: 'public', table: 'messages', filter: `conversation_id=eq.${conversationId}` },
      (payload) => onUpdate(mapMessage(payload.new)),
    );
  }
  return channel.subscribe();
}

export async function unsubscribeFromMessages(channel: RealtimeChannel | null): Promise<void> {
  if (channel) await chatDb().removeChannel(channel);
}

// ---------------------------------------------------------------------------
// Conference rooms (four seats)
//
// The room's decisions travel as system markers in the message log; only seat
// membership needs the server, because RLS cannot let a stranger add themselves
// to a conversation. When the room migration has not been applied yet, these
// helpers report it plainly instead of failing with a raw PostgREST error.
// ---------------------------------------------------------------------------

export interface ConversationMemberRow {
  id: string;
  displayName: string;
  avatarEmoji: string;
  englishLevel: string;
  lastSeen: string | null;
}

/** Postgres/PostgREST answers that mean «the room migration is not applied yet». */
export function isMissingRoomSchema(error: unknown): boolean {
  const value = error as { code?: string; message?: string } | null;
  if (!value) return false;
  if (value.code === '42P01' || value.code === 'PGRST205' || value.code === 'PGRST202' || value.code === '42883') return true;
  return /conversation_rooms|conversation_room_seats|room_invites|join_room_by_code|create_room_invite|leave_conversation_room/i
    .test(value.message || '') && /not found|does not exist|schema cache|unknown function/i.test(value.message || '');
}

export const ROOM_SETUP_MESSAGE = 'اتاق چندنفره هنوز روی سرور آماده نشده است؛ فایل SETUP-CONVERSATION-ROOMS-ONCE.sql باید یک بار اجرا شود.';

/** Everyone seated in a conversation, with the profile each client shows. */
export async function listConversationMembers(conversationId: string): Promise<ConversationMemberRow[]> {
  if (!conversationId) return [];
  await ensureChatIdentity();
  const { data: members, error } = await chatDb()
    .from('conversation_members')
    .select('user_id,joined_at')
    .eq('conversation_id', conversationId)
    .order('joined_at', { ascending: true });
  if (error) throw new Error(readableSupabaseError(error));
  const ids = (members || []).map(row => row.user_id);
  if (!ids.length) return [];
  const { data: profiles, error: profileError } = await chatDb()
    .from('profiles')
    .select('id,display_name,avatar_emoji,english_level,last_seen')
    .in('id', ids);
  if (profileError) throw new Error(readableSupabaseError(profileError));
  const byId = new Map((profiles || []).map(profile => [profile.id, profile]));
  return ids.flatMap(id => {
    const profile = byId.get(id);
    if (!profile) return [];
    return [{
      id,
      displayName: profile.display_name,
      avatarEmoji: profile.avatar_emoji || '🙂',
      englishLevel: profile.english_level || 'Foundation',
      lastSeen: profile.last_seen ?? null,
    } satisfies ConversationMemberRow];
  });
}

/** A six-digit code that seats one more learner in this room. */
export async function createRoomInvite(conversationId: string): Promise<string> {
  await ensureChatIdentity();
  const { data, error } = await chatDb().rpc('create_room_invite', { p_conversation_id: conversationId });
  if (error) throw new Error(isMissingRoomSchema(error) ? ROOM_SETUP_MESSAGE : readableSupabaseError(error));
  return String(data);
}

/** Join a room by code; returns the conversation to open. */
export async function joinRoomByCode(code: string, displayName = 'زبان‌آموز'): Promise<string> {
  await ensureChatIdentity();
  const { data, error } = await chatDb().rpc('join_room_by_code', { p_code: code.trim(), p_display_name: displayName });
  if (error) throw new Error(isMissingRoomSchema(error) ? ROOM_SETUP_MESSAGE : readableSupabaseError(error));
  return String(data);
}

/** Free my seat. History stays readable; the server hands the host over. */
export async function leaveConversationRoom(conversationId: string): Promise<{ hostId: string | null; seated: number }> {
  await ensureChatIdentity();
  const { data, error } = await chatDb().rpc('leave_conversation_room', { p_conversation_id: conversationId });
  if (error) throw new Error(isMissingRoomSchema(error) ? ROOM_SETUP_MESSAGE : readableSupabaseError(error));
  const value = (data ?? {}) as { host_id?: string | null; seated?: number };
  return { hostId: value.host_id ?? null, seated: Number(value.seated ?? 0) };
}
