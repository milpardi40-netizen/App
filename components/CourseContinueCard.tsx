import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BookOpen, Play, ArrowLeft } from 'lucide-react-native';
import { LocalizedText as Text } from './LocalizedText';
import { learningHomeStyles as styles, LearningHomeColors as HomeColors } from './LearningHomeStyles';
import { EnglishProgressTrack } from './EnglishUI';
import { toPersianDigits } from '@/lib/format';

/** The actual English home continue card, shared with the travel adaptation. */
export function CourseContinueCard({tag, order, total, title, subtitle, sentence, sentenceCount, unitLabel, progressTitle, progressLabel, progress, accent, started, accessibilityLabel, onOpen, children}: {
  tag: ReactNode; order: number; total: number; title: string; subtitle: string;
  sentence?: { id: string; text: string; fa: string; vocabulary: Array<{word: string; meaning: string}> };
  sentenceCount: number; unitLabel: string; progressTitle: string; progressLabel: string; progress: number; accent: string;
  started: boolean; accessibilityLabel: string; onOpen: () => void; children?: ReactNode;
}) { return (
          <View style={styles.lessonCard}>
            <LinearGradient colors={['#5146E5', '#20C49A', '#5146E5']} start={{ x: 1, y: 0 }} end={{ x: 0, y: 0 }} style={styles.lessonCardAccent} />
            <View style={styles.lessonMetaRow}>
              {tag}
              <Text style={styles.lessonOrder}>{toPersianDigits(order)} از {toPersianDigits(total)}</Text>
            </View>

            <View style={styles.lessonHeading}>
              <Text style={styles.lessonEyebrow}>ادامهٔ یادگیری</Text>
              <Text style={styles.lessonTitle}>{title}</Text>
              <Text style={styles.lessonSubtitle}>{subtitle}</Text>
            </View>

            {sentence ? (
              <View style={styles.sentenceCard}>
                <View style={styles.sentenceTopRow}>
                  <View style={styles.sentenceIcon}><BookOpen size={15} color={HomeColors.accent} /></View>
                  <Text style={styles.sentenceLabel}>جملهٔ منتخب این درس</Text>
                  <Text style={styles.sentenceNumber}>{toPersianDigits(1)} / {toPersianDigits(sentenceCount)}</Text>
                </View>
                <Text style={styles.sentenceEnglish}>{sentence.text}</Text>
                <Text style={styles.sentencePersian}>{sentence.fa}</Text>
                {!!sentence.vocabulary.length && (
                  <View style={styles.wordChipRow}>
                    {sentence.vocabulary.map(item => (
                      <View key={`${sentence.id}-${item.word}`} style={styles.wordChip}>
                        <Text style={styles.wordChipEn}>{item.word}</Text>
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
                <Text style={styles.levelProgressLabel}>پیشرفت در {progressTitle}</Text>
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
                <LinearGradient colors={['#635BFF', '#4338CA']} start={{ x: .96, y: 0 }} end={{ x: .04, y: 1 }} style={styles.continueButtonGradient}>
                  <Play size={16} color="#F5E7BC" fill="#F5E7BC" />
                  <Text style={styles.continueButtonText}>{started ? 'ادامهٔ آموزش' : 'شروع اولین درس'}</Text>
                  <ArrowLeft size={17} color="#FFFFFF" />
                </LinearGradient>
              </Pressable>
              <View style={styles.lessonCountPill}>
                <Text style={styles.lessonCountValue}>{toPersianDigits(sentenceCount)}</Text>
                <Text style={styles.lessonCountLabel}>{unitLabel}</Text>
              </View>
            </View>
            {children}
          </View>
); }
