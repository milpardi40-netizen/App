import { LocalizedText as Text, LocalizedTextInput as TextInput } from '@/components/LocalizedText';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Keyboard, Pressable, StyleSheet, View } from 'react-native';
import { Mic2, Send, Square, Trash2, Type, Waves } from 'lucide-react-native';
import { RecordingPresets, requestRecordingPermissionsAsync, setAudioModeAsync, useAudioRecorder } from 'expo-audio';
import VoiceAnswerInput from '@/components/VoiceAnswerInput';
import { Colors, Radius, Spacing, Typography } from '@/lib/theme';
import { toPersianDigits as fa } from '@/lib/format';
import { ROOM_CONTENT_HINT, ROOM_CONTENT_LABEL, type RoomContentKind } from '@/lib/conversationRoom';
import {
  recorderDurationMillis, recorderFileUri, releaseRecordingMode, stopRecorder,
  useRecorderDurationMillis, type VoiceRecorder,
} from '../ui/chatRecorder';

/**
 * The room composer — exactly three content kinds and nothing else:
 *   نوشتاری        typed text
 *   گفتاری → متن   speech recognised into text (still scored as text)
 *   پیام صوتی      a separate recorded voice message
 *
 * Recording follows the guards in chatRecorder: the expo-audio shared object is
 * released by its own hook before this cleanup runs, so it is never touched
 * after unmount and the duration is read before stop().
 */
export default function RoomComposer({
  mode,
  onModeChange,
  value,
  onValueChange,
  placeholder,
  rtl,
  speechLocale,
  speechContext,
  disabled,
  sending,
  canSend,
  waitingLabel,
  onSendText,
  onSendSpeech,
  onSendVoice,
  onEnd,
  error,
  extraAction,
  liveCheck,
  onOpenFeedback,
  feedbackLabel,
  draftRestored,
}: {
  mode: RoomContentKind;
  onModeChange: (mode: RoomContentKind) => void;
  value: string;
  onValueChange: (value: string) => void;
  placeholder: string;
  rtl: boolean;
  speechLocale: string;
  speechContext: readonly string[];
  disabled: boolean;
  sending: boolean;
  canSend: boolean;
  waitingLabel: string | null;
  onSendText: (text: string) => void;
  onSendSpeech: (text: string) => void;
  onSendVoice: (uri: string, seconds: number) => Promise<void>;
  onEnd: () => void;
  error: string | null;
  extraAction?: React.ReactNode;
  /** Non-blocking, debounced local check of the draft. */
  liveCheck?: { words: number; minWords: number; errors: number; warnings: number; shortBy: number } | null;
  onOpenFeedback?: () => void;
  feedbackLabel?: string | null;
  draftRestored?: boolean;
}) {
  const [recording, setRecording] = useState(false);
  const [sendingVoice, setSendingVoice] = useState(false);
  const recorder: VoiceRecorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const recordingRef = useRef(false);
  const aliveRef = useRef(true);
  const cancelRef = useRef(false);
  const durationMillis = useRecorderDurationMillis(recorder, recording, 250);
  const seconds = Math.max(0, Math.round(durationMillis / 1000));

  useEffect(() => {
    aliveRef.current = true;
    return () => {
      aliveRef.current = false;
      if (!recordingRef.current) return;
      recordingRef.current = false;
      void stopRecorder(recorder);
      void releaseRecordingMode();
    };
  }, [recorder]);

  const startRecording = async () => {
    if (recordingRef.current || disabled) return;
    try {
      const permission = await requestRecordingPermissionsAsync();
      if (!aliveRef.current) return;
      if (!permission?.granted) {
        onValueChange(value);
        return;
      }
      cancelRef.current = false;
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
      if (aliveRef.current) setRecording(false);
    }
  };

  const finishRecording = async (send: boolean) => {
    if (!recordingRef.current) {
      if (aliveRef.current) setRecording(false);
      return;
    }
    const length = Math.max(1, Math.round((recorderDurationMillis(recorder) || durationMillis) / 1000));
    recordingRef.current = false;
    try {
      await stopRecorder(recorder);
      await releaseRecordingMode();
      const uri = recorderFileUri(recorder);
      if (aliveRef.current) setRecording(false);
      if (!send || cancelRef.current || !uri || !aliveRef.current) return;
      setSendingVoice(true);
      await onSendVoice(uri, length);
    } finally {
      if (aliveRef.current) setSendingVoice(false);
    }
  };

  const modeButton = (kind: RoomContentKind, icon: React.ReactNode) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={ROOM_CONTENT_LABEL[kind]}
      accessibilityState={{ selected: mode === kind, disabled }}
      style={[styles.modeButton, mode === kind && styles.modeButtonActive]}
      onPress={() => { onModeChange(kind); if (kind !== 'text') Keyboard.dismiss(); }}
    >
      {icon}
      <Text style={[styles.modeText, mode === kind && styles.modeTextActive]}>{ROOM_CONTENT_LABEL[kind]}</Text>
    </Pressable>
  );

  return (
    <View style={styles.card}>
      <View style={styles.modeRow}>
        <View style={styles.modeGroup}>
          {modeButton('text', <Type size={12} color={mode === 'text' ? Colors.primary[700] : Colors.neutral[400]} />)}
          {modeButton('speech', <Waves size={12} color={mode === 'speech' ? Colors.primary[700] : Colors.neutral[400]} />)}
          {modeButton('voice', <Mic2 size={12} color={mode === 'voice' ? Colors.primary[700] : Colors.neutral[400]} />)}
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="پایان مکالمه" style={styles.endButton} onPress={onEnd}>
          <Text style={styles.endText}>پایان مکالمه</Text>
        </Pressable>
      </View>

      <Text style={styles.hint}>{ROOM_CONTENT_HINT[mode]}</Text>
      {draftRestored ? <Text style={styles.restored}>پیش‌نویس قبلی‌ات بازیابی شد.</Text> : null}
      {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
      {mode === 'text' && liveCheck && liveCheck.words > 0 ? (
        <View style={styles.liveBar}>
          <View style={[styles.liveDot, liveCheck.errors ? styles.liveDotError : liveCheck.shortBy ? styles.liveDotWarn : styles.liveDotOk]} />
          <Text style={styles.liveText} numberOfLines={1}>
            {liveCheck.errors ? `${fa(liveCheck.errors)} واژهٔ مشکوک` : 'بدون خطای قطعی'}
            {' · '}{fa(liveCheck.words)}/{fa(liveCheck.minWords)} واژه
            {liveCheck.warnings ? ` · ${fa(liveCheck.warnings)} نکته` : ''}
          </Text>
          {onOpenFeedback ? (
            <Pressable accessibilityRole="button" accessibilityLabel="بازکردن بازخورد پاسخ" style={styles.liveButton} onPress={onOpenFeedback}>
              <Text style={styles.liveButtonText}>{feedbackLabel ?? 'بازخورد'}</Text>
            </Pressable>
          ) : null}
        </View>
      ) : mode !== 'text' && onOpenFeedback ? (
        <Pressable accessibilityRole="button" accessibilityLabel="بازکردن بازخورد پاسخ" style={styles.liveButton} onPress={onOpenFeedback}>
          <Text style={styles.liveButtonText}>{feedbackLabel ?? 'بازخورد آخرین پاسخ'}</Text>
        </Pressable>
      ) : null}

      {waitingLabel ? (
        <View style={styles.waiting}>
          <ActivityIndicator size="small" color={Colors.primary[400]} />
          <Text style={styles.waitingText}>{waitingLabel}</Text>
          {extraAction}
        </View>
      ) : mode === 'text' ? (
        <>
          <TextInput
            accessibilityLabel="پاسخ این نوبت"
            style={[styles.input, rtl ? styles.rtl : styles.ltr]}
            value={value}
            onChangeText={onValueChange}
            placeholder={placeholder}
            placeholderTextColor={Colors.neutral[500]}
            multiline
            maxLength={400}
            editable={!sending && !disabled}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="ثبت پاسخ"
            accessibilityState={{ disabled: sending || !canSend }}
            style={[styles.submit, (sending || !canSend) && styles.disabled]}
            disabled={sending || !canSend}
            onPress={() => onSendText(value)}
          >
            {sending ? <ActivityIndicator size="small" color="#FFFFFF" /> : <Send size={15} color="#FFFFFF" />}
            <Text style={styles.submitText}>ثبت پاسخ</Text>
          </Pressable>
        </>
      ) : mode === 'speech' ? (
        <VoiceAnswerInput
          locale={speechLocale}
          contextualStrings={[...speechContext]}
          disabled={sending || disabled}
          onTranscript={text => onSendSpeech(text)}
        />
      ) : recording ? (
        <View style={styles.recordRow}>
          <View style={styles.recordDot} />
          <Text style={styles.recordTime}>{fa(Math.floor(seconds / 60))}:{fa(String(seconds % 60).padStart(2, '0'))}</Text>
          <Pressable accessibilityRole="button" accessibilityLabel="حذف ضبط" style={styles.recordCancel} onPress={() => { cancelRef.current = true; void finishRecording(false); }}>
            <Trash2 size={14} color={Colors.error[700]} />
            <Text style={styles.recordCancelText}>حذف</Text>
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="ارسال پیام صوتی" style={styles.recordSend} onPress={() => void finishRecording(true)}>
            <Square size={13} color="#FFFFFF" />
            <Text style={styles.recordSendText}>ارسال صدا</Text>
          </Pressable>
        </View>
      ) : (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="ضبط پیام صوتی"
          accessibilityState={{ disabled: sendingVoice || disabled }}
          style={[styles.recordButton, (sendingVoice || disabled) && styles.disabled]}
          disabled={sendingVoice || disabled}
          onPress={() => void startRecording()}
        >
          {sendingVoice ? <ActivityIndicator size="small" color="#FFFFFF" /> : <Mic2 size={16} color="#FFFFFF" />}
          <Text style={styles.recordButtonText}>{sendingVoice ? 'در حال ارسال صدا…' : 'شروع ضبط پیام صوتی'}</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: '#FFFFFF', borderTopWidth: 1, borderTopColor: '#E3E7F3', paddingHorizontal: Spacing.md, paddingTop: Spacing.sm, paddingBottom: Spacing.sm, gap: 6 },
  modeRow: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', gap: 6 },
  modeGroup: { flexDirection: 'row-reverse', gap: 4, flexShrink: 1 },
  modeButton: { flexDirection: 'row-reverse', alignItems: 'center', gap: 3, paddingHorizontal: 8, paddingVertical: 5, borderRadius: Radius.full, backgroundColor: '#F5F7FB', borderWidth: 1, borderColor: '#E0E6EF' },
  modeButtonActive: { backgroundColor: Colors.primary[100], borderColor: Colors.primary[300] },
  modeText: { fontFamily: Typography.fontFamily, fontSize: 9.5, color: '#7C8AA5' },
  modeTextActive: { fontFamily: Typography.boldFontFamily, color: Colors.primary[700] },
  endButton: { paddingHorizontal: 9, paddingVertical: 5, borderRadius: Radius.full, backgroundColor: '#FEF2F2', borderWidth: 1, borderColor: '#FECACA' },
  endText: { fontFamily: Typography.fontFamily, fontSize: 9.5, color: Colors.error[700] },
  hint: { fontFamily: Typography.fontFamily, fontSize: 9.5, lineHeight: 15, color: '#A8B2C4', textAlign: 'right' },
  restored: { fontFamily: Typography.fontFamily, fontSize: 9.5, color: Colors.primary[600], textAlign: 'right' },
  liveBar: { flexDirection: 'row-reverse', alignItems: 'center', gap: 5, backgroundColor: '#F8FAFF', borderRadius: Radius.full, borderWidth: 1, borderColor: '#E3E7F3', paddingHorizontal: 8, paddingVertical: 3 },
  liveDot: { width: 6, height: 6, borderRadius: 3 },
  liveDotOk: { backgroundColor: Colors.accent[500] },
  liveDotWarn: { backgroundColor: Colors.warning[500] },
  liveDotError: { backgroundColor: '#DC2626' },
  liveText: { flex: 1, fontFamily: Typography.fontFamily, fontSize: 9.5, color: '#475569', textAlign: 'right' },
  liveButton: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: Radius.full, backgroundColor: '#F5F4FF', borderWidth: 1, borderColor: Colors.primary[200], alignSelf: 'flex-start' },
  liveButtonText: { fontFamily: Typography.fontFamily, fontSize: 9.5, color: Colors.primary[600] },
  error: { fontFamily: Typography.fontFamily, fontSize: 10.5, lineHeight: 17, color: Colors.error[700], textAlign: 'right', backgroundColor: '#FEF2F2', borderRadius: Radius.sm, padding: 6 },
  input: { fontFamily: Typography.fontFamily, fontSize: 13, color: '#111827', backgroundColor: '#F8FAFF', borderWidth: 1, borderColor: '#E3E7F3', borderRadius: Radius.md, paddingHorizontal: 10, paddingVertical: 8, minHeight: 52, maxHeight: 120 },
  rtl: { textAlign: 'right', writingDirection: 'rtl' },
  ltr: { textAlign: 'left', writingDirection: 'ltr' },
  submit: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 10, borderRadius: Radius.md, backgroundColor: Colors.primary[500] },
  submitText: { fontFamily: Typography.boldFontFamily, fontSize: 12.5, color: '#FFFFFF' },
  waiting: { flexDirection: 'row-reverse', alignItems: 'center', gap: 6, backgroundColor: '#F8FAFF', borderRadius: Radius.md, borderWidth: 1, borderColor: '#E3E7F3', padding: Spacing.sm, flexWrap: 'wrap' },
  waitingText: { flex: 1, fontFamily: Typography.fontFamily, fontSize: 10.5, lineHeight: 17, color: '#475569', textAlign: 'right' },
  recordButton: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 12, borderRadius: Radius.md, backgroundColor: Colors.accent[600] },
  recordButtonText: { fontFamily: Typography.boldFontFamily, fontSize: 12.5, color: '#FFFFFF' },
  recordRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: 7, backgroundColor: '#FEF2F2', borderRadius: Radius.md, borderWidth: 1, borderColor: '#FECACA', padding: Spacing.sm },
  recordDot: { width: 9, height: 9, borderRadius: 5, backgroundColor: '#DC2626' },
  recordTime: { flex: 1, fontFamily: Typography.boldFontFamily, fontSize: 13, color: '#B91C1C', textAlign: 'right' },
  recordCancel: { flexDirection: 'row-reverse', alignItems: 'center', gap: 3, paddingHorizontal: 9, paddingVertical: 6, borderRadius: Radius.sm, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#FECACA' },
  recordCancelText: { fontFamily: Typography.fontFamily, fontSize: 10.5, color: Colors.error[700] },
  recordSend: { flexDirection: 'row-reverse', alignItems: 'center', gap: 4, paddingHorizontal: 11, paddingVertical: 7, borderRadius: Radius.sm, backgroundColor: Colors.accent[600] },
  recordSendText: { fontFamily: Typography.boldFontFamily, fontSize: 11, color: '#FFFFFF' },
  disabled: { opacity: 0.5 },
});
