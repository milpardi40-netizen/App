import { LocalizedText as Text } from '@/components/LocalizedText';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { ChevronLeft, Crown, Handshake, LogOut, UserPlus } from 'lucide-react-native';
import { Colors, Radius, Spacing, Typography } from '@/lib/theme';
import { toPersianDigits as fa } from '@/lib/format';
import { ROOM_MAX_MEMBERS, type RoomMember } from '@/lib/conversationRoom';
import { cefrOfLevel } from '@/lib/sharedLevel';

/**
 * The seats of the room: up to four learners, who speaks now, who is next, and
 * the two ways out (invite someone in, or leave).
 */
export default function RoomSeatsBar({
  members,
  myId,
  hostId,
  speakerId,
  speakerLabel,
  nextSpeakerId,
  maxMembers,
  inviting,
  onInvite,
  onLeave,
  onSkip,
  onNegotiate,
  partnerFallback,
  canSkip,
}: {
  members: readonly RoomMember[];
  myId: string | null;
  hostId: string | null;
  speakerId: string | null;
  /** Two-seat rooms know the partner by name before their first message. */
  speakerLabel?: string | null;
  nextSpeakerId: string | null;
  maxMembers: number;
  inviting: boolean;
  onInvite: () => void;
  onLeave: () => void;
  onSkip: () => void;
  onNegotiate: () => void;
  partnerFallback?: { name: string; levelId: number | null } | null;
  canSkip: boolean;
}) {
  const seats = Math.min(ROOM_MAX_MEMBERS, Math.max(2, maxMembers));
  const nameOf = (id: string | null) => {
    if (!id) return null;
    if (id === myId) return 'شما';
    return members.find(member => member.id === id)?.name || 'هم‌صحبت';
  };
  const speakerName = speakerLabel ?? nameOf(speakerId);
  const nextName = nameOf(nextSpeakerId);
  // In a one-to-one room the other seat is known from the contact even before
  // their first message arrives, so it is shown by name rather than as a gap.
  const waitingPartner = members.length === 1 && partnerFallback ? partnerFallback : null;
  const empty = Math.max(0, seats - members.length - (waitingPartner ? 1 : 0));

  return (
    <View style={styles.wrap}>
      <View style={styles.seatRow}>
        {members.map(member => {
          const speaking = member.id === speakerId;
          const isMe = member.id === myId;
          return (
            <View key={member.id} style={[styles.seat, speaking && styles.seatSpeaking, isMe && styles.seatMine]}>
              <Text style={styles.seatAvatar}>{member.avatarEmoji || '🙂'}</Text>
              <Text style={[styles.seatName, speaking && styles.seatNameSpeaking]} numberOfLines={1}>
                {isMe ? 'شما' : member.name || 'هم‌صحبت'}
              </Text>
              <View style={styles.seatMeta}>
                {member.id === hostId ? <Crown size={9} color={Colors.warning[600]} /> : null}
                <Text style={styles.seatLevel}>{member.levelId !== null ? cefrOfLevel(member.levelId) : '—'}</Text>
              </View>
            </View>
          );
        })}
        {waitingPartner ? (
          <View style={[styles.seat, styles.seatWaiting]}>
            <Text style={styles.seatAvatar}>🙂</Text>
            <Text style={styles.seatName} numberOfLines={1}>{waitingPartner.name}</Text>
            <View style={styles.seatMeta}>
              <Text style={styles.seatLevel}>{waitingPartner.levelId !== null ? cefrOfLevel(waitingPartner.levelId) : '—'}</Text>
            </View>
          </View>
        ) : null}
        {Array.from({ length: empty }, (_, index) => (
          <Pressable
            key={`empty-${index}`}
            accessibilityRole="button"
            accessibilityLabel="دعوت هم‌صحبت تازه به اتاق"
            style={styles.seatEmpty}
            onPress={onInvite}
          >
            <UserPlus size={14} color={Colors.primary[400]} />
            <Text style={styles.seatEmptyText}>جای خالی</Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.bottomRow}>
        {speakerName ? (
          <View style={styles.rotation}>
            <Text style={styles.rotationText}>نوبت: {speakerName}</Text>
            {nextName ? (
              <>
                <ChevronLeft size={11} color={Colors.neutral[400]} />
                <Text style={styles.rotationNext}>بعد: {nextName}</Text>
              </>
            ) : null}
          </View>
        ) : (
          <Text style={styles.rotationText}>نوبت‌ها آزاد است</Text>
        )}
        <View style={styles.actions}>
          {canSkip ? (
            <Pressable accessibilityRole="button" accessibilityLabel="رد کردن این نوبت" style={styles.action} onPress={onSkip}>
              <Text style={styles.actionText}>رد کردن نوبت</Text>
            </Pressable>
          ) : null}
          <Pressable accessibilityRole="button" accessibilityLabel="توافق سطح مکالمه" style={styles.action} onPress={onNegotiate}>
            <Handshake size={12} color={Colors.primary[600]} />
            <Text style={styles.actionText}>توافق سطح</Text>
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="دعوت به اتاق" style={styles.action} disabled={inviting} onPress={onInvite}>
            {inviting ? <ActivityIndicator size="small" color={Colors.primary[500]} /> : <UserPlus size={12} color={Colors.primary[600]} />}
            <Text style={styles.actionText}>دعوت</Text>
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="ترک اتاق" style={[styles.action, styles.leave]} onPress={onLeave}>
            <LogOut size={12} color={Colors.error[700]} />
            <Text style={styles.leaveText}>ترک اتاق</Text>
          </Pressable>
        </View>
      </View>
      <Text style={styles.capNote}>این اتاق {fa(seats)} نفر جا دارد · {fa(members.length)} نفر حاضر</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginHorizontal: Spacing.md, marginTop: Spacing.sm, backgroundColor: '#FFFFFF', borderRadius: Radius.md, borderWidth: 1, borderColor: '#E3E7F3', padding: Spacing.sm, gap: 6 },
  seatRow: { flexDirection: 'row-reverse', gap: 5 },
  seat: { flex: 1, alignItems: 'center', paddingVertical: 6, borderRadius: Radius.sm, backgroundColor: '#F8FAFF', borderWidth: 1, borderColor: '#E8EDF4', gap: 1 },
  seatMine: { borderColor: Colors.primary[200], backgroundColor: '#F5F4FF' },
  seatSpeaking: { borderColor: Colors.accent[400], backgroundColor: '#ECFDF8' },
  seatWaiting: { borderStyle: 'dashed', opacity: 0.85 },
  seatAvatar: { fontSize: 15 },
  seatName: { fontFamily: Typography.fontFamily, fontSize: 9.5, color: '#334155', maxWidth: 62 },
  seatNameSpeaking: { fontFamily: Typography.boldFontFamily, color: Colors.accent[700] },
  seatMeta: { flexDirection: 'row-reverse', alignItems: 'center', gap: 3 },
  seatLevel: { fontFamily: Typography.latinFontFamily, fontSize: 8.5, fontWeight: '700', color: '#7C8AA5' },
  seatEmpty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 6, borderRadius: Radius.sm, borderWidth: 1, borderStyle: 'dashed', borderColor: Colors.primary[200], gap: 2 },
  seatEmptyText: { fontFamily: Typography.fontFamily, fontSize: 9, color: Colors.primary[400] },
  bottomRow: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', gap: 6, flexWrap: 'wrap' },
  rotation: { flexDirection: 'row-reverse', alignItems: 'center', gap: 4, flexShrink: 1 },
  rotationText: { fontFamily: Typography.boldFontFamily, fontSize: 10.5, color: Colors.accent[700] },
  rotationNext: { fontFamily: Typography.fontFamily, fontSize: 10, color: '#7C8AA5' },
  actions: { flexDirection: 'row-reverse', alignItems: 'center', gap: 5 },
  action: { flexDirection: 'row-reverse', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 4, borderRadius: Radius.full, backgroundColor: '#F5F4FF', borderWidth: 1, borderColor: Colors.primary[200] },
  actionText: { fontFamily: Typography.fontFamily, fontSize: 9.5, color: Colors.primary[600] },
  leave: { backgroundColor: '#FEF2F2', borderColor: '#FECACA' },
  leaveText: { fontFamily: Typography.fontFamily, fontSize: 9.5, color: Colors.error[700] },
  capNote: { fontFamily: Typography.fontFamily, fontSize: 9, color: '#A8B2C4', textAlign: 'right' },
});
