import { LocalizedText as Text, LocalizedTextInput as TextInput } from '@/components/LocalizedText';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { RecordingPresets, requestRecordingPermissionsAsync, setAudioModeAsync, useAudioRecorder } from 'expo-audio';
import { Check, FilePlus2, ImagePlus, Mic2, Pencil, Plus, Send, Smile, Sticker, Trash2, X } from 'lucide-react-native';
import { Colors, Radius, Spacing, Typography } from '@/lib/theme';
import { CHAT_EMOJI_GROUPS, CHAT_STICKERS, appendEmoji } from './chatStickers';
import type { PickTarget } from './chatPickers';
import {
  recorderDurationMillis,
  recorderFileUri,
  releaseRecordingMode,
  stopRecorder,
  useRecorderDurationMillis,
  type VoiceRecorder,
} from './chatRecorder';

const containsArabicScript = (value: string) => /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/.test(value);

type Panel = 'none' | 'attachments' | 'emoji' | 'stickers';

export type ChatComposerProps = {
  value: string;
  onChangeText: (text: string) => void;
  onSendText: () => void;
  onSendSticker: (sticker: string) => void;
  onPickAttachments: (target: PickTarget) => void;
  onSendVoice: (uri: string, seconds: number) => Promise<void>;
  onError: (message: string) => void;
  editingLabel?: string | null;
  onCancelEdit: () => void;
  onSaveEdit: () => void;
  busy?: boolean;
};

/**
 * Composer for the user ⇄ manager thread: text, gallery (photo/video/GIF),
 * documents, emoji, stickers and voice notes, plus the inline edit bar. It owns
 * no network code — the screen decides how each payload is sent.
 */
export function ChatComposer({
  value,
  onChangeText,
  onSendText,
  onSendSticker,
  onPickAttachments,
  onSendVoice,
  onError,
  editingLabel,
  onCancelEdit,
  onSaveEdit,
  busy = false,
}: ChatComposerProps) {
  const [panel, setPanel] = useState<Panel>('none');
  const [emojiGroup, setEmojiGroup] = useState(CHAT_EMOJI_GROUPS[0].id);
  const [recording, setRecording] = useState(false);
  const [sendingVoice, setSendingVoice] = useState(false);
  const recorder: VoiceRecorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const cancelRecording = useRef(false);
  // The native recorder is released by its own hook before this component's cleanup runs,
  // so the microphone state is tracked here instead of read back from a dead shared object.
  const recordingRef = useRef(false);
  const aliveRef = useRef(true);
  const durationMillis = useRecorderDurationMillis(recorder, recording, 250);

  const editing = Boolean(editingLabel);
  const trimmed = value.trim();
  const canSend = Boolean(trimmed) && !busy && !recording;
  const seconds = Math.max(0, Math.round(durationMillis / 1000));

  useEffect(() => {
    aliveRef.current = true;
    return () => {
      aliveRef.current = false;
      // Leaving the screen mid-recording must not leave the microphone open, and must not
      // touch the recorder once expo-audio has released it (that threw and froze the screen).
      if (!recordingRef.current) return;
      recordingRef.current = false;
      void stopRecorder(recorder);
      void releaseRecordingMode();
    };
  }, [recorder]);

  const togglePanel = (next: Panel) => setPanel(current => (current === next ? 'none' : next));

  const startRecording = async () => {
    if (recordingRef.current) return;
    try {
      const permission = await requestRecordingPermissionsAsync();
      if (!aliveRef.current) return;
      if (!permission?.granted) {
        onError('برای ارسال پیام صوتی اجازهٔ میکروفون لازم است.');
        return;
      }
      cancelRecording.current = false;
      setPanel('none');
      await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
      if (!aliveRef.current) {
        await releaseRecordingMode();
        return;
      }
      await recorder.prepareToRecordAsync();
      if (!aliveRef.current) return;
      recorder.record();
      recordingRef.current = true;
      setRecording(true);
    } catch {
      recordingRef.current = false;
      if (!aliveRef.current) return;
      setRecording(false);
      onError('ضبط صدا شروع نشد. میکروفون دستگاه را بررسی کنید.');
    }
  };

  const finishRecording = async (send: boolean) => {
    if (!recordingRef.current) {
      if (aliveRef.current) setRecording(false);
      return;
    }
    // The length must be read before stop(): the recorder state resets to 0.
    const length = Math.max(1, Math.round((recorderDurationMillis(recorder) || durationMillis) / 1000));
    recordingRef.current = false;
    try {
      await stopRecorder(recorder);
      await releaseRecordingMode();
      const uri = recorderFileUri(recorder);
      if (aliveRef.current) setRecording(false);
      if (!send || cancelRecording.current || !uri || !aliveRef.current) return;
      setSendingVoice(true);
      await onSendVoice(uri, length);
    } catch {
      if (aliveRef.current) {
        onError('پیام صوتی ارسال نشد.');
        setRecording(false);
      }
    } finally {
      if (aliveRef.current) setSendingVoice(false);
    }
  };

  return (
    <View style={styles.root}>
      {editing ? (
        <View style={styles.editBar}>
          <Pencil size={13} color={Colors.primary[600]} />
          <Text numberOfLines={1} style={styles.editLabel}>در حال ویرایش پیام</Text>
          <Pressable accessibilityRole="button" accessibilityLabel="انصراف از ویرایش" onPress={onCancelEdit} style={styles.editClose}>
            <X size={14} color={Colors.neutral[400]} />
          </Pressable>
        </View>
      ) : null}

      {recording ? (
        <View style={styles.recordingBar}>
          <View style={styles.recordingDot} />
          <Text style={styles.recordingTime}>{`${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`}</Text>
          <Text style={styles.recordingHint}>در حال ضبط… برای ارسال توقف کنید</Text>
          <Pressable accessibilityRole="button" accessibilityLabel="لغو ضبط" onPress={() => { cancelRecording.current = true; void finishRecording(false); }} style={styles.recordingAction}>
            <Trash2 size={15} color={Colors.error[300]} />
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="توقف و ارسال صوت" onPress={() => void finishRecording(true)} style={[styles.recordingAction, styles.recordingSend]}>
            {sendingVoice ? <ActivityIndicator size="small" color="#FFFFFF" /> : <Check size={16} color="#FFFFFF" />}
          </Pressable>
        </View>
      ) : null}

      {panel === 'attachments' ? (
        <View style={styles.tray}>
          <TrayButton icon={<ImagePlus size={18} color={Colors.primary[600]} />} label="عکس یا فیلم" onPress={() => { setPanel('none'); onPickAttachments('image'); }} />
          <TrayButton icon={<Sticker size={18} color={Colors.primary[600]} />} label="گیف" onPress={() => { setPanel('none'); onPickAttachments('gif'); }} />
          <TrayButton icon={<FilePlus2 size={18} color={Colors.primary[600]} />} label="فایل" onPress={() => { setPanel('none'); onPickAttachments('file'); }} />
          <TrayButton icon={<Mic2 size={18} color={Colors.primary[600]} />} label="پیام صوتی" onPress={() => void startRecording()} />
        </View>
      ) : null}

      {panel === 'emoji' || panel === 'stickers' ? (
        <View style={styles.emojiPanel}>
          <View style={styles.emojiTabs}>
            <Pressable accessibilityRole="tab" accessibilityLabel="ایموجی" accessibilityState={{ selected: panel === 'emoji' }} onPress={() => setPanel('emoji')} style={[styles.emojiTab, panel === 'emoji' && styles.emojiTabActive]}>
              <Text style={[styles.emojiTabText, panel === 'emoji' && styles.emojiTabTextActive]}>ایموجی</Text>
            </Pressable>
            <Pressable accessibilityRole="tab" accessibilityLabel="استیکر" accessibilityState={{ selected: panel === 'stickers' }} onPress={() => setPanel('stickers')} style={[styles.emojiTab, panel === 'stickers' && styles.emojiTabActive]}>
              <Text style={[styles.emojiTabText, panel === 'stickers' && styles.emojiTabTextActive]}>استیکر</Text>
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel="بستن پنل ایموجی و استیکر" onPress={() => setPanel('none')} style={styles.emojiClose}>
              <X size={14} color={Colors.neutral[400]} />
            </Pressable>
          </View>

          {panel === 'emoji' ? (
            <>
              <View style={styles.emojiGroups}>
                {CHAT_EMOJI_GROUPS.map(group => (
                  <Pressable key={group.id} accessibilityRole="button" accessibilityLabel={`گروه ایموجی ${group.label}`} onPress={() => setEmojiGroup(group.id)} style={[styles.emojiGroupChip, emojiGroup === group.id && styles.emojiGroupChipActive]}>
                    <Text style={[styles.emojiGroupText, emojiGroup === group.id && styles.emojiGroupTextActive]}>{group.label}</Text>
                  </Pressable>
                ))}
              </View>
              <ScrollView style={styles.emojiScroll} contentContainerStyle={styles.emojiGrid} keyboardShouldPersistTaps="handled">
                {(CHAT_EMOJI_GROUPS.find(group => group.id === emojiGroup) || CHAT_EMOJI_GROUPS[0]).emoji.map(emoji => (
                  <Pressable key={emoji} accessibilityRole="button" accessibilityLabel={`درج ایموجی ${emoji}`} onPress={() => onChangeText(appendEmoji(value, emoji))} style={styles.emojiCell}>
                    <Text style={styles.emojiGlyph}>{emoji}</Text>
                  </Pressable>
                ))}
              </ScrollView>
            </>
          ) : (
            <ScrollView style={styles.emojiScroll} contentContainerStyle={styles.stickerGrid} keyboardShouldPersistTaps="handled">
              {CHAT_STICKERS.map(sticker => (
                <Pressable key={sticker} accessibilityRole="button" accessibilityLabel={`ارسال استیکر ${sticker}`} onPress={() => onSendSticker(sticker)} style={styles.stickerCell}>
                  <Text style={styles.stickerGlyph}>{sticker}</Text>
                </Pressable>
              ))}
            </ScrollView>
          )}
        </View>
      ) : null}

      <View style={styles.composer}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="افزودن پیوست"
          accessibilityState={{ expanded: panel === 'attachments' }}
          onPress={() => togglePanel('attachments')}
          style={[styles.circle, panel === 'attachments' && styles.circleActive]}
        >
          <Plus size={19} color={panel === 'attachments' ? '#FFFFFF' : Colors.primary[600]} />
        </Pressable>

        <TextInput
          accessibilityLabel="پیام پشتیبانی"
          style={[styles.input, containsArabicScript(value || 'پیام') ? styles.rtl : styles.ltr]}
          value={value}
          onChangeText={onChangeText}
          placeholder={editing ? 'متن ویرایش‌شده را بنویسید…' : 'پیام خود را بنویسید…'}
          placeholderTextColor={Colors.neutral[600]}
          multiline
          editable={!busy && !sendingVoice}
        />

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="بازکردن پنل ایموجی و استیکر"
          accessibilityState={{ expanded: panel === 'emoji' || panel === 'stickers' }}
          onPress={() => togglePanel('emoji')}
          style={[styles.circle, (panel === 'emoji' || panel === 'stickers') && styles.circleActive]}
        >
          <Smile size={19} color={panel === 'emoji' || panel === 'stickers' ? '#FFFFFF' : Colors.primary[600]} />
        </Pressable>

        {editing ? (
          <Pressable accessibilityRole="button" accessibilityLabel="ذخیره ویرایش" disabled={!canSend} onPress={onSaveEdit} style={[styles.send, !canSend && styles.disabled]}>
            {busy ? <ActivityIndicator size="small" color="#FFFFFF" /> : <Check size={18} color="#FFFFFF" />}
          </Pressable>
        ) : trimmed ? (
          <Pressable accessibilityRole="button" accessibilityLabel="ارسال پیام" disabled={!canSend} onPress={onSendText} style={[styles.send, !canSend && styles.disabled]}>
            {busy ? <ActivityIndicator size="small" color="#FFFFFF" /> : <Send size={18} color="#FFFFFF" />}
          </Pressable>
        ) : (
          <Pressable accessibilityRole="button" accessibilityLabel="ضبط پیام صوتی" onPress={() => void startRecording()} style={[styles.send, styles.mic]}>
            {sendingVoice ? <ActivityIndicator size="small" color="#FFFFFF" /> : <Mic2 size={18} color="#FFFFFF" />}
          </Pressable>
        )}
      </View>
    </View>
  );
}

function TrayButton({ icon, label, onPress }: { icon: React.ReactNode; label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`ارسال ${label}`} onPress={onPress} style={styles.trayButton}>
      <View style={styles.trayIcon}>{icon}</View>
      <Text style={styles.trayLabel}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { backgroundColor: '#FFFFFF', borderTopWidth: 1, borderTopColor: '#E8EAF2' },
  editBar: { flexDirection: 'row-reverse', alignItems: 'center', gap: 6, paddingHorizontal: Spacing.md, paddingTop: 8 },
  editLabel: { flex: 1, fontFamily: Typography.fontFamily, fontSize: 11, color: Colors.primary[600], textAlign: 'right' },
  editClose: { padding: 4 },
  recordingBar: { flexDirection: 'row-reverse', alignItems: 'center', gap: Spacing.sm, paddingHorizontal: Spacing.md, paddingTop: 10 },
  recordingDot: { width: 9, height: 9, borderRadius: 5, backgroundColor: Colors.error[300] },
  recordingTime: { fontFamily: Typography.latinFontFamily, fontSize: 12, color: '#1F2937', minWidth: 38 },
  recordingHint: { flex: 1, fontFamily: Typography.fontFamily, fontSize: 10, color: Colors.neutral[400], textAlign: 'right' },
  recordingAction: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F7F8FC', borderWidth: 1, borderColor: '#E3E7F3' },
  recordingSend: { backgroundColor: Colors.primary[500], borderColor: Colors.primary[500] },
  tray: { flexDirection: 'row-reverse', alignItems: 'center', gap: Spacing.md, paddingHorizontal: Spacing.md, paddingTop: 12, paddingBottom: 4 },
  trayButton: { alignItems: 'center', gap: 4 },
  trayIcon: { width: 46, height: 46, borderRadius: 16, backgroundColor: Colors.primary[500] + '14', borderWidth: 1, borderColor: Colors.primary[500] + '26', alignItems: 'center', justifyContent: 'center' },
  trayLabel: { fontFamily: Typography.fontFamily, fontSize: 10, color: Colors.neutral[200] },
  emojiPanel: { paddingTop: 10, paddingHorizontal: Spacing.sm },
  emojiTabs: { flexDirection: 'row-reverse', alignItems: 'center', gap: 6, paddingHorizontal: 4 },
  emojiTab: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: Radius.full, backgroundColor: '#F4F6FB' },
  emojiTabActive: { backgroundColor: Colors.primary[500] + '18' },
  emojiTabText: { fontFamily: Typography.fontFamily, fontSize: 11, color: Colors.neutral[200] },
  emojiTabTextActive: { color: Colors.primary[600] },
  emojiClose: { marginLeft: 'auto', padding: 6 },
  emojiGroups: { flexDirection: 'row-reverse', gap: 6, paddingHorizontal: 4, paddingTop: 8 },
  emojiGroupChip: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: Radius.full, backgroundColor: '#F4F6FB' },
  emojiGroupChipActive: { backgroundColor: Colors.primary[500] + '18' },
  emojiGroupText: { fontFamily: Typography.fontFamily, fontSize: 10, color: Colors.neutral[200] },
  emojiGroupTextActive: { color: Colors.primary[600] },
  emojiScroll: { maxHeight: 176, marginTop: 6 },
  emojiGrid: { flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 2, paddingBottom: 8 },
  emojiCell: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 12 },
  emojiGlyph: { fontSize: 23 },
  stickerGrid: { flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 4, paddingBottom: 8 },
  stickerCell: { width: 56, height: 56, alignItems: 'center', justifyContent: 'center', borderRadius: 16, backgroundColor: '#F7F8FC' },
  stickerGlyph: { fontSize: 32 },
  composer: { flexDirection: 'row-reverse', alignItems: 'flex-end', gap: 6, paddingHorizontal: Spacing.sm, paddingBottom: 12, paddingTop: 9 },
  circle: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F4F6FB' },
  circleActive: { backgroundColor: Colors.primary[500] },
  input: { flex: 1, minHeight: 44, maxHeight: 108, borderRadius: 22, backgroundColor: '#F7F8FC', borderWidth: 1, borderColor: '#E3E7F3', paddingHorizontal: Spacing.md, paddingTop: 10, paddingBottom: 8, fontSize: Typography.sizes.sm, lineHeight: 22, color: Colors.neutral[0], textAlignVertical: 'center', includeFontPadding: false },
  rtl: { fontFamily: Typography.fontFamily, textAlign: 'right', writingDirection: 'rtl' },
  ltr: { fontFamily: Typography.latinFontFamily, fontWeight: '700', textAlign: 'left', writingDirection: 'ltr' },
  send: { width: 44, height: 44, borderRadius: 22, backgroundColor: Colors.primary[500], alignItems: 'center', justifyContent: 'center' },
  mic: { backgroundColor: Colors.primary[600] },
  disabled: { opacity: 0.4 },
});
