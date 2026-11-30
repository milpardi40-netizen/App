import { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { LocalizedText as Text } from '@/components/LocalizedText';
import { ArrowLeft, Check, ChevronLeft, RotateCcw, Sparkles, Volume2, X } from 'lucide-react-native';
import { PageNavigation } from '@/components/PageNavigation';
import { ProgressTrack } from '@/components/ProgressTrack';
import { EnglishPalette as Palette } from '@/components/EnglishSupplementTask';
import { Radius, Spacing, Typography } from '@/lib/theme';
import { toPersianDigits as fa } from '@/lib/format';
import { gradeWriteAnswer, saveRealAssessmentResult, type RealAssessmentQuestion, type RealAssessmentResult } from '@/lib/realAssessment';

/**
 * «سنجش واقعی» — the full end-of-lesson assessment player.
 * One question at a time, immediate feedback, section labels, and a score screen
 * that stores the learner's best result locally (never touches lesson progress).
 */
export type RealAssessmentSpeak = (text: string, slow: boolean, onDone: () => void) => void;

interface Props {
  language: 'en' | 'ru' | 'ar';
  lessonId: string;
  lessonTitle: string;
  situation: string;
  buildQuestions: () => RealAssessmentQuestion[];
  onSpeak: RealAssessmentSpeak;
  backFallback: string;
  /** Injected for tests; defaults to the real store. */
  saveResult?: (language: 'en' | 'ru' | 'ar', lessonId: string, correct: number, total: number) => Promise<RealAssessmentResult>;
}

const SECTION_HINTS: Record<string, string> = {
  'درک معنی': 'معنی دقیق عبارت درس را انتخاب کن.',
  'بازیابی فعال': 'صورت درست عبارت را از میان گزینه‌ها پیدا کن.',
  'ترتیب واژه‌ها': 'واژه‌ها را به ترتیب متن همین درس بچین.',
  'واژگان': 'واژه‌های همین درس را دقیق به یاد بیاور.',
  'شنیدن': 'صدا را گوش کن؛ معنی درست را انتخاب کن.',
  'درک گفت‌وگو': 'گفت‌وگوی پایان درس را دنبال کن.',
  'نگارش': 'عبارت درس را خودت بنویس.',
};

function bandFor(percent: number): { title: string; text: string } {
  if (percent >= 90) return { title: 'درخشان بود!', text: 'این درس را واقعاً بلدی؛ آمادهٔ درس بعدی هستی.' };
  if (percent >= 75) return { title: 'خیلی خوب!', text: 'بخش عمدهٔ درس را مسلط هستی؛ همین سؤال‌های اشتباه را مرور کن.' };
  if (percent >= 50) return { title: 'خوب پیش رفتی', text: 'پایه را داری؛ یک بار دیگر اتاق گفت‌وگو را تمرین کن و دوباره سنجش بده.' };
  return { title: 'جای پیشرفت دارد', text: 'برگرد درس را مرور کن؛ هر بخش را آرام آرام صدا بزن و بعد دوباره امتحان کن.' };
}

export default function LessonRealAssessment({ language, lessonId, lessonTitle, situation, buildQuestions, onSpeak, backFallback, saveResult }: Props) {
  const router = useRouter();
  const save = saveResult ?? saveRealAssessmentResult;
  const [attempt, setAttempt] = useState(0);
  const buildRef = useRef(buildQuestions);
  buildRef.current = buildQuestions;
  // Rebuilt only for each fresh attempt, never on unrelated re-renders.
  const questions = useMemo(() => buildRef.current(), [attempt]);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, boolean>>({});
  const [selected, setSelected] = useState<number | null>(null);
  const [orderBuilt, setOrderBuilt] = useState<number[]>([]);
  const [writeText, setWriteText] = useState('');
  const [checked, setChecked] = useState(false);
  const [feedbackOk, setFeedbackOk] = useState<boolean | null>(null);
  const [finished, setFinished] = useState(false);
  const [best, setBest] = useState<RealAssessmentResult | null>(null);
  const savedRef = useRef(false);

  const total = questions.length;
  const current = questions[index];
  const correctCount = useMemo(() => Object.values(answers).filter(Boolean).length, [answers]);

  // Reset per-question state when the question changes; auto-play audio for listening items.
  useEffect(() => {
    setSelected(null);
    setOrderBuilt([]);
    setWriteText('');
    setChecked(false);
    setFeedbackOk(null);
    if (current?.kind === 'listen' && current.audioText) onSpeak(current.audioText, false, () => undefined);
  }, [index, attempt]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!finished || savedRef.current) return;
    savedRef.current = true;
    void save(language, lessonId, correctCount, total).then(setBest).catch(() => setBest(null));
  }, [finished, language, lessonId, correctCount, total, save]);

  const sectionStats = useMemo(() => {
    const stats: Record<string, { correct: number; total: number }> = {};
    questions.forEach(question => {
      const entry = stats[question.section] ?? { correct: 0, total: 0 };
      entry.total += 1;
      if (answers[question.id]) entry.correct += 1;
      stats[question.section] = entry;
    });
    return stats;
  }, [questions, answers]);

  const answerMcq = (optionIndex: number) => {
    if (checked || !current || (current.kind !== 'mcq' && current.kind !== 'listen')) return;
    const ok = optionIndex === current.correctIndex;
    setSelected(optionIndex);
    setAnswers(previous => ({ ...previous, [current.id]: ok }));
    setFeedbackOk(ok);
    setChecked(true);
  };

  const togglePickedWord = (wordIndex: number) => setOrderBuilt(previous => (previous.includes(wordIndex) ? previous : [...previous, wordIndex]));
  const unpickBuiltWord = (position: number) => setOrderBuilt(previous => previous.filter((_, index) => index !== position));

  const checkOrder = () => {
    if (checked || !current || current.kind !== 'order' || orderBuilt.length !== current.correctOrder.length) return;
    const built = orderBuilt.map(wordIndex => current.words[wordIndex]);
    const ok = current.correctOrder.every((word, position) => built[position] === word);
    setAnswers(previous => ({ ...previous, [current.id]: ok }));
    setFeedbackOk(ok);
    setChecked(true);
  };

  const checkWrite = () => {
    if (checked || !current || current.kind !== 'write') return;
    const ok = gradeWriteAnswer(writeText, current.answers);
    setAnswers(previous => ({ ...previous, [current.id]: ok }));
    setFeedbackOk(ok);
    setChecked(true);
  };

  const nextQuestion = () => {
    if (index + 1 < total) setIndex(value => value + 1);
    else setFinished(true);
  };

  const restart = () => {
    savedRef.current = false;
    setAnswers({});
    setIndex(0);
    setFinished(false);
    setBest(null);
    setAttempt(value => value + 1);
  };

  if (total === 0) {
    return (
      <View style={styles.root}>
        <PageNavigation backFallback={backFallback} />
        <View style={styles.centerCard}>
          <Text style={styles.cardTitle}>سنجش این درس آماده نیست</Text>
          <Text style={styles.cardText}>محتوای این درس برای ساخت سنجش کافی نیست. بعداً دوباره سر بزن.</Text>
        </View>
      </View>
    );
  }

  if (finished) {
    const percent = total > 0 ? Math.round((correctCount / total) * 100) : 0;
    const band = bandFor(percent);
    return (
      <View style={styles.root}>
        <PageNavigation backFallback={backFallback} />
        <ScrollView contentContainerStyle={styles.resultScroll} showsVerticalScrollIndicator={false}>
          <View style={styles.resultHero}>
            <Sparkles size={18} color={Palette.primaryDark} />
            <Text style={styles.resultPercent}>{fa(percent)}٪</Text>
            <Text style={styles.resultTitle}>{band.title}</Text>
            <Text style={styles.resultText}>{band.text}</Text>
            <Text style={styles.resultScore}>{fa(correctCount)} پاسخ درست از {fa(total)} سؤال</Text>
            {best ? <Text style={styles.resultBest}>{best.percent === percent ? 'این بهترین نتیجهٔ تو در این درس است' : `بهترین نتیجه‌ات: ${fa(best.percent)}٪`}{' · '}تلاش شمارهٔ {fa(best.attempts)}</Text> : <Text style={styles.resultBest}>در حال ثبت نتیجه…</Text>}
          </View>
          <View style={styles.sectionBreakdown}>
            <Text style={styles.sectionHeading}>ریز نتیجهٔ بخش‌ها</Text>
            {Object.entries(sectionStats).map(([section, stat]) => (
              <View key={section} style={styles.sectionRow}>
                <Text style={styles.sectionRowLabel}>{section}</Text>
                <Text style={styles.sectionRowValue}>{fa(stat.correct)} از {fa(stat.total)}</Text>
              </View>
            ))}
          </View>
          <View style={styles.resultActions}>
            <Pressable accessibilityRole="button" style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]} onPress={restart}>
              <RotateCcw size={17} color="#FFFFFF" />
              <Text style={styles.primaryButtonText}>تلاش دوباره</Text>
            </Pressable>
            <Pressable accessibilityRole="button" style={({ pressed }) => [styles.ghostButton, pressed && styles.pressed]} onPress={() => router.back()}>
              <ArrowLeft size={17} color={Palette.primaryDark} />
              <Text style={styles.ghostButtonText}>بازگشت به فهرست درس‌ها</Text>
            </Pressable>
          </View>
        </ScrollView>
      </View>
    );
  }

  const sectionHint = current ? SECTION_HINTS[current.section] : '';

  return (
    <View style={styles.root}>
      <PageNavigation backFallback={backFallback} />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <View style={styles.headerBlock}>
          <Text style={styles.lessonEyebrow}>سنجش واقعی · {lessonTitle}</Text>
          <Text style={styles.situationText} numberOfLines={2}>{situation}</Text>
          <View style={styles.progressRow}>
            <Text style={styles.progressText}>{fa(index + 1)} از {fa(total)}</Text>
            <ProgressTrack value={((index + 1) / total) * 100} height={5} />
          </View>
          <View style={styles.sectionChip}><Text style={styles.sectionChipText}>{current?.section}</Text><Text style={styles.sectionHint}>{sectionHint}</Text></View>
        </View>

        {current && (
          <View style={styles.card}>
            {current.kind === 'listen' ? (
              <Pressable accessibilityRole="button" accessibilityLabel="پخش صدای عبارت درس" style={({ pressed }) => [styles.listenButton, pressed && styles.pressed]} onPress={() => onSpeak(current.audioText ?? '', false, () => undefined)}>
                <Volume2 size={26} color="#FFFFFF" />
                <Text style={styles.listenText}>پخش صدا</Text>
              </Pressable>
            ) : null}

            {(current.kind === 'mcq' || current.kind === 'listen') && <Text style={styles.prompt}>{current.promptFa}</Text>}

            {(current.kind === 'mcq' || current.kind === 'listen') && (
              <View style={styles.options}>
                {current.options.map((option, optionIndex) => {
                  const isSelected = selected === optionIndex;
                  const isCorrectOption = checked && optionIndex === current.correctIndex;
                  const isWrongPick = checked && isSelected && optionIndex !== current.correctIndex;
                  return (
                    <Pressable
                      key={optionIndex}
                      accessibilityRole="radio"
                      accessibilityState={{ checked: isSelected, disabled: checked }}
                      disabled={checked}
                      onPress={() => answerMcq(optionIndex)}
                      style={({ pressed }) => [styles.option, isCorrectOption && styles.optionCorrect, isWrongPick && styles.optionWrong, !checked && pressed && styles.optionPressed]}
                    >
                      <View style={[styles.optionMark, isCorrectOption && styles.optionMarkCorrect, isWrongPick && styles.optionMarkWrong]}>
                        {isCorrectOption ? <Check size={14} color="#FFFFFF" /> : isWrongPick ? <X size={14} color="#FFFFFF" /> : <Text style={styles.optionMarkText}>{fa(optionIndex + 1)}</Text>}
                      </View>
                      <Text style={styles.optionText}>{option}</Text>
                    </Pressable>
                  );
                })}
              </View>
            )}

            {current.kind === 'order' && (
              <>
                <Text style={styles.prompt}>{current.promptFa}</Text>
                <View style={styles.builtRow}>
                  <Text style={styles.builtLabel}>جملهٔ تو:</Text>
                  <View style={styles.chipsWrap}>
                    {orderBuilt.length === 0 ? <Text style={styles.emptyBuilt}>واژه‌ها را به ترتیب لمس کن</Text>
                      : orderBuilt.map((wordIndex, position) => (
                        <Pressable key={`built-${position}`} accessibilityRole="button" disabled={checked} onPress={() => unpickBuiltWord(position)} style={styles.builtChip}>
                          <Text style={styles.builtChipText}>{current.words[wordIndex]}</Text>
                        </Pressable>
                      ))}
                  </View>
                </View>
                <View style={styles.chipsWrap}>
                  {current.words.map((word, wordIndex) => {
                    const picked = orderBuilt.includes(wordIndex);
                    return (
                      <Pressable key={`pick-${wordIndex}`} accessibilityRole="button" accessibilityState={{ selected: picked }} disabled={checked || picked} onPress={() => togglePickedWord(wordIndex)} style={[styles.wordChip, picked && styles.wordChipPicked]}>
                        <Text style={[styles.wordChipText, picked && styles.wordChipTextPicked]}>{word}</Text>
                      </Pressable>
                    );
                  })}
                </View>
                {!checked && (
                  <Pressable accessibilityRole="button" accessibilityState={{ disabled: orderBuilt.length !== current.correctOrder.length }} disabled={orderBuilt.length !== current.correctOrder.length} style={({ pressed }) => [styles.secondaryButton, orderBuilt.length !== current.correctOrder.length && styles.buttonDisabled, pressed && styles.pressed]} onPress={checkOrder}>
                    <Text style={styles.secondaryButtonText}>ثبت پاسخ</Text>
                  </Pressable>
                )}
              </>
            )}

            {current.kind === 'write' && (
              <>
                <Text style={styles.prompt}>{current.promptFa}</Text>
                <TextInput
                  value={writeText}
                  onChangeText={setWriteText}
                  placeholder="عبارت را اینجا بنویس…"
                  placeholderTextColor="#A5ACB8"
                  autoCapitalize="none"
                  autoCorrect={false}
                  editable={!checked}
                  style={styles.textInput}
                />
                {!checked && (
                  <Pressable accessibilityRole="button" accessibilityState={{ disabled: !writeText.trim() }} disabled={!writeText.trim()} style={({ pressed }) => [styles.secondaryButton, !writeText.trim() && styles.buttonDisabled, pressed && styles.pressed]} onPress={checkWrite}>
                    <Text style={styles.secondaryButtonText}>ثبت پاسخ</Text>
                  </Pressable>
                )}
              </>
            )}

            {checked && (
              <View style={[styles.feedback, feedbackOk ? styles.feedbackOk : styles.feedbackWrong]}>
                <View style={styles.feedbackHead}>
                  {feedbackOk ? <Check size={16} color="#047857" /> : <X size={16} color="#B4233B" />}
                  <Text style={[styles.feedbackTitle, feedbackOk ? styles.feedbackTitleOk : styles.feedbackTitleWrong]}>{feedbackOk ? 'درست بود!' : 'این یکی نه؛ پاسخ درست را ببین:'}</Text>
                </View>
                <Text style={styles.feedbackText}>{current.explanationFa}</Text>
                <Pressable accessibilityRole="button" style={({ pressed }) => [styles.primaryButton, styles.feedbackNext, pressed && styles.pressed]} onPress={nextQuestion}>
                  <Text style={styles.primaryButtonText}>{index + 1 < total ? 'سؤال بعدی' : 'دیدن نتیجه'}</Text>
                  <ChevronLeft size={17} color="#FFFFFF" />
                </Pressable>
              </View>
            )}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Palette.canvas },
  content: { padding: Spacing.md, paddingBottom: Spacing.xxl, gap: Spacing.md, width: '100%', maxWidth: 640, alignSelf: 'center' },
  centerCard: { margin: Spacing.lg, borderRadius: Radius.lg, borderWidth: 1, borderColor: Palette.border, backgroundColor: Palette.surface, padding: Spacing.lg, gap: 8 },
  cardTitle: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.md, color: Palette.ink, textAlign: 'right', writingDirection: 'rtl' },
  cardText: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.sm, color: Palette.text, textAlign: 'right', writingDirection: 'rtl', lineHeight: 22 },
  headerBlock: { gap: 8 },
  lessonEyebrow: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.xs, color: Palette.muted, textAlign: 'right', writingDirection: 'rtl' },
  situationText: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.xs, color: Palette.text, textAlign: 'right', writingDirection: 'rtl', lineHeight: 18 },
  progressRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: 10 },
  progressText: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.xs, color: Palette.primaryDark, minWidth: 44, textAlign: 'center' },
  sectionChip: { flexDirection: 'row-reverse', alignItems: 'center', gap: 8, alignSelf: 'flex-end', backgroundColor: Palette.primarySoft, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6, maxWidth: '100%' },
  sectionChipText: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.xs, color: Palette.primaryDark },
  sectionHint: { flexShrink: 1, fontFamily: Typography.fontFamily, fontSize: 10, color: Palette.primaryDark, textAlign: 'right', writingDirection: 'rtl' },
  card: { gap: 14, borderRadius: Radius.lg, borderWidth: 1, borderColor: Palette.border, backgroundColor: Palette.surface, padding: Spacing.md },
  prompt: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.md, color: Palette.ink, textAlign: 'right', writingDirection: 'rtl', lineHeight: 26 },
  listenButton: { alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 18, backgroundColor: Palette.primary, paddingHorizontal: 22, paddingVertical: 14 },
  listenText: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.md, color: '#FFFFFF' },
  options: { gap: 10 },
  option: { flexDirection: 'row-reverse', alignItems: 'center', gap: 10, minHeight: 52, borderRadius: Radius.md, borderWidth: 1, borderColor: Palette.border, backgroundColor: Palette.surfaceMuted, paddingHorizontal: 12, paddingVertical: 10 },
  optionPressed: { backgroundColor: '#EDE9FE' },
  optionCorrect: { backgroundColor: '#ECFDF5', borderColor: '#34D399' },
  optionWrong: { backgroundColor: Palette.dangerSoft ?? '#FFF0F2', borderColor: '#FCA5A5' },
  optionMark: { width: 28, height: 28, borderRadius: 9, backgroundColor: Palette.primarySoft, alignItems: 'center', justifyContent: 'center' },
  optionMarkCorrect: { backgroundColor: '#10B981' },
  optionMarkWrong: { backgroundColor: '#F43F5E' },
  optionMarkText: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.xs, color: Palette.primaryDark },
  optionText: { flex: 1, fontFamily: Typography.fontFamily, fontSize: Typography.sizes.sm, color: Palette.ink, textAlign: 'right', writingDirection: 'rtl', lineHeight: 22 },
  chipsWrap: { flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 8 },
  builtRow: { gap: 8, borderRadius: Radius.md, borderWidth: 1, borderColor: Palette.border, borderStyle: 'dashed', padding: 10 },
  builtLabel: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.xs, color: Palette.text, textAlign: 'right', writingDirection: 'rtl' },
  emptyBuilt: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.xs, color: '#A5ACB8', textAlign: 'right', writingDirection: 'rtl' },
  builtChip: { borderRadius: 10, backgroundColor: Palette.primarySoft, borderWidth: 1, borderColor: Palette.primary, paddingHorizontal: 12, paddingVertical: 8 },
  builtChipText: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.sm, color: Palette.primaryDark },
  wordChip: { borderRadius: 10, backgroundColor: Palette.surfaceMuted, borderWidth: 1, borderColor: Palette.border, paddingHorizontal: 12, paddingVertical: 8 },
  wordChipText: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.sm, color: Palette.ink },
  wordChipPicked: { opacity: 0.35, backgroundColor: Palette.surfaceMuted },
  wordChipTextPicked: { color: Palette.muted },
  secondaryButton: { alignSelf: 'flex-start', borderRadius: 12, backgroundColor: Palette.primarySoft, paddingHorizontal: 18, paddingVertical: 10 },
  secondaryButtonText: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.sm, color: Palette.primaryDark },
  buttonDisabled: { opacity: 0.45 },
  pressed: { opacity: 0.85 },
  textInput: { minHeight: 54, borderRadius: Radius.md, borderWidth: 1, borderColor: Palette.border, backgroundColor: Palette.surfaceMuted, paddingHorizontal: 14, paddingVertical: 12, fontFamily: Typography.fontFamily, fontSize: Typography.sizes.md, color: Palette.ink, textAlign: 'right', writingDirection: 'rtl' },
  feedback: { gap: 10, borderRadius: Radius.md, borderWidth: 1, padding: 12 },
  feedbackOk: { backgroundColor: '#ECFDF5', borderColor: '#A7F3D0' },
  feedbackWrong: { backgroundColor: '#FFF7F7', borderColor: '#FECACA' },
  feedbackHead: { flexDirection: 'row-reverse', alignItems: 'center', gap: 6 },
  feedbackTitle: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.sm, flexShrink: 1, textAlign: 'right', writingDirection: 'rtl' },
  feedbackTitleOk: { color: '#047857' },
  feedbackTitleWrong: { color: '#B4233B' },
  feedbackText: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.sm, color: Palette.text, textAlign: 'right', writingDirection: 'rtl', lineHeight: 22 },
  feedbackNext: { alignSelf: 'flex-start' },
  primaryButton: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 14, backgroundColor: Palette.primary, paddingHorizontal: 22, paddingVertical: 13 },
  primaryButtonText: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.sm, color: '#FFFFFF' },
  resultScroll: { padding: Spacing.lg, gap: Spacing.md, width: '100%', maxWidth: 560, alignSelf: 'center' },
  resultHero: { alignItems: 'center', gap: 8, borderRadius: Radius.lg, borderWidth: 1, borderColor: Palette.border, backgroundColor: Palette.surface, padding: Spacing.xl },
  resultPercent: { fontFamily: Typography.fontFamily, fontSize: 56, lineHeight: 72, color: Palette.primaryDark },
  resultTitle: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.lg, color: Palette.ink },
  resultText: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.sm, color: Palette.text, textAlign: 'center', writingDirection: 'rtl', lineHeight: 22 },
  resultScore: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.sm, color: Palette.primaryDark },
  resultBest: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.xs, color: Palette.muted },
  sectionBreakdown: { gap: 8, borderRadius: Radius.lg, borderWidth: 1, borderColor: Palette.border, backgroundColor: Palette.surface, padding: Spacing.md },
  sectionHeading: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.sm, color: Palette.ink, textAlign: 'right', writingDirection: 'rtl' },
  sectionRow: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: Palette.border, paddingVertical: 8 },
  sectionRowLabel: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.sm, color: Palette.text, textAlign: 'right', writingDirection: 'rtl' },
  sectionRowValue: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.sm, color: Palette.primaryDark },
  resultActions: { gap: 10 },
  ghostButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 14, borderWidth: 1, borderColor: Palette.border, backgroundColor: Palette.surface, paddingVertical: 13 },
  ghostButtonText: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.sm, color: Palette.primaryDark },
});
