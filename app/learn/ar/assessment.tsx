import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Lock } from 'lucide-react-native';
import { LocalizedText as Text } from '@/components/LocalizedText';
import LessonRealAssessment, { type RealAssessmentSpeak } from '@/components/LessonRealAssessment';
import { PageNavigation } from '@/components/PageNavigation';
import { EnglishPalette as Palette } from '@/components/EnglishSupplementTask';
import { Radius, Spacing, Typography } from '@/lib/theme';
import { isLanguageEnabled } from '@/lib/features';
import { ARABIC_LESSONS, ARABIC_LEVELS, type ArabicLesson } from '@/lib/arabic/content';
import { ARABIC_NORMAL_SPEECH_RATE, ARABIC_SLOW_SPEECH_RATE, playArabicSpeech } from '@/lib/arabic/speech';
import { stripArabicDiacritics } from '@/lib/arabic/text';
import { addArabicSentenceToReview, getArabicProgress } from '@/lib/arabic/progress';
import { buildRealAssessment, buildRemedialQuestion, type NormalizedAssessmentLesson, type RealAssessmentFocus } from '@/lib/realAssessment';

/** «سنجش واقعی» برای یک درس عربی؛ فقط برای درس‌های تکمیل‌شده باز می‌شود. */
const POOL_SENTENCES = ARABIC_LESSONS.flatMap(item => item.sentences.map(sentence => ({ text: sentence.ar, fa: sentence.fa })));
const POOL_VOCABULARY = ARABIC_LESSONS.flatMap(item => item.sentences.flatMap(sentence => sentence.vocabulary));

const normalizeArabic = (lesson: ArabicLesson): NormalizedAssessmentLesson => ({
  id: lesson.id,
  language: 'ar',
  sentences: lesson.sentences.map(sentence => ({
    id: sentence.id,
    text: sentence.ar,
    fa: sentence.fa,
    vocabulary: sentence.vocabulary.map(entry => ({ word: entry.word, meaning: entry.meaning })),
    plain: sentence.arPlain ?? stripArabicDiacritics(sentence.ar),
  })),
  dialogue: lesson.dialogue.map(line => ({ text: line.ar, fa: line.fa })),
  poolSentences: POOL_SENTENCES,
  poolVocabulary: POOL_VOCABULARY.map(entry => ({ word: entry.word, meaning: entry.meaning })),
});

export default function ArabicAssessmentRoute() {
  const { lessonId } = useLocalSearchParams<{ lessonId?: string }>();
  const router = useRouter();
  const [gate, setGate] = useState<'checking' | 'open' | 'locked'>('checking');

  const lesson = useMemo(() => ARABIC_LESSONS.find(item => item.id === lessonId), [lessonId]);

  useEffect(() => {
    if (!isLanguageEnabled('ar')) return;
    if (!lesson) { setGate('locked'); return; }
    let alive = true;
    getArabicProgress()
      .then(progress => { if (alive) setGate(progress.completedLessonIds.includes(lesson.id) ? 'open' : 'locked'); })
      .catch(() => { if (alive) setGate('locked'); });
    return () => { alive = false; };
  }, [lesson]);

  const normalized = useMemo(() => (lesson ? normalizeArabic(lesson) : null), [lesson]);
  const buildQuestions = useCallback((seed: number) => (normalized ? buildRealAssessment(normalized, seed) : []), [normalized]);
  const buildRemedial = useCallback((missed: ReadonlyArray<RealAssessmentFocus | undefined>) => (normalized ? buildRemedialQuestion(normalized, Math.floor(Math.random() * 2147483647), missed) : null), [normalized]);
  const addMissedToReview = useCallback(async (sentenceIds: string[], lessonId: string) => {
    for (const id of sentenceIds) { try { await addArabicSentenceToReview(id, lessonId); } catch { /* review deck is best-effort */ } }
    return sentenceIds.length;
  }, []);
  const onSpeak: RealAssessmentSpeak = useCallback((text, slow, onDone) => {
    playArabicSpeech(text, { rate: slow ? ARABIC_SLOW_SPEECH_RATE : ARABIC_NORMAL_SPEECH_RATE, onDone, onError: onDone });
  }, []);

  if (!isLanguageEnabled('ar')) return <Redirect href={'/languages' as never} />;

  if (gate === 'checking') {
    return (
      <View style={styles.root}>
        <PageNavigation backFallback="/learn/ar/assessments" />
        <View style={styles.center}><ActivityIndicator size="large" color={Palette.primary} /></View>
      </View>
    );
  }

  if (!lesson || gate === 'locked') {
    return (
      <View style={styles.root}>
        <PageNavigation backFallback="/learn/ar/assessments" />
        <View style={styles.lockedCard}>
          <Lock size={26} color={Palette.muted} />
          <Text style={styles.lockedTitle}>سنجش واقعی این درس هنوز قفل است</Text>
          <Text style={styles.lockedText}>سنجش هر درس، فقط بعد از کامل‌کردن همان درس باز می‌شود. درس را تا پایان برو و بعد دوباره سر بزن.</Text>
          <Text style={styles.lockedAction} onPress={() => router.replace('/learn/ar/assessments' as never)}>بازگشت به فهرست درس‌ها</Text>
        </View>
      </View>
    );
  }

  return (
    <LessonRealAssessment
      language="ar"
      lessonId={lesson.id}
      lessonTitle={lesson.title}
      situation={lesson.situation}
      buildQuestions={buildQuestions}
      buildRemedial={buildRemedial}
      onSpeak={onSpeak}
      backFallback="/learn/ar/assessments"
      addMissedToReview={addMissedToReview}
      levelLabel={lesson ? ARABIC_LEVELS.find(item => item.id === lesson.levelId)?.cefr : undefined}
    />
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Palette.canvas },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  lockedCard: { margin: Spacing.lg, borderRadius: Radius.lg, borderWidth: 1, borderColor: Palette.border, backgroundColor: Palette.surface, padding: Spacing.lg, gap: 10, alignItems: 'center' },
  lockedTitle: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.md, color: Palette.ink, textAlign: 'center', writingDirection: 'rtl' },
  lockedText: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.sm, color: Palette.text, textAlign: 'center', writingDirection: 'rtl', lineHeight: 22 },
  lockedAction: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.sm, color: Palette.primary, padding: Spacing.sm },
});
