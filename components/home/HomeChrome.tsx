import type { ReactNode } from 'react';
import { Image, Pressable, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BookOpen, Flame, MessageCircle, Sparkles, Headphones, type LucideIcon } from 'lucide-react-native';
import { LocalizedText as Text } from '@/components/LocalizedText';
import { PageNavigation } from '@/components/PageNavigation';
import { MiloGlobeHeadphoneMark } from '@/components/MiloBrandMark';
import { LearningHomeColors as HomeColors, learningHomeStyles as styles } from '@/components/LearningHomeStyles';

/**
 * Shared chrome for every course home (English, German, French, Spanish, Russian, Turkish, Arabic).
 *
 * Every home used to inline the same header, welcome hero, quick-action card,
 * section header and closing note; they now render through these pieces so a
 * visual change lands in one place instead of five.
 */

export function HomeHeader({ title }: { title: string }) {
  return (
    <View style={styles.header}>
      <View style={styles.brandLockup}>
        <View style={styles.brandMark}>
          <MiloGlobeHeadphoneMark size={48} />
        </View>
        <View style={styles.brandCopy}>
          <Text style={styles.headerEyebrow}>MILO LEARNING</Text>
          <Text style={styles.headerTitle}>{title}</Text>
        </View>
      </View>
      <PageNavigation backFallback="/languages" />
    </View>
  );
}

type TagIcon = 'book' | 'sparkles' | 'headphones' | 'message' | 'flame';
const TAG_ICONS: Record<TagIcon, LucideIcon> = { book: BookOpen, sparkles: Sparkles, headphones: Headphones, message: MessageCircle, flame: Flame };
export interface HomeHeroTag {
  icon: TagIcon;
  text: string;
  /** Icon tint; defaults to the warm gold used on the dark hero. */
  color?: string;
}

export function HomeHero({ compact, title, description, tags, stampMain, stampSub, artwork }: {
  compact: boolean;
  title: string;
  description: string;
  /** Up to two short pills under the description. */
  tags: [HomeHeroTag, HomeHeroTag?];
  stampMain: string;
  stampSub: string;
  /** `require(...)`d language artwork (per course). */
  artwork: number;
}) {
  return (
    <LinearGradient
      colors={['#26215C', '#3730A3', '#5146E5']}
      start={{ x: .95, y: .05 }}
      end={{ x: .03, y: 1 }}
      style={[styles.welcomeBlock, compact && styles.welcomeBlockCompact]}
    >
      <View pointerEvents="none" style={styles.welcomeGlowOne} />
      <View pointerEvents="none" style={styles.welcomeGlowTwo} />
      <View style={styles.welcomeCopy}>
        <View style={styles.welcomeEyebrowRow}>
          <Sparkles size={13} color="#F5E7BC" />
        </View>
        <Text style={styles.welcomeTitle}>{title}</Text>
        <Text style={styles.welcomeDescription}>{description}</Text>
        <View style={styles.welcomeTags}>
          {tags.filter((tag): tag is HomeHeroTag => !!tag).map(tag => {
            const Icon = TAG_ICONS[tag.icon];
            return (
              <View key={tag.text} style={styles.welcomeTag}>
                <Icon size={12} color={tag.color ?? '#F5E7BC'} />
                <Text style={styles.welcomeTagText}>{tag.text}</Text>
              </View>
            );
          })}
        </View>
      </View>
      <View style={[styles.welcomeVisual, compact && styles.welcomeVisualCompact]}>
        <Image source={artwork} resizeMode="cover" style={styles.welcomeImage} />
        <LinearGradient colors={['rgba(16,42,86,0.02)', 'rgba(16,42,86,0.36)']} style={styles.welcomeImageShade} />
        <View style={styles.welcomeImageStamp}>
          <Text style={styles.welcomeImageStampMain}>{stampMain}</Text>
          <View style={styles.welcomeImageStampLine} />
          <Text style={styles.welcomeImageStampSub}>{stampSub}</Text>
        </View>
      </View>
    </LinearGradient>
  );
}

export function HomeQuickAction({ icon, iconNode, iconColor, backgroundColor, title, description, accessibilityLabel, accessibilityHint, onPress }: {
  icon?: LucideIcon;
  /** For non-lucide leading visuals (e.g. ProfileIcon). */
  iconNode?: ReactNode;
  iconColor?: string;
  backgroundColor: string;
  title: string;
  description: string;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  onPress: () => void;
}) {
  const Icon = icon;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel} accessibilityHint={accessibilityHint} style={({ pressed }) => [styles.quickCard, pressed && styles.buttonPressed]} onPress={onPress}>
      <View style={[styles.quickIcon, { backgroundColor, alignSelf: 'flex-end' }]}>
        {iconNode ?? (Icon ? <Icon size={18} color={iconColor} /> : null)}
      </View>
      <View style={styles.quickCopy}>
        <Text style={styles.quickTitle}>{title}</Text>
        <Text style={styles.quickDesc} numberOfLines={2}>{description}</Text>
      </View>
    </Pressable>
  );
}

export function HomeSectionTitle({ title, aside }: { title: string; aside?: ReactNode }) {
  return (
    <View style={styles.sectionHeader}>
      <View style={styles.sectionTitleBlock}>
        <Text style={styles.sectionTitle}>{title}</Text>
      </View>
      {aside}
    </View>
  );
}

export function HomeNoteCard({ text }: { text: string }) {
  return (
    <View style={styles.noteCard}>
      <Sparkles size={16} color={HomeColors.accent} />
      <Text style={styles.noteText}>{text}</Text>
    </View>
  );
}
