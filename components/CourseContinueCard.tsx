import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BookOpen, Play, ArrowLeft } from 'lucide-react-native';
import { LocalizedText as Text } from './LocalizedText';
import { learningHomeStyles as styles, LearningHomeColors as HomeColors } from './LearningHomeStyles';
import { EnglishProgressTrack } from './EnglishUI';
import { toPersianDigits } from '@/lib/format';

export interface ContinueSentence {
  id: string;
  text: string;
  fa: string;
  pronunciation?: string;
  vocabulary: Array<{ word: string; meaning: string }>;
}

/**
 * The single «continue the lesson» card shared by every course home
 * (English, German/French/Spanish starters, Russian, Turkish, Arabic and the
 * Russian-travel adaptation). Language-specific bits arrive as props; lesson
 * content and progress always come from the caller, never from here.
 */
export function CourseContinueCard({
  tag,
  order,
  total,
  title,
  subtitle,
  eyebrow = 'ادامهٔ یادگیری',
  sentence,
  sentenceLabel = 'جملهٔ منتخب این درس',
  sentenceCount,
  sentenceScript = 'ltr',
  accentColors = ['#5146E5', '#20C49A', '#5146E5'],
  ctaColors = ['#635BFF', '#4338CA'],
  progressTitle,
  progressLabel,
  progressText,
  progress,
  accent,
  started,
  done = false,
  doneLabel = 'مشاهدهٔ سطح‌های بعدی',
  accessibilityLabel,
  onOpen,
  children,
}: {
  tag: ReactNode;
  order: number;
  total: number;
  title: string;
  subtitle?: string;
  eyebrow?: string;
  sentence?: ContinueSentence;
  sentenceLabel?: string;
  sentenceCount: number;
  sentenceScript?: 'ltr' | 'rtl';
  /** Tri-stop gradient for the thin accent line on top of the card. */
  accentColors?: [string, string, string];
  /** Two-stop gradient for the primary call-to-action button. */
  ctaColors?: [string, string];
  progressTitle: string;
  progressLabel: string;
  /** Full override for the «پیشرفت در …» line (e.g. starters phrase it differently). */
  progressText?: string;
  progress: number;
  accent: string;
  started: boolean;
  /** Set when the learner finished everything; the CTA switches to doneLabel. */
  done?: boolean;
  doneLabel?: string;
  accessibilityLabel: string;
  onOpen: () => void;
  children?: ReactNode;
}) {
  const rtl = sentenceScript === 'rtl';
  return (
    <View style={styles.lessonCard}>
      <LinearGradient colors={accentColors} start={{ x: 1, y: 0 }} end={{ x: 0, y: 0 }} style={styles.lessonCardAccent} />
      <View style={styles.lessonMetaRow}>
        {tag}
        <Text style={styles.lessonOrder}>{toPersianDigits(order)} از {toPersianDigits(total)}</Text>
      </View>

      <View style={styles.lessonHeading}>
        <Text style={styles.lessonEyebrow}>{eyebrow}</Text>
        <Text style={styles.lessonTitle}>{title}</Text>
        {subtitle ? <Text style={styles.lessonSubtitle}>{subtitle}</Text> : null}
      </View>

      {sentence ? (
        <View style={styles.sentenceCard}>
          <View style={styles.sentenceTopRow}>
            <View style={styles.sentenceIcon}><BookOpen size={15} color={HomeColors.accent} /></View>
            <Text style={styles.sentenceLabel}>{sentenceLabel}</Text>
            <Text style={styles.sentenceNumber}>{toPersianDigits(1)} / {toPersianDigits(sentenceCount)}</Text>
          </View>
          <Text style={rtl ? styles.sentenceArabic : styles.sentenceEnglish}>{sentence.text}</Text>
          <Text style={styles.sentencePersian}>{sentence.fa}</Text>
          {sentence.pronunciation ? <Text style={styles.sentencePronunciation}>{sentence.pronunciation}</Text> : null}
          {!!sentence.vocabulary.length && (
            <View style={styles.wordChipRow}>
              {sentence.vocabulary.map(item => (
                <View key={`${sentence.id}-${item.word}`} style={styles.wordChip}>
                  <Text style={rtl ? styles.wordChipAr : styles.wordChipEn}>{item.word}</Text>
                  <Text style={styles.wordChipDivider}>·</Text>
                  <Text style={styles.wordChipFa}>{item.meaning}</Text>
                </View>
              ))}
            </View>
          )}
        </View>
      ) : null}

      <View style={styles.levelProgressBlock}>
        <View style={styles.levelProgressMeta}>
          <Text style={styles.levelProgressLabel}>{progressText ?? `پیشرفت در ${progressTitle}`}</Text>
          <Text style={styles.levelProgressValue}>{progressLabel}</Text>
        </View>
        <EnglishProgressTrack value={progress} color={accent} height={7} />
      </View>

      <View style={styles.lessonFooter}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={accessibilityLabel}
          style={({ pressed }) => [styles.continueButton, pressed && styles.buttonPressed]}
          onPress={onOpen}
        >
          <LinearGradient colors={ctaColors} start={{ x: .96, y: 0 }} end={{ x: .04, y: 1 }} style={styles.continueButtonGradient}>
            <Play size={16} color="#F5E7BC" fill="#F5E7BC" />
            <Text style={styles.continueButtonText}>{done ? doneLabel : started ? 'ادامهٔ آموزش' : 'شروع اولین درس'}</Text>
            <ArrowLeft size={17} color="#FFFFFF" />
          </LinearGradient>
        </Pressable>
      </View>
      {children}
    </View>
  );
}
