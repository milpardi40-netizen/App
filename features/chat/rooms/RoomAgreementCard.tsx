import { LocalizedText as Text, LocalizedTextInput as TextInput } from '@/components/LocalizedText';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { Check, Handshake, RefreshCw, X } from 'lucide-react-native';
import { Colors, Radius, Spacing, Typography } from '@/lib/theme';
import { toPersianDigits as fa } from '@/lib/format';
import type { CourseLevelId } from '@/lib/courseContent';
import {
  GUIDED_LEVELS, GUIDED_MAX_LEVEL, roomModeLabel,
  type RoomMember, type RoomMode, type RoomProposal,
} from '@/lib/conversationRoom';
import { cefrOfLevel, type SharedLanguage } from '@/lib/sharedLevel';

/**
 * Level negotiation.
 *
 * Nobody is dropped into a level they did not agree to: the requester proposes,
 * the other side accepts, declines, or answers with a different level. The card
 * also states plainly why a guided (lesson-by-lesson) room is not offered when a
 * B1/B2/C1 learner is present.
 */

export const ROOM_LEVEL_HINT_FA: Record<number, string> = {
  0: 'جمله‌های خیلی کوتاه، ۲ تا ۳ واژه',
  1: 'جمله‌های سادهٔ روزمره، ۳ تا ۴ واژه',
  2: 'گفت‌وگوی کوتاه با جزئیات، ۴ تا ۵ واژه',
};

export default function RoomAgreementCard({
  language,
  languageLabelFa,
  members,
  myId,
  partnerName,
  myCompleted,
  partnerCompleted,
  incoming,
  outgoing,
  suggestedMode: defaultMode,
  busy,
  onPropose,
  onRespond,
}: {
  language: SharedLanguage;
  languageLabelFa: string;
  members: readonly RoomMember[];
  myId: string | null;
  partnerName?: string;
  myCompleted: readonly CourseLevelId[];
  partnerCompleted: readonly CourseLevelId[];
  incoming: RoomProposal | null;
  outgoing: RoomProposal | null;
  suggestedMode: RoomMode;
  busy: boolean;
  onPropose: (mode: RoomMode, levelId: CourseLevelId | null, note?: string) => void;
  onRespond: (proposal: RoomProposal, accept: boolean) => void;
}) {
  const [mode, setMode] = useState<RoomMode>(defaultMode);
  const [levelId, setLevelId] = useState<CourseLevelId>(() => {
    const completed = myCompleted.filter(level => level <= GUIDED_MAX_LEVEL);
    return (completed.length ? Math.max(...completed) : 0) as CourseLevelId;
  });
  const [note, setNote] = useState('');
  const [counterOpen, setCounterOpen] = useState(false);

  const guidedPossible = defaultMode === 'guided';
  const otherName = members.find(member => member.id !== myId)?.name || partnerName || 'هم‌صحبت';
  const proposerName = incoming
    ? members.find(member => member.id === incoming.proposerId)?.name || otherName
    : otherName;

  const levelChip = (level: CourseLevelId, onPress: () => void, selected: boolean) => (
    <Pressable
      key={level}
      accessibilityRole="button"
      accessibilityLabel={`سطح ${cefrOfLevel(level)}`}
      accessibilityState={{ selected }}
      style={[styles.levelChip, selected && styles.levelChipActive]}
      onPress={onPress}
    >
      <Text style={[styles.levelChipText, selected && styles.levelChipTextActive]}>{cefrOfLevel(level)}</Text>
      {myCompleted.includes(level) ? <Text style={[styles.levelChipDone, selected && styles.levelChipDoneActive]}>تکمیل‌شده</Text> : null}
    </Pressable>
  );

  if (incoming && !counterOpen) {
    return (
      <View style={styles.card}>
        <View style={styles.headRow}>
          <Handshake size={17} color={Colors.primary[600]} />
          <Text style={styles.kicker}>درخواست سطح مکالمه</Text>
        </View>
        <Text style={styles.title}>{proposerName} پیشنهاد داده است</Text>
        <View style={styles.proposalRow}>
          <View style={styles.proposalPill}><Text style={styles.proposalPillText}>{languageLabelFa}</Text></View>
          <View style={[styles.proposalPill, styles.proposalPillStrong]}>
            <Text style={styles.proposalPillStrongText}>{incoming.levelId !== null ? cefrOfLevel(incoming.levelId) : 'مکالمهٔ آزاد'}</Text>
          </View>
          <View style={styles.proposalPill}><Text style={styles.proposalPillText}>{roomModeLabel(incoming.mode)}</Text></View>
        </View>
        <Text style={styles.explain}>
          {incoming.mode === 'guided'
            ? `اگر بپذیری، جمله‌های سطح ${incoming.levelId !== null ? cefrOfLevel(incoming.levelId) : ''} درس‌به‌درس برای هر دو نمایش داده می‌شود و پس از پایان هر درس، درس بعدی خودکار شروع می‌شود.`
            : 'مکالمهٔ آزاد بدون متن درس است؛ خودتان جمله می‌سازید و خطاهایتان با بررسی محلی روی دستگاه نشان داده می‌شود.'}
        </Text>
        {incoming.note ? <Text style={styles.note}>«{incoming.note}»</Text> : null}
        <View style={styles.actionRow}>
          <Pressable accessibilityRole="button" accessibilityLabel="پذیرش سطح پیشنهادی" style={[styles.accept, busy && styles.disabled]} disabled={busy} onPress={() => onRespond(incoming, true)}>
            {busy ? <ActivityIndicator size="small" color="#FFFFFF" /> : <Check size={15} color="#FFFFFF" />}
            <Text style={styles.acceptText}>پذیرش</Text>
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="رد سطح پیشنهادی" style={[styles.decline, busy && styles.disabled]} disabled={busy} onPress={() => onRespond(incoming, false)}>
            <X size={15} color={Colors.error[700]} />
            <Text style={styles.declineText}>رد</Text>
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="پیشنهاد سطح دیگر" style={styles.counter} onPress={() => setCounterOpen(true)}>
            <RefreshCw size={14} color={Colors.primary[600]} />
            <Text style={styles.counterText}>پیشنهاد سطح دیگر</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  if (outgoing && !counterOpen) {
    return (
      <View style={styles.card}>
        <View style={styles.headRow}>
          <ActivityIndicator size="small" color={Colors.primary[400]} />
          <Text style={styles.kicker}>درخواست شما ارسال شد</Text>
        </View>
        <Text style={styles.title}>منتظر پاسخ {otherName}</Text>
        <View style={styles.proposalRow}>
          <View style={[styles.proposalPill, styles.proposalPillStrong]}>
            <Text style={styles.proposalPillStrongText}>{outgoing.levelId !== null ? cefrOfLevel(outgoing.levelId) : 'مکالمهٔ آزاد'}</Text>
          </View>
          <View style={styles.proposalPill}><Text style={styles.proposalPillText}>{roomModeLabel(outgoing.mode)}</Text></View>
        </View>
        <Text style={styles.explain}>به‌محض پذیرش، مکالمه با همین سطح برای هر دو باز می‌شود. تا آن لحظه هیچ درسی شروع نمی‌شود.</Text>
        <Pressable accessibilityRole="button" style={styles.counter} onPress={() => setCounterOpen(true)}>
          <RefreshCw size={14} color={Colors.primary[600]} />
          <Text style={styles.counterText}>تغییر درخواست</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.card}>
      <View style={styles.headRow}>
        <Handshake size={17} color={Colors.primary[600]} />
        <Text style={styles.kicker}>توافق سطح، پیش از شروع</Text>
      </View>
      <Text style={styles.title}>با چه سطحی گفت‌وگو کنیم؟</Text>
      <Text style={styles.explain}>
        {guidedPossible
          ? 'سطح را انتخاب کن و درخواست بفرست؛ هم‌صحبت می‌تواند بپذیرد، رد کند یا سطح دیگری پیشنهاد دهد.'
          : `چون سطح یکی از شما بالاتر از A2 است، این اتاق «مکالمهٔ آزاد» است: متن درس نمایش داده نمی‌شود، اما خطاهای نوشتاری و امتیاز هر پاسخ برای خودت نشان داده می‌شود.`}
      </Text>

      <View style={styles.compareRow}>
        <View style={styles.comparePill}>
          <Text style={styles.compareLabel}>تکمیل‌شدهٔ شما</Text>
          <Text style={styles.compareValue}>{myCompleted.length ? cefrOfLevel(Math.max(...myCompleted)) : 'شروع'}</Text>
        </View>
        <View style={styles.comparePill}>
          <Text style={styles.compareLabel}>تکمیل‌شدهٔ {otherName}</Text>
          <Text style={styles.compareValue}>{partnerCompleted.length ? cefrOfLevel(Math.max(...partnerCompleted)) : 'شروع'}</Text>
        </View>
      </View>

      {guidedPossible ? (
        <>
          <Text style={styles.fieldLabel}>نوع مکالمه</Text>
          <View style={styles.modeRow}>
            <Pressable accessibilityRole="button" accessibilityState={{ selected: mode === 'guided' }} style={[styles.modeChip, mode === 'guided' && styles.modeChipActive]} onPress={() => setMode('guided')}>
              <Text style={[styles.modeChipText, mode === 'guided' && styles.modeChipTextActive]}>هدایت‌شده (درس‌به‌درس)</Text>
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityState={{ selected: mode === 'free' }} style={[styles.modeChip, mode === 'free' && styles.modeChipActive]} onPress={() => setMode('free')}>
              <Text style={[styles.modeChipText, mode === 'free' && styles.modeChipTextActive]}>آزاد</Text>
            </Pressable>
          </View>

          {mode === 'guided' ? (
            <>
              <Text style={styles.fieldLabel}>سطح {languageLabelFa}</Text>
              <View style={styles.levelRow}>
                {GUIDED_LEVELS.map(level => levelChip(level, () => setLevelId(level), levelId === level))}
              </View>
              <Text style={styles.levelHint}>{ROOM_LEVEL_HINT_FA[levelId]}</Text>
              <Text style={styles.capNote}>بالاترین سطحی که در اتاق نمایش داده می‌شود A2 است؛ سطح‌های B1 تا C1 فقط مکالمهٔ آزاد دارند.</Text>
            </>
          ) : null}
        </>
      ) : null}

      <TextInput
        accessibilityLabel="یادداشت درخواست سطح"
        style={styles.noteInput}
        value={note}
        onChangeText={setNote}
        placeholder="یک یادداشت کوتاه (اختیاری): مثلاً «آرام و ساده شروع کنیم»"
        placeholderTextColor={Colors.neutral[500]}
        maxLength={120}
      />

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={counterOpen ? 'ارسال پیشنهاد سطح دیگر' : `ارسال درخواست به ${otherName}`}
        accessibilityState={{ disabled: busy }}
        style={[styles.send, busy && styles.disabled]}
        disabled={busy}
        onPress={() => {
          onPropose(guidedPossible ? mode : 'free', (guidedPossible && mode === 'guided') ? levelId : null, note.trim() || undefined);
          setCounterOpen(false);
        }}
      >
        {busy ? <ActivityIndicator size="small" color="#FFFFFF" /> : <Handshake size={16} color="#FFFFFF" />}
        <Text style={styles.sendText}>{counterOpen ? 'ارسال پیشنهاد سطح دیگر' : `ارسال درخواست به ${otherName}`}</Text>
      </Pressable>
      <Text style={styles.footNote}>تا توافق هر دو، درسی شروع نمی‌شود. هر لحظه می‌توانی اتاق را ترک کنی؛ گفت‌وگوهای ثبت‌شده باقی می‌مانند.</Text>
      <Text style={styles.langNote}>زبان این اتاق: {languageLabelFa} · {fa(members.length)} نفر حاضر</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: '#FFFFFF', borderRadius: Radius.lg, borderWidth: 1, borderColor: '#E3E7F3', padding: Spacing.md, gap: Spacing.sm },
  headRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: 6 },
  kicker: { fontFamily: Typography.boldFontFamily, fontSize: 11, color: Colors.primary[600] },
  title: { fontFamily: Typography.boldFontFamily, fontSize: Typography.sizes.md, color: '#211A68', textAlign: 'right' },
  explain: { fontFamily: Typography.fontFamily, fontSize: 11.5, lineHeight: 20, color: '#475569', textAlign: 'right' },
  note: { fontFamily: Typography.fontFamily, fontSize: 11.5, color: Colors.primary[700], textAlign: 'right', backgroundColor: '#F5F4FF', borderRadius: Radius.sm, padding: Spacing.sm },
  proposalRow: { flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 6 },
  proposalPill: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: Radius.full, backgroundColor: '#F1F5F9', borderWidth: 1, borderColor: '#E2E8F0' },
  proposalPillText: { fontFamily: Typography.fontFamily, fontSize: 10.5, color: '#475569' },
  proposalPillStrong: { backgroundColor: Colors.primary[500], borderColor: Colors.primary[600] },
  proposalPillStrongText: { fontFamily: Typography.latinFontFamily, fontSize: 11, fontWeight: '800', color: '#FFFFFF' },
  actionRow: { flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 6, marginTop: 2 },
  accept: { flexDirection: 'row-reverse', alignItems: 'center', gap: 5, paddingHorizontal: 14, paddingVertical: 9, borderRadius: Radius.md, backgroundColor: Colors.accent[600] },
  acceptText: { fontFamily: Typography.boldFontFamily, fontSize: 12, color: '#FFFFFF' },
  decline: { flexDirection: 'row-reverse', alignItems: 'center', gap: 5, paddingHorizontal: 12, paddingVertical: 9, borderRadius: Radius.md, backgroundColor: '#FEF2F2', borderWidth: 1, borderColor: '#FECACA' },
  declineText: { fontFamily: Typography.boldFontFamily, fontSize: 12, color: Colors.error[700] },
  counter: { flexDirection: 'row-reverse', alignItems: 'center', gap: 5, paddingHorizontal: 11, paddingVertical: 9, borderRadius: Radius.md, backgroundColor: '#F5F4FF', borderWidth: 1, borderColor: Colors.primary[200] },
  counterText: { fontFamily: Typography.boldFontFamily, fontSize: 11.5, color: Colors.primary[600] },
  compareRow: { flexDirection: 'row-reverse', gap: 6 },
  comparePill: { flex: 1, backgroundColor: '#F8FAFF', borderRadius: Radius.sm, borderWidth: 1, borderColor: '#E8EDF4', paddingVertical: 6, paddingHorizontal: 8, gap: 2 },
  compareLabel: { fontFamily: Typography.fontFamily, fontSize: 9.5, color: '#7C8AA5', textAlign: 'right' },
  compareValue: { fontFamily: Typography.latinFontFamily, fontSize: 12, fontWeight: '800', color: '#211A68', textAlign: 'right' },
  fieldLabel: { fontFamily: Typography.boldFontFamily, fontSize: 10.5, color: '#7C8AA5', textAlign: 'right', marginTop: 2 },
  modeRow: { flexDirection: 'row-reverse', gap: 6 },
  modeChip: { paddingHorizontal: 11, paddingVertical: 7, borderRadius: Radius.full, backgroundColor: '#F5F7FB', borderWidth: 1, borderColor: '#E0E6EF' },
  modeChipActive: { backgroundColor: Colors.primary[100], borderColor: Colors.primary[300] },
  modeChipText: { fontFamily: Typography.fontFamily, fontSize: 11, color: '#475569' },
  modeChipTextActive: { fontFamily: Typography.boldFontFamily, color: Colors.primary[700] },
  levelRow: { flexDirection: 'row-reverse', gap: 6 },
  levelChip: { flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: Radius.md, backgroundColor: '#F8FAFF', borderWidth: 1.5, borderColor: '#E3E7F3', gap: 2 },
  levelChipActive: { backgroundColor: Colors.primary[500], borderColor: Colors.primary[600] },
  levelChipText: { fontFamily: Typography.latinFontFamily, fontSize: 13, fontWeight: '800', color: '#334155' },
  levelChipTextActive: { color: '#FFFFFF' },
  levelChipDone: { fontFamily: Typography.fontFamily, fontSize: 8.5, color: Colors.accent[600] },
  levelChipDoneActive: { color: '#E9E7FF' },
  levelHint: { fontFamily: Typography.fontFamily, fontSize: 10.5, color: '#475569', textAlign: 'right' },
  capNote: { fontFamily: Typography.fontFamily, fontSize: 10, lineHeight: 17, color: '#7C8AA5', textAlign: 'right' },
  noteInput: { fontFamily: Typography.fontFamily, fontSize: 12, color: '#111827', textAlign: 'right', backgroundColor: '#F8FAFF', borderWidth: 1, borderColor: '#E3E7F3', borderRadius: Radius.md, paddingHorizontal: 10, paddingVertical: 8, minHeight: 40 },
  send: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 11, borderRadius: Radius.md, backgroundColor: Colors.primary[500] },
  sendText: { fontFamily: Typography.boldFontFamily, fontSize: 12.5, color: '#FFFFFF' },
  footNote: { fontFamily: Typography.fontFamily, fontSize: 9.5, lineHeight: 16, color: '#7C8AA5', textAlign: 'right' },
  langNote: { fontFamily: Typography.fontFamily, fontSize: 9.5, color: '#A8B2C4', textAlign: 'right' },
  disabled: { opacity: 0.55 },
});
