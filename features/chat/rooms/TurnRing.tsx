import { LocalizedText as Text } from '@/components/LocalizedText';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { Colors, Typography } from '@/lib/theme';

/**
 * «نوبت‌نما» — whose turn it is, drawn instead of written.
 *
 * A ring around the speaker's avatar fills with the mission progress, so the
 * rotation of a four-seat room is readable at a glance without a sentence.
 */
export default function TurnRing({
  emoji,
  size = 34,
  progress = 0,
  active = false,
  mine = false,
  host = false,
  dimmed = false,
}: {
  emoji: string;
  size?: number;
  progress?: number;
  active?: boolean;
  mine?: boolean;
  host?: boolean;
  dimmed?: boolean;
}) {
  const stroke = 2.5;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, progress));
  const color = active ? Colors.accent[500] : mine ? Colors.primary[400] : Colors.neutral[600];
  return (
    <View style={[styles.wrap, { width: size, height: size }, dimmed && styles.dimmed]}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Circle cx={size / 2} cy={size / 2} r={radius} stroke={active ? '#AEF3DF' : '#E3E7F3'} strokeWidth={stroke} fill="none" />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color}
          strokeWidth={stroke}
          fill="none"
          strokeDasharray={`${circumference}`}
          strokeDashoffset={circumference * (1 - (active ? Math.max(clamped, 8) : clamped) / 100)}
          strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      <Text style={[styles.emoji, { fontSize: size * 0.44 }]}>{emoji || '🙂'}</Text>
      {host ? <View style={styles.hostDot} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', justifyContent: 'center' },
  dimmed: { opacity: 0.45 },
  emoji: { fontFamily: Typography.fontFamily },
  hostDot: { position: 'absolute', bottom: -1, right: -1, width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.warning[500], borderWidth: 1.5, borderColor: '#FFFFFF' },
});
