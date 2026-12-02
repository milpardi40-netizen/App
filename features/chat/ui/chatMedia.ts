import { Linking, Platform } from 'react-native';
import { getChatMediaUrl, type DirectMessage } from '@/lib/conversations';

type CachedMediaUrl = { url: string; expiresAt: number };

const urlCache = new Map<string, CachedMediaUrl>();

/**
 * Signed Supabase URLs live for one hour. Cards resolve lazily and reuse the
 * link until it is about to expire, so scrolling a thread does not re-sign the
 * same photo or voice note on every render.
 */
export async function resolveMessageUrl(message: DirectMessage): Promise<string> {
  if (!message.mediaPath) throw new Error('فایل این پیام پیدا نشد.');
  const cached = urlCache.get(message.id);
  if (cached && cached.expiresAt > Date.now() + 60_000) return cached.url;
  const url = await getChatMediaUrl(message.mediaPath, message.type);
  urlCache.set(message.id, { url, expiresAt: Date.now() + 55 * 60_000 });
  return url;
}

/** Drop a cached link (used after an edit replaces the file of a message). */
export function forgetMessageUrl(messageId: string): void {
  urlCache.delete(messageId);
}

/** Opens a file or video in the platform viewer / a new browser tab. */
export async function openMediaExternally(url: string): Promise<void> {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined') window.open(url, '_blank', 'noopener,noreferrer');
    return;
  }
  await Linking.openURL(url);
}

/** Human readable file size, e.g. «۲٫۴ مگابایت». */
export function formatFileSize(bytes?: number | null): string {
  if (!bytes || bytes <= 0) return '';
  const units = ['بایت', 'کیلوبایت', 'مگابایت', 'گیگابایت'];
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  const rounded = value >= 10 || unit === 0 ? Math.round(value).toString() : value.toFixed(1).replace('.', '٫');
  return `${rounded.replace(/[0-9]/g, digit => '۰۱۲۳۴۵۶۷۸۹'[Number(digit)])} ${units[unit]}`;
}

/** Seconds → 0:07 / 1:24 for voice notes and video chips. */
export function formatDuration(seconds?: number | null): string {
  const total = Math.max(0, Math.round(seconds || 0));
  const minutes = Math.floor(total / 60);
  const rest = total % 60;
  return `${minutes}:${String(rest).padStart(2, '0')}`;
}

/** Voice notes store their length in `body`. */
export function voiceLength(message: DirectMessage): number {
  const parsed = Number(message.body);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

export function fileNameOf(message: DirectMessage): string {
  const name = (message.mediaName || '').trim();
  if (name) return name;
  const path = message.mediaPath || '';
  const tail = path.split('/').pop() || '';
  return tail || 'فایل پیوست';
}
