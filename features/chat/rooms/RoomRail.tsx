import { LocalizedText as Text } from '@/components/LocalizedText';
import { Pressable, StyleSheet, View } from 'react-native';
import { ChevronDown, LogOut, Pause, Play, Timer, UserPlus } from 'lucide-react-native';
import { ChatBackButton } from '@/components/ChatBackButton';
import { Colors, Radius, Spacing, Typography } from '@/lib/theme';
import { toPersianDigits as fa } from '@/lib/format';
import { ROOM_MAX_MEMBERS, type RoomMember } from '@/lib/conversationRoom';
import TurnRing from './TurnRing';

const containsRtlScript = (value: string) => /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/.test(value);

/**
 * لایهٔ ۱ — «نوار اتاق»: the only chrome above the conversation.
 *
 * The old chat header, the seats bar, the lesson bar and the status cards are
 * one sticky 56dp row: back, the four seats with their turn rings, who is in the
 * room and whether they are online, the level and mode, the lesson cursor, the
 * mistake badge, invite and leave. Tapping the row opens the Room Sheet.
 */
export default function RoomRail({
  members,
  myId,
  hostId,
  speakerId,
  name,
  online,
  statusText,
  backFallback,
  levelLabel,
  modeLabel,
  lessonIndex,
  lessonCount,
  lessonProgress,
  guided,
  countdown,
  paused,
  partnerFallback,
  pendingLabel,
  mistakeBadge,
  onOpen,
  onInvite,
  onLeave,
  onPauseCountdown,
}: {
  members: readonly RoomMember[];
  myId: string | null;
  hostId: string | null;
  speakerId: string | null;
  name: string;
  online: boolean;
  statusText: string;
  backFallback: string;
  levelLabel: string;
  modeLabel: string;
  lessonIndex: number;
  lessonCount: number;
  lessonProgress: number;
  guided: boolean;
  countdown: number | null;
  paused: boolean;
  partnerFallback?: { name: string; levelId: number | null } | null;
  pendingLabel: string | null;
  mistakeBadge: string | null;
  onOpen: () => void;
  onInvite: () => void;
  onLeave: () => void;
  onPauseCountdown: (paused: boolean) => void;
}) {
  const seats = Math.min(ROOM_MAX_MEMBERS, Math.max(2, members.length));
  const waitingPartner = members.length === 1 && partnerFallback ? partnerFallback : null;
  const shown = members.slice(0, ROOM_MAX_MEMBERS);
  const speakerName = speakerId === myId
    ? 'شما'
    : members.find(member => member.id === speakerId)?.name || waitingPartner?.name || null;
  const roomName = name || 'مخاطب';
  // Four seats plus the back control leave little room, so the rings shrink.
  const ringSize = shown.length > 2 ? 26 : 30;

  return (
    <View style={styles.wrap}>
      <View style={styles.main}>
        <ChatBackButton fallback={backFallback} compact />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="بازکردن تنظیمات اتاق"
          style={styles.identity}
          onPress={onOpen}
        >
          <View style={styles.seats}>
            {shown.map(member => (
              <TurnRing
                key={member.id}
                emoji={member.avatarEmoji}
                size={ringSize}
                progress={member.id === speakerId ? lessonProgress : 0}
                active={member.id === speakerId}
                mine={member.id === myId}
                host={member.id === hostId}
              />
            ))}
            {waitingPartner ? <TurnRing emoji="🙂" size={ringSize} dimmed /> : null}
            {Array.from({ length: Math.max(0, seats - shown.length - (waitingPartner ? 1 : 0)) }, (_, index) => (
              <View key={`gap-${index}`} style={styles.emptySeat} />
            ))}
          </View>

          <View style={styles.copy}>
            <View style={styles.topLine}>
              <View style={[styles.onlineDot, !online && styles.onlineDotOff]} />
              <Text style={[styles.name, containsRtlScript(roomName) ? styles.rtlText : styles.ltrText]} numberOfLines={1}>{roomName}</Text>
              <View style={styles.levelPill}><Text style={styles.levelText}>{levelLabel}</Text></View>
              <Text style={styles.modeText}>{modeLabel}</Text>
              {guided && lessonCount > 0 ? (
                <Text style={styles.cursor}>درس {fa(lessonIndex + 1)}/{fa(lessonCount)}</Text>
              ) : null}
              {mistakeBadge ? <Text style={styles.mistake}>{mistakeBadge}</Text> : null}
            </View>
            <Text style={styles.turnLine} numberOfLines={1}>
              {pendingLabel
                ? `${fa(pendingLabel)} پیام در صف ارسال`
                : speakerName ? `${statusText} · نوبت: ${speakerName}` : statusText}
            </Text>
          </View>
        </Pressable>

        <View style={styles.actions}>
          <Pressable accessibilityRole="button" accessibilityLabel="دعوت به اتاق" style={styles.icon} onPress={onInvite}>
            <UserPlus size={13} color={Colors.primary[600]} />
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="ترک اتاق" style={[styles.icon, styles.leave]} onPress={onLeave}>
            <LogOut size={13} color={Colors.error[700]} />
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="بازکردن برگهٔ اتاق" style={styles.chevron} onPress={onOpen}>
            <ChevronDown size={15} color={Colors.neutral[400]} />
          </Pressable>
        </View>
      </View>

      {guided && lessonCount > 0 ? (
        <View style={styles.hairline}>
          <View style={[styles.hairlineFill, { width: `${Math.max(2, Math.round(((lessonIndex + 1) / lessonCount) * 100))}%` }]} />
        </View>
      ) : null}

      {countdown !== null ? (
        <View style={styles.countdown}>
          <Timer size={12} color={Colors.accent[700]} />
          <Text style={styles.countdownText} numberOfLines={1}>
            {countdown > 0 ? `درس بعدی تا ${fa(countdown)} ثانیهٔ دیگر` : 'در حال رفتن به درس بعدی…'}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={paused ? 'ادامهٔ رفتن خودکار' : 'توقف رفتن خودکار به درس بعد'}
            style={styles.pause}
            onPress={() => onPauseCountdown(!paused)}
          >
            {paused ? <Play size={11} color={Colors.primary[600]} /> : <Pause size={11} color={Colors.primary[600]} />}
            <Text style={styles.pauseText}>{paused ? 'ادامه' : 'توقف'}</Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: '#E3E7F3' },
  main: { minHeight: 56, flexDirection: 'row-reverse', alignItems: 'center', gap: Spacing.xs, paddingHorizontal: Spacing.sm, paddingVertical: 6 },
  identity: { flex: 1, minWidth: 0, flexDirection: 'row-reverse', alignItems: 'center', gap: Spacing.xs },
  seats: { flexDirection: 'row-reverse', alignItems: 'center', gap: 2 },
  emptySeat: { width: 22, height: 22, borderRadius: 11, borderWidth: 1, borderStyle: 'dashed', borderColor: Colors.primary[200] },
  copy: { flex: 1, gap: 2, minWidth: 0 },
  topLine: { flexDirection: 'row-reverse', alignItems: 'center', gap: 4, flexWrap: 'nowrap' },
  onlineDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#22C55E' },
  onlineDotOff: { backgroundColor: Colors.neutral[600] },
  name: { flexShrink: 1, fontFamily: Typography.boldFontFamily, fontSize: 11.5, color: '#211A68' },
  rtlText: { textAlign: 'right', writingDirection: 'rtl' },
  ltrText: { textAlign: 'left', writingDirection: 'ltr' },
  levelPill: { paddingHorizontal: 6, paddingVertical: 1.5, borderRadius: Radius.full, backgroundColor: Colors.primary[500] },
  levelText: { fontFamily: Typography.latinFontFamily, fontSize: 9, fontWeight: '800', color: '#FFFFFF' },
  modeText: { fontFamily: Typography.boldFontFamily, fontSize: 9.5, color: Colors.primary[700] },
  cursor: { fontFamily: Typography.fontFamily, fontSize: 9, color: Colors.neutral[300] },
  mistake: { fontFamily: Typography.fontFamily, fontSize: 8.5, color: Colors.error[700], backgroundColor: '#FEF2F2', borderRadius: Radius.full, paddingHorizontal: 5, overflow: 'hidden' },
  turnLine: { fontFamily: Typography.fontFamily, fontSize: 9.5, color: Colors.accent[700], textAlign: 'right' },
  actions: { flexDirection: 'row-reverse', alignItems: 'center', gap: 3 },
  icon: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F5F4FF', borderWidth: 1, borderColor: Colors.primary[200] },
  leave: { backgroundColor: '#FEF2F2', borderColor: '#FECACA' },
  chevron: { width: 18, height: 26, alignItems: 'center', justifyContent: 'center' },
  hairline: { height: 2, backgroundColor: '#EEF0F6' },
  hairlineFill: { height: '100%', backgroundColor: Colors.accent[500] },
  countdown: { flexDirection: 'row-reverse', alignItems: 'center', gap: 5, paddingHorizontal: Spacing.md, paddingVertical: 4, backgroundColor: '#ECFDF8' },
  countdownText: { flex: 1, fontFamily: Typography.fontFamily, fontSize: 10, color: Colors.accent[800], textAlign: 'right' },
  pause: { flexDirection: 'row-reverse', alignItems: 'center', gap: 3, paddingHorizontal: 7, paddingVertical: 2, borderRadius: Radius.full, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: Colors.primary[200] },
  pauseText: { fontFamily: Typography.fontFamily, fontSize: 9, color: Colors.primary[600] },
});
