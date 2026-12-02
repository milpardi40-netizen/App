import { useRouter } from 'expo-router';
import {
  ArrowLeft,
  Bookmark,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Layers,
  ListOrdered,
  RotateCcw,
  Search,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react-native';
import type { ReactNode } from 'react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { toPersianDigits } from '@/lib/format';
import {
  groupByLetter,
  lessonSentences,
  matchesVocabularyQuery,
  vocabularyCoverage,
  type CourseVocabulary,
  type LessonVocabulary,
  type VocabularyEntry,
  type VocabularySentenceView,
} from '@/lib/lessonVocabulary';
import {
  isMarked,
  learnedCount,
  totalLearnedCount,
  useVocabularyMarks,
  type VocabularyMark,
  type VocabularyMarksDocument,
} from '@/lib/vocabularyMarks';

/**
 * «واژه‌های شاخص» — sentence-first vocabulary for the Russian course.
 *
 * Structure (deliberately not a card feed):
 *  1. فهرست — a lesson map: totals, cross-lesson search, and compact lesson tiles.
 *  2. درس — the lesson as a sentence timeline. Every sentence keeps its teaching order, its
 *     translation and audio, and carries the words it actually uses. A word is studied by opening
 *     its sheet from inside its sentence, where every other sentence using it is one tap away.
 *  3. الفبا — the same lesson as a dictionary index, letter by letter, for looking a word up.
 *  4. مرور جمله‌ها — practice moves sentence by sentence: read, reveal the words, mark what you know.
 *
 * Counts and words come from `lib/lessonVocabulary` (built from the shipped lessons); the learner's
 * marks live in `lib/vocabularyMarks` and never touch course progress.
 */

const fa = (value: number | string) => toPersianDigits(value);

const C = {
  canvas: '#FAF8F4',
  card: '#FFFFFF',
  ink: '#191919',
  text: '#303030',
  muted: '#595959',
  faint: '#8A857C',
  border: '#E8E3DA',
  soft: '#F7F5F0',
  accent: '#5146E5',
  accentDeep: '#3730A3',
  accentSoft: '#EFEDFF',
  accentLine: '#DAD4FB',
  sage: '#07886A',
  sageSoft: '#ECFDF8',
  sageLine: '#B7E7D6',
  amber: '#A65C14',
  amberSoft: '#FEF6E7',
  amberLine: '#F0DAB3',
  mark: '#FFF0C9',
  spine: '#D9D3F6',
};

const WORD_FONT = 'Times New Roman';
const FA = 'Vazirmatn';
const FA_BOLD = 'Vazirmatn-Bold';

export interface SentenceVocabularyScreenProps {
  course: CourseVocabulary;
  completedLessonIds?: ReadonlyArray<string> | null;
  onSpeak: (text: string) => void;
  lessonHref: (lessonId: string) => string;
  /** Deep link: `/learn/ru/key-words?lesson=…`. */
  initialLessonId?: string;
  /** Deep link: `/learn/ru/key-words?lesson=…&word=…` opens that word's sheet straight away. */
  initialWordKey?: string;
  initialQuery?: string;
  bottomNav?: ReactNode;
}

export function SentenceVocabularyScreen({
  course,
  completedLessonIds,
  onSpeak,
  lessonHref,
  initialLessonId,
  initialWordKey,
  initialQuery,
  bottomNav,
}: SentenceVocabularyScreenProps) {
  const router = useRouter();
  const { marks, ready, toggle } = useVocabularyMarks(course.language);
  const [openLessonId, setOpenLessonId] = useState<string | null>(() =>
    initialLessonId && course.lessons.some(item => item.id === initialLessonId) ? initialLessonId : null,
  );
  const [pendingWordKey, setPendingWordKey] = useState<string | undefined>(initialWordKey);

  const coverage = useMemo(() => vocabularyCoverage(course, completedLessonIds), [course, completedLessonIds]);
  const completed = useMemo(() => new Set(completedLessonIds ?? []), [completedLessonIds]);
  const lesson = openLessonId ? course.lessons.find(item => item.id === openLessonId) ?? null : null;

  const toggleMark = (lessonId: string, entry: VocabularyEntry, mark: VocabularyMark) =>
    toggle(lessonId, entry.wordKey, mark);

  const openLesson = (lessonId: string, wordKey?: string) => {
    setOpenLessonId(lessonId);
    setPendingWordKey(wordKey);
  };

  const consumeInitialWord = useCallback(() => setPendingWordKey(undefined), []);

  return (
    <View style={styles.root}>
      {lesson ? (
        <LessonScreen
          key={lesson.id}
          course={course}
          lesson={lesson}
          marks={marks}
          marksReady={ready}
          isCompleted={completed.has(lesson.id)}
          initialQuery={initialQuery ?? ''}
          initialWordKey={pendingWordKey}
          onConsumeInitialWord={consumeInitialWord}
          onBack={() => setOpenLessonId(null)}
          onPrev={() => openLesson(course.lessons[lesson.index - 2]?.id ?? lesson.id)}
          onNext={() => openLesson(course.lessons[lesson.index]?.id ?? lesson.id)}
          onOpenLessonPage={() => router.push(lessonHref(lesson.id) as never)}
          onSpeak={onSpeak}
          onToggleMark={toggleMark}
        />
      ) : (
        <LessonMap
          course={course}
          marks={marks}
          coverage={coverage}
          completed={completed}
          onOpenLesson={openLesson}
          onSpeak={onSpeak}
        />
      )}
      {bottomNav}
    </View>
  );
}

/* ───────────────────────────── 1. the map of lessons ───────────────────────────── */

function LessonMap({
  course,
  marks,
  coverage,
  completed,
  onOpenLesson,
  onSpeak,
}: {
  course: CourseVocabulary;
  marks: VocabularyMarksDocument;
  coverage: ReturnType<typeof vocabularyCoverage>;
  completed: Set<string>;
  onOpenLesson: (lessonId: string, wordKey?: string) => void;
  onSpeak: (text: string) => void;
}) {
  const [query, setQuery] = useState('');
  const needle = query.trim();
  const learned = totalLearnedCount(marks);
  const mastery = course.totalUnique > 0 ? Math.min(100, Math.round((learned / course.totalUnique) * 100)) : 0;

  const sentencesPerLesson = useMemo(
    () => new Map(course.lessons.map(lesson => [lesson.id, lessonSentences(lesson).length])),
    [course.lessons],
  );

  const suggested = coverage?.suggestedLessonId
    ? course.lessons.find(lesson => lesson.id === coverage.suggestedLessonId) ?? null
    : null;

  const results = useMemo(() => {
    if (!needle) return [];
    const hits: Array<{ lesson: LessonVocabulary; entry: VocabularyEntry }> = [];
    for (const lesson of course.lessons) {
      for (const entry of lesson.entries) {
        if (matchesVocabularyQuery(entry, needle)) hits.push({ lesson, entry });
        if (hits.length >= 80) return hits;
      }
    }
    return hits;
  }, [course.lessons, needle]);

  return (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={styles.mapPage}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.mapHead}>
        <Text style={styles.mapKicker}>واژه‌های شاخص · روسی · PRE‑A1</Text>
        <Text style={styles.mapTitle}>واژه‌ها، از دل جمله</Text>
        <Text style={styles.mapSub}>
          هر درس جمله‌هایش را نشان می‌دهد؛ زیر هر جمله، واژه‌هایی که در همان جمله آمده‌اند. واژه را از
          داخل جمله‌اش باز کنید تا همهٔ جمله‌هایش را ببینید.
        </Text>
      </View>

      <View style={styles.totalCard}>
        <View style={styles.totalNumberBlock}>
          <Text style={styles.totalLabel}>واژهٔ یکتا</Text>
          <Text style={styles.totalNumber}>{fa(course.totalUnique)}</Text>
        </View>
        <View style={styles.totalDivider} />
        <View style={styles.totalSide}>
          <View style={styles.totalRow}>
            <Text style={styles.totalRowLabel}>درس</Text>
            <Text style={styles.totalRowValue}>{fa(course.lessons.length)}</Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={styles.totalRowLabel}>جمله</Text>
            <Text style={styles.totalRowValue}>{fa(course.sentenceCount)}</Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={styles.totalRowLabel}>بلدم</Text>
            <Text style={[styles.totalRowValue, { color: C.sage }]}>{fa(learned)}</Text>
          </View>
        </View>
      </View>

      <View style={styles.masteryRow}>
        <View style={styles.masteryTrack}>
          <View style={[styles.masteryFill, { width: `${mastery}%` }]} />
        </View>
        <Text style={styles.masteryText}>{fa(mastery)}٪ واژه‌ها را بلدم</Text>
      </View>

      {suggested ? (
        <Pressable
          onPress={() => onOpenLesson(suggested.id)}
          style={styles.suggestRow}
          accessibilityRole="button"
          accessibilityLabel={`ادامه از درس ${suggested.index}: ${suggested.title}`}
        >
          <View style={styles.suggestIcon}>
            <GraduationCap size={17} color={C.accent} />
          </View>
          <View style={styles.suggestCopy}>
            <Text style={styles.suggestKicker}>{coverage && coverage.percent > 0 ? 'ادامهٔ شما' : 'شروع از اینجا'}</Text>
            <Text style={styles.suggestTitle} numberOfLines={1}>درس {fa(suggested.index)} — {suggested.title}</Text>
          </View>
          <ChevronLeft size={17} color={C.accent} />
        </Pressable>
      ) : null}

      <View style={styles.searchBox}>
        <Search size={16} color={C.faint} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="جست‌وجوی واژه در همهٔ درس‌ها…"
          placeholderTextColor={C.faint}
          style={styles.searchInput}
          returnKeyType="search"
          accessibilityLabel="جست‌وجو در واژه‌های همهٔ درس‌ها"
        />
        {query ? (
          <Pressable onPress={() => setQuery('')} hitSlop={10} accessibilityRole="button" accessibilityLabel="پاک کردن جست‌وجو">
            <X size={14} color={C.faint} />
          </Pressable>
        ) : null}
      </View>

      {needle ? (
        <View style={styles.results}>
          <Text style={styles.sectionLabel}>{fa(results.length)} واژه با «{needle}»</Text>
          {results.length === 0 ? (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyText}>چیزی پیدا نشد. املای روسی یا معنی فارسی را امتحان کنید.</Text>
            </View>
          ) : (
            results.map(({ lesson, entry }) => (
              <View key={`${lesson.id}:${entry.wordKey}`} style={styles.resultRow}>
                <Pressable
                  onPress={() => onOpenLesson(lesson.id, entry.wordKey)}
                  style={styles.resultMain}
                  accessibilityRole="button"
                  accessibilityLabel={`${entry.displayWord} — ${entry.meaning} — درس ${lesson.index}`}
                  accessibilityHint="باز کردن جمله‌های این واژه"
                >
                  <Text style={styles.resultWord} numberOfLines={1}>{entry.displayWord}</Text>
                  <Text style={styles.resultMeaning} numberOfLines={1}>{entry.meaning}</Text>
                  <Text style={styles.resultMeta}>درس {fa(lesson.index)} · {fa(lesson.title)}</Text>
                </Pressable>
                <Pressable
                  onPress={() => onSpeak(entry.displayWord)}
                  hitSlop={8}
                  style={styles.resultSound}
                  accessibilityRole="button"
                  accessibilityLabel={`شنیدن ${entry.displayWord}`}
                >
                  <Volume2 size={15} color={C.accent} />
                </Pressable>
              </View>
            ))
          )}
        </View>
      ) : (
        <View style={styles.tilesBlock}>
          <Text style={styles.sectionLabel}>درس‌ها — یکی را باز کنید</Text>
          <View style={styles.tiles}>
            {course.lessons.map(lesson => {
              const learnedInLesson = learnedCount(marks, lesson.id);
              const ratio = lesson.total > 0 ? learnedInLesson / lesson.total : 0;
              return (
                <Pressable
                  key={lesson.id}
                  onPress={() => onOpenLesson(lesson.id)}
                  style={[styles.tile, completed.has(lesson.id) && styles.tileDone]}
                  accessibilityRole="button"
                  accessibilityLabel={`درس ${lesson.index}: ${lesson.title} — ${lesson.total} واژه، ${sentencesPerLesson.get(lesson.id) ?? 0} جمله`}
                  accessibilityHint="باز کردن خط زمان جمله‌ها"
                >
                  <View style={styles.tileTop}>
                    <Text style={styles.tileNumber}>{fa(lesson.index).padStart(2, '۰')}</Text>
                    {learnedInLesson > 0 ? (
                      <View style={styles.tileDoneDot}>
                        <Check size={9} color={C.sage} />
                      </View>
                    ) : null}
                  </View>
                  <Text style={styles.tileTitle} numberOfLines={2}>{lesson.title}</Text>
                  <Text style={styles.tileMeta}>
                    {fa(lesson.total)} واژه · {fa(sentencesPerLesson.get(lesson.id) ?? 0)} جمله
                  </Text>
                  <View style={styles.tileTrack}>
                    <View style={[styles.tileFill, { width: `${Math.round(ratio * 100)}%` }]} />
                  </View>
                </Pressable>
              );
            })}
          </View>
        </View>
      )}

      <Text style={styles.footnote}>
        فهرست، شمارش‌ها و ترتیب جمله‌ها از خودِ درس‌ها ساخته می‌شوند؛ هیچ واژه‌ای دستی اضافه یا حذف
        نشده. «بلدم»، «نیاز به مرور» و «نشان‌شده» فقط وضعیت مطالعهٔ همین صفحه‌اند و پیشرفت یا
        تکمیل درس‌ها را تغییر نمی‌دهند.
      </Text>
    </ScrollView>
  );
}

/* ───────────────────────────── 2. one lesson, sentence by sentence ───────────────────────────── */

function LessonScreen({
  course,
  lesson,
  marks,
  marksReady,
  isCompleted,
  initialQuery,
  initialWordKey,
  onConsumeInitialWord,
  onBack,
  onPrev,
  onNext,
  onOpenLessonPage,
  onSpeak,
  onToggleMark,
}: {
  course: CourseVocabulary;
  lesson: LessonVocabulary;
  marks: VocabularyMarksDocument;
  marksReady: boolean;
  isCompleted: boolean;
  initialQuery: string;
  initialWordKey?: string;
  onConsumeInitialWord: () => void;
  onBack: () => void;
  onPrev: () => void;
  onNext: () => void;
  onOpenLessonPage: () => void;
  onSpeak: (text: string) => void;
  onToggleMark: (lessonId: string, entry: VocabularyEntry, mark: VocabularyMark) => void;
}) {
  const [mode, setMode] = useState<'sentences' | 'alphabet'>('sentences');
  const [query, setQuery] = useState(initialQuery);
  const [sheet, setSheet] = useState<VocabularyEntry | null>(null);
  const [review, setReview] = useState<{ at: number; revealed: boolean } | null>(null);
  const scrollRef = useRef<ScrollView | null>(null);
  const letterOffsets = useRef<Record<string, number>>({});

  const sentences = useMemo(() => lessonSentences(lesson), [lesson]);
  const letters = useMemo(() => groupByLetter(lesson.entries), [lesson.entries]);
  const learned = learnedCount(marks, lesson.id);
  const mastery = lesson.total > 0 ? Math.round((learned / lesson.total) * 100) : 0;

  // Deep link: open the requested word once, inside the lesson it belongs to.
  useEffect(() => {
    if (!initialWordKey) return;
    const entry = lesson.entries.find(item => item.wordKey === initialWordKey);
    if (entry) {
      setMode('sentences');
      setSheet(entry);
    }
    onConsumeInitialWord();
  }, [initialWordKey, lesson.entries, onConsumeInitialWord]);

  const needle = query.trim().toLowerCase();
  const visibleSentences = useMemo(() => {
    if (!needle) return sentences;
    return sentences.filter(sentence => {
      if (sentence.text.toLowerCase().includes(needle)) return true;
      return sentence.entries.some(entry => matchesVocabularyQuery(entry, needle));
    });
  }, [sentences, needle]);

  const visibleLetters = useMemo(() => {
    if (!needle) return letters;
    return letters
      .map(group => ({ letter: group.letter, entries: group.entries.filter(entry => matchesVocabularyQuery(entry, needle)) }))
      .filter(group => group.entries.length > 0);
  }, [letters, needle]);

  const hasPrev = lesson.index > 1;
  const hasNext = lesson.index < course.lessons.length;
  const isChannel = mode === 'alphabet';

  const jumpToLetter = (letter: string) => {
    const y = letterOffsets.current[letter];
    if (typeof y === 'number') scrollRef.current?.scrollTo({ y: Math.max(0, y - 8), animated: true });
  };

  return (
    <View style={styles.flex}>
      <View style={styles.topBar}>
        <Pressable onPress={onBack} hitSlop={10} style={styles.iconButton} accessibilityRole="button" accessibilityLabel="بازگشت به فهرست درس‌ها">
          <ArrowLeft size={19} color={C.ink} style={styles.flip} />
        </Pressable>
        <View style={styles.topTitle}>
          <Text style={styles.topTitleText} numberOfLines={1}>{lesson.title}</Text>
          <Text style={styles.topTitleSub}>
            درس {fa(lesson.index)} از {fa(course.lessons.length)}{isCompleted ? ' · تکمیل‌شده' : ''}
          </Text>
        </View>
        <Pressable
          onPress={onOpenLessonPage}
          hitSlop={10}
          style={styles.iconButtonGhost}
          accessibilityRole="button"
          accessibilityLabel="رفتن به خود درس"
        >
          <GraduationCap size={17} color={C.accent} />
        </Pressable>
      </View>

      <ScrollView
        ref={scrollRef}
        style={styles.flex}
        contentContainerStyle={styles.lessonPage}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.lessonStrip}>
          <View style={styles.stripStat}>
            <Text style={styles.stripValue}>{fa(lesson.total)}</Text>
            <Text style={styles.stripLabel}>واژه</Text>
          </View>
          <View style={styles.stripDot} />
          <View style={styles.stripStat}>
            <Text style={styles.stripValue}>{fa(sentences.length)}</Text>
            <Text style={styles.stripLabel}>جمله</Text>
          </View>
          <View style={styles.stripDot} />
          <View style={styles.stripStat}>
            <Text style={[styles.stripValue, { color: C.sage }]}>{marksReady ? fa(learned) : '…'}</Text>
            <Text style={styles.stripLabel}>بلدم</Text>
          </View>
          <View style={styles.stripTrack}>
            <View style={[styles.stripFill, { width: `${mastery}%` }]} />
          </View>
        </View>

        <View style={styles.segment}>
          <Pressable
            onPress={() => setMode('sentences')}
            style={[styles.segmentItem, !isChannel && styles.segmentItemActive]}
            accessibilityRole="button"
            accessibilityState={{ selected: !isChannel }}
            accessibilityLabel={`نمایش جمله‌ها، ${sentences.length} جمله`}
          >
            <Layers size={14} color={!isChannel ? '#FFFFFF' : C.muted} />
            <Text style={[styles.segmentText, !isChannel && styles.segmentTextActive]}>جمله‌ها</Text>
          </Pressable>
          <Pressable
            onPress={() => setMode('alphabet')}
            style={[styles.segmentItem, isChannel && styles.segmentItemActive]}
            accessibilityRole="button"
            accessibilityState={{ selected: isChannel }}
            accessibilityLabel="نمایش فهرست الفبایی واژه‌ها"
          >
            <ListOrdered size={14} color={isChannel ? '#FFFFFF' : C.muted} />
            <Text style={[styles.segmentText, isChannel && styles.segmentTextActive]}>الفبا</Text>
          </Pressable>
        </View>

        <View style={styles.searchBox}>
          <Search size={16} color={C.faint} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder={isChannel ? 'جست‌وجو در واژه‌ها…' : 'جست‌وجو در جمله‌ها و واژه‌ها…'}
            placeholderTextColor={C.faint}
            style={styles.searchInput}
            returnKeyType="search"
            accessibilityLabel="جست‌وجو در این درس"
          />
          {query ? (
            <Pressable onPress={() => setQuery('')} hitSlop={10} accessibilityRole="button" accessibilityLabel="پاک کردن جست‌وجو">
              <X size={14} color={C.faint} />
            </Pressable>
          ) : null}
        </View>

        {isChannel ? (
          <View style={styles.alphabetBlock}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.letterRail}>
              {visibleLetters.map(group => (
                <Pressable
                  key={group.letter}
                  onPress={() => jumpToLetter(group.letter)}
                  style={styles.letterChip}
                  accessibilityRole="button"
                  accessibilityLabel={`رفتن به حرف ${group.letter}`}
                >
                  <Text style={styles.letterChipText}>{group.letter}</Text>
                  <Text style={styles.letterChipCount}>{fa(group.entries.length)}</Text>
                </Pressable>
              ))}
            </ScrollView>

            {visibleLetters.length === 0 ? (
              <View style={styles.emptyBox}>
                <Text style={styles.emptyText}>واژه‌ای با این جست‌وجو پیدا نشد.</Text>
              </View>
            ) : (
              visibleLetters.map(group => (
                <View
                  key={group.letter}
                  onLayout={event => {
                    letterOffsets.current[group.letter] = event.nativeEvent.layout.y;
                  }}
                  style={styles.letterSection}
                >
                  <View style={styles.letterHead}>
                    <Text style={styles.letterBig}>{group.letter}</Text>
                    <View style={styles.letterRule} />
                    <Text style={styles.letterCount}>{fa(group.entries.length)} واژه</Text>
                  </View>
                  {group.entries.map(entry => {
                    const entryLearned = isMarked(marks, lesson.id, entry.wordKey, 'learned');
                    const entryReview = isMarked(marks, lesson.id, entry.wordKey, 'review');
                    const entryBookmark = isMarked(marks, lesson.id, entry.wordKey, 'bookmark');
                    return (
                      <Pressable
                        key={entry.wordKey}
                        onPress={() => setSheet(entry)}
                        style={styles.alphabetRow}
                        accessibilityRole="button"
                        accessibilityLabel={`${entry.displayWord} — ${entry.meaning} — در ${entry.occurrences.length} جمله`}
                        accessibilityHint="باز کردن برگهٔ واژه"
                      >
                        <View style={styles.alphabetCopy}>
                          <Text style={[styles.alphabetWord, !entry.isNewInCourse && styles.alphabetWordSeen]} numberOfLines={1}>
                            {entry.displayWord}
                          </Text>
                          <Text style={styles.alphabetMeaning} numberOfLines={1}>{entry.meaning}</Text>
                        </View>
                        <View style={styles.alphabetState}>
                          {entryBookmark ? <Bookmark size={11} color={C.accent} fill={C.accent} /> : null}
                          <Text style={styles.alphabetSentences}>{fa(entry.occurrences.length)} جمله</Text>
                          {entryLearned ? <Check size={12} color={C.sage} /> : entryReview ? <RotateCcw size={11} color={C.amber} /> : null}
                        </View>
                        <ChevronLeft size={14} color={C.faint} />
                      </Pressable>
                    );
                  })}
                </View>
              ))
            )}
          </View>
        ) : (
          <View style={styles.timeline}>
            {visibleSentences.length === 0 ? (
              <View style={styles.emptyBox}>
                <Text style={styles.emptyText}>جمله‌ای با این جست‌وجو پیدا نشد.</Text>
              </View>
            ) : (
              visibleSentences.map((sentence, position) => (
                <SentenceRow
                  key={sentence.index}
                  sentence={sentence}
                  isLast={position === visibleSentences.length - 1}
                  lessonId={lesson.id}
                  marks={marks}
                  onSpeak={onSpeak}
                  onOpenWord={setSheet}
                />
              ))
            )}
          </View>
        )}

        <View style={styles.lessonNav}>
          <Pressable
            onPress={onPrev}
            disabled={!hasPrev}
            style={[styles.lessonNavButton, !hasPrev && styles.lessonNavDisabled]}
            accessibilityRole="button"
            accessibilityLabel="درس قبلی"
            accessibilityState={{ disabled: !hasPrev }}
          >
            <ChevronRight size={15} color={hasPrev ? C.ink : C.faint} />
            <Text style={[styles.lessonNavText, !hasPrev && styles.lessonNavTextDisabled]}>درس قبلی</Text>
          </Pressable>
          <Pressable
            onPress={onNext}
            disabled={!hasNext}
            style={[styles.lessonNavButton, !hasNext && styles.lessonNavDisabled]}
            accessibilityRole="button"
            accessibilityLabel="درس بعدی"
            accessibilityState={{ disabled: !hasNext }}
          >
            <Text style={[styles.lessonNavText, !hasNext && styles.lessonNavTextDisabled]}>درس بعدی</Text>
            <ChevronLeft size={15} color={hasNext ? C.ink : C.faint} />
          </Pressable>
        </View>

        <Text style={styles.lessonFootnote}>
          شمارهٔ هر جمله همان ترتیب آموزش در درس است. واژه‌ها با اولین جمله‌ای که در آن آمده‌اند معرفی
          می‌شوند؛ برای دیدن بقیهٔ جمله‌ها، روی خود واژه بزنید.
        </Text>
      </ScrollView>

      <View style={styles.actionBar}>
        <Pressable
          onPress={onOpenLessonPage}
          style={styles.actionBarGhost}
          accessibilityRole="button"
          accessibilityLabel="رفتن به درس در مسیر آموزشی"
        >
          <Text style={styles.actionBarGhostText}>درس</Text>
        </Pressable>
        <Pressable
          onPress={() => setReview({ at: 0, revealed: false })}
          style={styles.actionBarPrimary}
          accessibilityRole="button"
          accessibilityLabel={`مرور جمله‌های این درس، ${sentences.length} جمله`}
        >
          <Sparkles size={15} color="#FFFFFF" />
          <Text style={styles.actionBarPrimaryText}>مرور جمله‌ها · {fa(sentences.length)}</Text>
        </Pressable>
      </View>

      <WordSheet
        entry={sheet}
        lesson={lesson}
        marks={marks}
        onClose={() => setSheet(null)}
        onSpeak={onSpeak}
        onToggleMark={onToggleMark}
      />

      <SentenceReview
        visible={Boolean(review)}
        sentences={sentences}
        state={review}
        lessonId={lesson.id}
        marks={marks}
        onClose={() => setReview(null)}
        onSpeak={onSpeak}
        onToggleMark={onToggleMark}
        onAdvance={() => setReview(current => (current ? { at: current.at + 1, revealed: false } : current))}
        onReveal={() => setReview(current => (current ? { ...current, revealed: true } : current))}
      />
    </View>
  );
}

function SentenceRow({
  sentence,
  isLast,
  lessonId,
  marks,
  onSpeak,
  onOpenWord,
}: {
  sentence: VocabularySentenceView;
  isLast: boolean;
  lessonId: string;
  marks: VocabularyMarksDocument;
  onSpeak: (text: string) => void;
  onOpenWord: (entry: VocabularyEntry) => void;
}) {
  return (
    <View style={styles.sentenceRow}>
      <View style={styles.spine}>
        <View style={styles.spineNode}>
          <Text style={styles.spineNodeText}>{fa(sentence.index)}</Text>
        </View>
        {!isLast ? <View style={styles.spineLine} /> : null}
      </View>

      <View style={styles.sentenceCard}>
        <View style={styles.sentenceHead}>
          <Text style={styles.sentenceText}>{sentence.text}</Text>
          <Pressable
            onPress={() => onSpeak(sentence.text)}
            hitSlop={8}
            style={styles.sentenceSound}
            accessibilityRole="button"
            accessibilityLabel={`شنیدن جملهٔ ${sentence.index}`}
          >
            <Volume2 size={15} color={C.accent} />
          </Pressable>
        </View>
        {sentence.fa ? <Text style={styles.sentenceFa}>{sentence.fa}</Text> : null}

        <View style={styles.chips}>
          {sentence.entries.map(entry => {
            const learned = isMarked(marks, lessonId, entry.wordKey, 'learned');
            const review = isMarked(marks, lessonId, entry.wordKey, 'review');
            const bookmark = isMarked(marks, lessonId, entry.wordKey, 'bookmark');
            return (
              <Pressable
                key={entry.wordKey}
                onPress={() => onOpenWord(entry)}
                style={[styles.chip, learned && styles.chipLearned, review && styles.chipReview, bookmark && !learned && !review && styles.chipBookmarked]}
                accessibilityRole="button"
                accessibilityLabel={`${entry.displayWord} — ${entry.meaning}`}
                accessibilityHint="باز کردن برگهٔ واژه و بقیهٔ جمله‌ها"
              >
                <Text style={styles.chipWord}>{entry.displayWord}</Text>
                {learned ? <Check size={10} color={C.sage} /> : null}
                {!learned && review ? <RotateCcw size={10} color={C.amber} /> : null}
                {!learned && !review && bookmark ? <Bookmark size={9} color={C.accent} fill={C.accent} /> : null}
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );
}

/* ───────────────────────────── 3. the word sheet ───────────────────────────── */

function WordSheet({
  entry,
  lesson,
  marks,
  onClose,
  onSpeak,
  onToggleMark,
}: {
  entry: VocabularyEntry | null;
  lesson: LessonVocabulary;
  marks: VocabularyMarksDocument;
  onClose: () => void;
  onSpeak: (text: string) => void;
  onToggleMark: (lessonId: string, entry: VocabularyEntry, mark: VocabularyMark) => void;
}) {
  if (!entry) return null;
  const learned = isMarked(marks, lesson.id, entry.wordKey, 'learned');
  const review = isMarked(marks, lesson.id, entry.wordKey, 'review');
  const bookmark = isMarked(marks, lesson.id, entry.wordKey, 'bookmark');

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.sheetBackdrop}>
        <Pressable style={styles.sheetDismiss} onPress={onClose} accessibilityRole="button" accessibilityLabel="بستن برگهٔ واژه" />
        <View style={styles.sheet}>
          <View style={styles.sheetHandle} />
          <View style={styles.sheetHead}>
            <View style={styles.sheetWordBlock}>
              <Text style={styles.sheetWord}>{entry.displayWord}</Text>
              <Text style={styles.sheetMeaning}>{entry.meaning}</Text>
              {entry.root ? <Text style={styles.sheetRoot}>ریشه: {entry.root}</Text> : null}
            </View>
            <Pressable
              onPress={() => onSpeak(entry.displayWord)}
              style={styles.sheetSound}
              accessibilityRole="button"
              accessibilityLabel={`شنیدن ${entry.displayWord}`}
            >
              <Volume2 size={19} color={C.accent} />
            </Pressable>
          </View>

          <View style={styles.sheetActions}>
            <Pressable
              onPress={() => onToggleMark(lesson.id, entry, 'learned')}
              style={[styles.sheetAction, learned && styles.sheetActionLearned]}
              accessibilityRole="button"
              accessibilityState={{ selected: learned }}
              accessibilityLabel={learned ? `برداشتن «بلدم» از ${entry.displayWord}` : `بلدم: ${entry.displayWord}`}
            >
              <Check size={14} color={learned ? C.sage : C.muted} />
              <Text style={[styles.sheetActionText, learned && { color: C.sage }]}>بلدم</Text>
            </Pressable>
            <Pressable
              onPress={() => onToggleMark(lesson.id, entry, 'review')}
              style={[styles.sheetAction, review && styles.sheetActionReview]}
              accessibilityRole="button"
              accessibilityState={{ selected: review }}
              accessibilityLabel={review ? `برداشتن «نیاز به مرور» از ${entry.displayWord}` : `نیاز به مرور: ${entry.displayWord}`}
            >
              <RotateCcw size={14} color={review ? C.amber : C.muted} />
              <Text style={[styles.sheetActionText, review && { color: C.amber }]}>نیاز به مرور</Text>
            </Pressable>
            <Pressable
              onPress={() => onToggleMark(lesson.id, entry, 'bookmark')}
              style={[styles.sheetAction, styles.sheetActionIcon, bookmark && styles.sheetActionBookmark]}
              accessibilityRole="button"
              accessibilityState={{ selected: bookmark }}
              accessibilityLabel={bookmark ? `برداشتن نشان ${entry.displayWord}` : `نشان‌کردن ${entry.displayWord}`}
            >
              <Bookmark size={15} color={bookmark ? C.accent : C.muted} fill={bookmark ? C.accent : 'transparent'} />
            </Pressable>
          </View>

          <View style={styles.sheetSectionHead}>
            <Text style={styles.sheetSectionTitle}>در این درس</Text>
            <Text style={styles.sheetSectionCount}>{fa(entry.occurrences.length)} جمله</Text>
          </View>

          <ScrollView style={styles.sheetScroll} contentContainerStyle={styles.sheetScrollContent} showsVerticalScrollIndicator={false}>
            {entry.occurrences.map(occurrence => (
              <View key={occurrence.id} style={styles.occurrenceCard}>
                <View style={styles.occurrenceTop}>
                  <Text style={styles.occurrenceIndex}>جملهٔ {fa(occurrence.index)}</Text>
                  <Pressable
                    onPress={() => onSpeak(occurrence.text)}
                    hitSlop={8}
                    style={styles.occurrenceSound}
                    accessibilityRole="button"
                    accessibilityLabel={`شنیدن جملهٔ ${occurrence.index}`}
                  >
                    <Volume2 size={13} color={C.sage} />
                  </Pressable>
                </View>
                <HighlightedSentence text={occurrence.text} word={entry.displayWord} />
                {occurrence.fa ? <Text style={styles.occurrenceFa}>{occurrence.fa}</Text> : null}
              </View>
            ))}
            <Text style={styles.sheetHint}>
              واژه در همین جمله‌ها آموزش داده شده است؛ شنیدن جمله و دیدن ترجمه، معنی را در بافت ثابت می‌کند.
            </Text>
          </ScrollView>

          <Pressable onPress={onClose} style={styles.sheetClose} accessibilityRole="button" accessibilityLabel="بستن">
            <Text style={styles.sheetCloseText}>بستن</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

/* ───────────────────────────── 4. sentence review ───────────────────────────── */

function SentenceReview({
  visible,
  sentences,
  state,
  lessonId,
  marks,
  onClose,
  onSpeak,
  onToggleMark,
  onAdvance,
  onReveal,
}: {
  visible: boolean;
  sentences: VocabularySentenceView[];
  state: { at: number; revealed: boolean } | null;
  lessonId: string;
  marks: VocabularyMarksDocument;
  onClose: () => void;
  onSpeak: (text: string) => void;
  onToggleMark: (lessonId: string, entry: VocabularyEntry, mark: VocabularyMark) => void;
  onAdvance: () => void;
  onReveal: () => void;
}) {
  if (!state) return null;
  const sentence = sentences[state.at];
  const done = !sentence;

  const markAll = (mark: VocabularyMark) => {
    if (!sentence) return;
    for (const entry of sentence.entries) {
      if (!isMarked(marks, lessonId, entry.wordKey, mark)) onToggleMark(lessonId, entry, mark);
    }
    onAdvance();
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.reviewBackdrop}>
        <View style={styles.reviewCard}>
          <View style={styles.reviewHead}>
            <Text style={styles.reviewCounter}>
              {done ? 'پایان' : `جمله ${fa(state.at + 1)} از ${fa(sentences.length)}`}
            </Text>
            <Text style={styles.reviewTitle}>مرور جمله‌ها</Text>
            <Pressable onPress={onClose} hitSlop={10} accessibilityRole="button" accessibilityLabel="بستن مرور">
              <X size={18} color={C.muted} />
            </Pressable>
          </View>

          {done ? (
            <View style={styles.reviewDone}>
              <Sparkles size={22} color={C.accent} />
              <Text style={styles.reviewDoneTitle}>همهٔ جمله‌های این درس مرور شد</Text>
              <Pressable onPress={onClose} style={styles.reviewPrimary} accessibilityRole="button" accessibilityLabel="بازگشت به درس">
                <Text style={styles.reviewPrimaryText}>بازگشت به درس</Text>
              </Pressable>
            </View>
          ) : (
            <>
              <View style={styles.reviewSentenceBox}>
                <Text style={styles.reviewSentence}>{sentence.text}</Text>
                <Pressable
                  onPress={() => onSpeak(sentence.text)}
                  style={styles.reviewSound}
                  accessibilityRole="button"
                  accessibilityLabel="شنیدن جمله"
                >
                  <Volume2 size={15} color={C.accent} />
                </Pressable>
              </View>
              {state.revealed && sentence.fa ? <Text style={styles.reviewFa}>{sentence.fa}</Text> : null}

              <View style={styles.reviewWords}>
                {sentence.entries.map(entry => (
                  <View key={entry.wordKey} style={styles.reviewWordRow}>
                    <Text style={styles.reviewWord}>{entry.displayWord}</Text>
                    {state.revealed ? (
                      <Text style={styles.reviewMeaning}>{entry.meaning}</Text>
                    ) : (
                      <Text style={styles.reviewHidden}>•••</Text>
                    )}
                  </View>
                ))}
              </View>

              {!state.revealed ? (
                <Pressable onPress={onReveal} style={styles.reviewReveal} accessibilityRole="button" accessibilityLabel="نمایش معنی واژه‌های جمله">
                  <ChevronDown size={14} color={C.accent} />
                  <Text style={styles.reviewRevealText}>نمایش معنی‌ها</Text>
                </Pressable>
              ) : null}

              <View style={styles.reviewActions}>
                <Pressable onPress={() => markAll('learned')} style={[styles.reviewButton, styles.reviewButtonGood]} accessibilityRole="button" accessibilityLabel="این جمله را بلدم">
                  <Check size={15} color={C.sage} />
                  <Text style={[styles.reviewButtonText, { color: C.sage }]}>بلدم</Text>
                </Pressable>
                <Pressable onPress={() => markAll('review')} style={[styles.reviewButton, styles.reviewButtonReview]} accessibilityRole="button" accessibilityLabel="واژه‌های این جمله را نیاز به مرور کن">
                  <RotateCcw size={15} color={C.amber} />
                  <Text style={[styles.reviewButtonText, { color: C.amber }]}>نیاز به مرور</Text>
                </Pressable>
              </View>
              <Pressable onPress={onAdvance} style={styles.reviewSkip} accessibilityRole="button" accessibilityLabel="رد کردن این جمله">
                <Text style={styles.reviewSkipText}>رد کردن</Text>
              </Pressable>
            </>
          )}
        </View>
      </View>
    </Modal>
  );
}

function HighlightedSentence({ text, word }: { text: string; word: string }) {
  const base = text.toLowerCase();
  const at = base.indexOf(word.toLowerCase());
  if (at < 0) return <Text style={styles.occurrenceText}>{text}</Text>;
  return (
    <Text style={styles.occurrenceText}>
      {text.slice(0, at)}
      <Text style={styles.occurrenceHighlight}>{text.slice(at, at + word.length)}</Text>
      {text.slice(at + word.length)}
    </Text>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.canvas },
  flex: { flex: 1 },
  flip: { transform: [{ scaleX: -1 }] },

  /* map */
  mapPage: { width: '100%', maxWidth: 760, alignSelf: 'center', paddingHorizontal: 14, paddingTop: 18, paddingBottom: 26, gap: 12 },
  mapHead: { gap: 4, paddingHorizontal: 2 },
  mapKicker: { fontFamily: FA_BOLD, fontSize: 9.5, letterSpacing: 0.4, color: C.faint, writingDirection: 'rtl', textAlign: 'right' },
  mapTitle: { fontFamily: FA_BOLD, fontSize: 26, lineHeight: 38, color: C.ink, writingDirection: 'rtl', textAlign: 'right' },
  mapSub: { fontFamily: FA, fontSize: 11, lineHeight: 20, color: C.muted, writingDirection: 'rtl', textAlign: 'right' },

  totalCard: { flexDirection: 'row-reverse', alignItems: 'center', gap: 14, padding: 15, borderRadius: 20, borderWidth: 1, borderColor: C.border, backgroundColor: C.card },
  totalNumberBlock: { alignItems: 'center', gap: 1, paddingHorizontal: 8 },
  totalLabel: { fontFamily: FA, fontSize: 9, color: C.faint, writingDirection: 'rtl' },
  totalNumber: { fontFamily: FA_BOLD, fontSize: 34, lineHeight: 44, color: C.ink },
  totalDivider: { width: 1, alignSelf: 'stretch', backgroundColor: C.border },
  totalSide: { flex: 1, gap: 5 },
  totalRow: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between' },
  totalRowLabel: { fontFamily: FA, fontSize: 9.5, color: C.muted, writingDirection: 'rtl' },
  totalRowValue: { fontFamily: FA_BOLD, fontSize: 11, color: C.ink },

  masteryRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: 9, paddingHorizontal: 2 },
  masteryTrack: { flex: 1, height: 5, borderRadius: 99, backgroundColor: '#EDE8DF', overflow: 'hidden' },
  masteryFill: { height: '100%', borderRadius: 99, backgroundColor: C.sage },
  masteryText: { fontFamily: FA, fontSize: 9, color: C.faint, writingDirection: 'rtl' },

  suggestRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: 10, padding: 11, borderRadius: 15, borderWidth: 1, borderColor: C.accentLine, backgroundColor: C.accentSoft },
  suggestIcon: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center', borderRadius: 11, backgroundColor: '#FFFFFF' },
  suggestCopy: { flex: 1, gap: 1, alignItems: 'flex-end' },
  suggestKicker: { fontFamily: FA_BOLD, fontSize: 8.5, color: C.accent, writingDirection: 'rtl' },
  suggestTitle: { fontFamily: FA_BOLD, fontSize: 11.5, color: C.ink, writingDirection: 'rtl', textAlign: 'right' },

  searchBox: { flexDirection: 'row-reverse', alignItems: 'center', gap: 8, height: 46, paddingHorizontal: 12, borderRadius: 13, borderWidth: 1, borderColor: C.border, backgroundColor: C.card },
  searchInput: { flex: 1, fontFamily: FA, fontSize: 12, color: C.ink, textAlign: 'right', writingDirection: 'rtl', paddingVertical: 0 },

  sectionLabel: { fontFamily: FA_BOLD, fontSize: 10, color: C.faint, writingDirection: 'rtl', textAlign: 'right', paddingHorizontal: 2 },

  results: { gap: 8 },
  resultRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: 8, padding: 10, borderRadius: 13, borderWidth: 1, borderColor: C.border, backgroundColor: C.card },
  resultMain: { flex: 1, gap: 1, alignItems: 'flex-end' },
  resultWord: { fontFamily: WORD_FONT, fontSize: 16, color: C.ink, writingDirection: 'ltr', textAlign: 'right' },
  resultMeaning: { fontFamily: FA, fontSize: 10, color: C.muted, writingDirection: 'rtl', textAlign: 'right' },
  resultMeta: { fontFamily: FA, fontSize: 8.5, color: C.faint, writingDirection: 'rtl', textAlign: 'right' },
  resultSound: { width: 30, height: 30, alignItems: 'center', justifyContent: 'center', borderRadius: 9, backgroundColor: C.accentSoft },

  tilesBlock: { gap: 8 },
  tiles: { flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 8 },
  tile: { width: '48.6%', gap: 3, padding: 11, borderRadius: 15, borderWidth: 1, borderColor: C.border, backgroundColor: C.card },
  tileDone: { borderColor: C.sageLine, backgroundColor: '#FCFFFD' },
  tileTop: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between' },
  tileNumber: { fontFamily: FA_BOLD, fontSize: 9.5, color: C.faint },
  tileDoneDot: { width: 16, height: 16, alignItems: 'center', justifyContent: 'center', borderRadius: 6, backgroundColor: C.sageSoft },
  tileTitle: { fontFamily: FA_BOLD, fontSize: 11.5, lineHeight: 19, color: C.ink, writingDirection: 'rtl', textAlign: 'right', minHeight: 38 },
  tileMeta: { fontFamily: FA, fontSize: 8.5, color: C.faint, writingDirection: 'rtl', textAlign: 'right' },
  tileTrack: { height: 3, borderRadius: 99, backgroundColor: '#EFEBE3', overflow: 'hidden', marginTop: 2 },
  tileFill: { height: '100%', borderRadius: 99, backgroundColor: C.sage },

  footnote: { marginTop: 4, padding: 11, borderRadius: 12, borderWidth: 1, borderStyle: 'dashed', borderColor: '#DCD6CA', backgroundColor: '#FCFBF8', fontFamily: FA, fontSize: 9, lineHeight: 17, color: C.muted, writingDirection: 'rtl', textAlign: 'right' },

  /* lesson header */
  topBar: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', gap: 10, paddingHorizontal: 14, paddingTop: 10, paddingBottom: 10, backgroundColor: C.canvas, borderBottomWidth: 1, borderBottomColor: 'rgba(232,227,218,0.85)' },
  iconButton: { width: 37, height: 37, alignItems: 'center', justifyContent: 'center', borderRadius: 12, borderWidth: 1, borderColor: C.border, backgroundColor: C.card },
  iconButtonGhost: { width: 37, height: 37, alignItems: 'center', justifyContent: 'center', borderRadius: 12, backgroundColor: C.accentSoft },
  topTitle: { flex: 1, alignItems: 'center', gap: 1 },
  topTitleText: { fontFamily: FA_BOLD, fontSize: 13.5, color: C.ink, writingDirection: 'rtl', textAlign: 'center' },
  topTitleSub: { fontFamily: FA, fontSize: 9, color: C.faint, writingDirection: 'rtl', textAlign: 'center' },

  lessonPage: { width: '100%', maxWidth: 760, alignSelf: 'center', paddingHorizontal: 14, paddingTop: 10, paddingBottom: 20, gap: 10 },

  lessonStrip: { flexDirection: 'row-reverse', alignItems: 'center', gap: 8, paddingVertical: 8, paddingHorizontal: 11, borderRadius: 14, borderWidth: 1, borderColor: C.border, backgroundColor: C.card },
  stripStat: { alignItems: 'center', minWidth: 40 },
  stripValue: { fontFamily: FA_BOLD, fontSize: 14, color: C.ink },
  stripLabel: { fontFamily: FA, fontSize: 8, color: C.faint, writingDirection: 'rtl' },
  stripDot: { width: 3, height: 3, borderRadius: 99, backgroundColor: '#D8D2C7' },
  stripTrack: { flex: 1, height: 4, borderRadius: 99, backgroundColor: '#EFEBE3', overflow: 'hidden' },
  stripFill: { height: '100%', borderRadius: 99, backgroundColor: C.sage },

  segment: { flexDirection: 'row-reverse', gap: 6, padding: 4, borderRadius: 13, backgroundColor: '#F1EDE5' },
  segmentItem: { flex: 1, flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'center', gap: 5, height: 34, borderRadius: 10 },
  segmentItemActive: { backgroundColor: C.accent },
  segmentText: { fontFamily: FA_BOLD, fontSize: 10.5, color: C.muted, writingDirection: 'rtl' },
  segmentTextActive: { color: '#FFFFFF' },

  /* timeline */
  timeline: { gap: 0 },
  sentenceRow: { flexDirection: 'row-reverse', gap: 8 },
  spine: { width: 26, alignItems: 'center' },
  spineNode: { width: 24, height: 24, alignItems: 'center', justifyContent: 'center', borderRadius: 99, borderWidth: 1, borderColor: C.accentLine, backgroundColor: C.card },
  spineNodeText: { fontFamily: FA_BOLD, fontSize: 8.5, color: C.accent },
  spineLine: { flex: 1, width: 1.5, marginVertical: 3, backgroundColor: C.spine },
  sentenceCard: { flex: 1, gap: 5, marginBottom: 10, padding: 11, borderRadius: 16, borderWidth: 1, borderColor: C.border, backgroundColor: C.card },
  sentenceHead: { flexDirection: 'row-reverse', alignItems: 'flex-start', gap: 8 },
  sentenceText: { flex: 1, fontFamily: WORD_FONT, fontSize: 15.5, lineHeight: 25, color: C.ink, textAlign: 'right', writingDirection: 'ltr' },
  sentenceSound: { width: 27, height: 27, alignItems: 'center', justifyContent: 'center', borderRadius: 8, backgroundColor: C.accentSoft },
  sentenceFa: { fontFamily: FA, fontSize: 10, lineHeight: 18, color: C.muted, writingDirection: 'rtl', textAlign: 'right' },
  chips: { flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 6, marginTop: 2 },
  chip: { flexDirection: 'row-reverse', alignItems: 'center', gap: 4, paddingHorizontal: 9, paddingVertical: 5, borderRadius: 999, borderWidth: 1, borderColor: C.border, backgroundColor: C.soft },
  chipLearned: { borderColor: C.sageLine, backgroundColor: C.sageSoft },
  chipReview: { borderColor: C.amberLine, backgroundColor: C.amberSoft },
  chipBookmarked: { borderColor: C.accentLine, backgroundColor: C.accentSoft },
  chipWord: { fontFamily: WORD_FONT, fontSize: 11.5, color: C.ink, writingDirection: 'ltr' },

  /* alphabet */
  alphabetBlock: { gap: 8 },
  letterRail: { gap: 6, paddingHorizontal: 1, paddingVertical: 2 },
  letterChip: { flexDirection: 'row-reverse', alignItems: 'center', gap: 3, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 9, borderWidth: 1, borderColor: C.border, backgroundColor: C.card },
  letterChipText: { fontFamily: WORD_FONT, fontSize: 13, color: C.ink },
  letterChipCount: { fontFamily: FA, fontSize: 8, color: C.faint },
  letterSection: { gap: 5, marginBottom: 8 },
  letterHead: { flexDirection: 'row-reverse', alignItems: 'center', gap: 8, paddingTop: 4 },
  letterBig: { fontFamily: WORD_FONT, fontSize: 22, color: C.accentDeep, lineHeight: 26 },
  letterRule: { flex: 1, height: 1, backgroundColor: C.border },
  letterCount: { fontFamily: FA, fontSize: 8.5, color: C.faint, writingDirection: 'rtl' },
  alphabetRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: 8, paddingVertical: 8, paddingHorizontal: 10, borderRadius: 12, borderWidth: 1, borderColor: C.border, backgroundColor: C.card },
  alphabetCopy: { flex: 1, gap: 1, alignItems: 'flex-end' },
  alphabetWord: { fontFamily: WORD_FONT, fontSize: 15, color: C.ink, writingDirection: 'ltr', textAlign: 'right' },
  alphabetWordSeen: { color: '#5F5B54' },
  alphabetMeaning: { fontFamily: FA, fontSize: 9.5, color: C.muted, writingDirection: 'rtl', textAlign: 'right' },
  alphabetState: { flexDirection: 'row-reverse', alignItems: 'center', gap: 5 },
  alphabetSentences: { fontFamily: FA, fontSize: 8.5, color: C.faint, writingDirection: 'rtl' },

  emptyBox: { padding: 16, borderRadius: 14, borderWidth: 1, borderStyle: 'dashed', borderColor: C.border, backgroundColor: C.card },
  emptyText: { fontFamily: FA, fontSize: 10.5, lineHeight: 18, color: C.muted, writingDirection: 'rtl', textAlign: 'center' },

  lessonNav: { flexDirection: 'row-reverse', gap: 8, marginTop: 4 },
  lessonNavButton: { flex: 1, flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'center', gap: 4, height: 40, borderRadius: 11, borderWidth: 1, borderColor: C.border, backgroundColor: C.card },
  lessonNavDisabled: { opacity: 0.45 },
  lessonNavText: { fontFamily: FA_BOLD, fontSize: 10, color: C.ink, writingDirection: 'rtl' },
  lessonNavTextDisabled: { color: C.faint },
  lessonFootnote: { fontFamily: FA, fontSize: 8.5, lineHeight: 16, color: C.faint, writingDirection: 'rtl', textAlign: 'right', marginTop: 2 },

  actionBar: { flexDirection: 'row-reverse', alignItems: 'center', gap: 8, paddingHorizontal: 14, paddingTop: 9, paddingBottom: 9, backgroundColor: '#FFFFFF', borderTopWidth: 1, borderTopColor: C.border },
  actionBarGhost: { width: 54, height: 42, alignItems: 'center', justifyContent: 'center', borderRadius: 12, borderWidth: 1, borderColor: C.border, backgroundColor: C.card },
  actionBarGhostText: { fontFamily: FA_BOLD, fontSize: 10.5, color: C.muted, writingDirection: 'rtl' },
  actionBarPrimary: { flex: 1, flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'center', gap: 6, height: 42, borderRadius: 12, backgroundColor: C.accent },
  actionBarPrimaryText: { fontFamily: FA_BOLD, fontSize: 11, color: '#FFFFFF', writingDirection: 'rtl' },

  /* word sheet */
  sheetBackdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(17,24,39,0.45)' },
  sheetDismiss: { flex: 1 },
  sheet: { maxHeight: '82%', gap: 10, paddingHorizontal: 16, paddingTop: 8, paddingBottom: 14, borderTopLeftRadius: 24, borderTopRightRadius: 24, backgroundColor: '#FFFFFF' },
  sheetHandle: { alignSelf: 'center', width: 42, height: 4, borderRadius: 99, backgroundColor: '#E2DCD2' },
  sheetHead: { flexDirection: 'row-reverse', alignItems: 'flex-start', gap: 10 },
  sheetWordBlock: { flex: 1, gap: 1, alignItems: 'flex-end' },
  sheetWord: { fontFamily: WORD_FONT, fontSize: 27, lineHeight: 34, color: C.ink, writingDirection: 'ltr', textAlign: 'right' },
  sheetMeaning: { fontFamily: FA_BOLD, fontSize: 13, color: C.text, writingDirection: 'rtl', textAlign: 'right' },
  sheetRoot: { fontFamily: FA, fontSize: 9.5, color: C.faint, writingDirection: 'rtl', textAlign: 'right' },
  sheetSound: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center', borderRadius: 13, borderWidth: 1, borderColor: C.accentLine, backgroundColor: C.accentSoft },
  sheetActions: { flexDirection: 'row-reverse', gap: 7 },
  sheetAction: { flex: 1, flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'center', gap: 5, height: 36, borderRadius: 10, borderWidth: 1, borderColor: C.border, backgroundColor: C.card },
  sheetActionLearned: { borderColor: C.sageLine, backgroundColor: C.sageSoft },
  sheetActionReview: { borderColor: C.amberLine, backgroundColor: C.amberSoft },
  sheetActionBookmark: { borderColor: C.accentLine, backgroundColor: C.accentSoft },
  sheetActionIcon: { flex: 0, width: 40 },
  sheetActionText: { fontFamily: FA_BOLD, fontSize: 10, color: C.muted, writingDirection: 'rtl' },
  sheetSectionHead: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', marginTop: 2 },
  sheetSectionTitle: { fontFamily: FA_BOLD, fontSize: 11.5, color: C.ink, writingDirection: 'rtl' },
  sheetSectionCount: { fontFamily: FA, fontSize: 9, color: C.faint, writingDirection: 'rtl' },
  sheetScroll: { flexShrink: 1 },
  sheetScrollContent: { gap: 7, paddingBottom: 4 },
  occurrenceCard: { gap: 3, padding: 10, borderRadius: 12, backgroundColor: C.soft },
  occurrenceTop: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between' },
  occurrenceIndex: { fontFamily: FA_BOLD, fontSize: 8.5, color: C.faint, writingDirection: 'rtl' },
  occurrenceSound: { width: 24, height: 24, alignItems: 'center', justifyContent: 'center', borderRadius: 7, backgroundColor: '#FFFFFF' },
  occurrenceText: { fontFamily: WORD_FONT, fontSize: 13, lineHeight: 21, color: '#2A2A2A', textAlign: 'right', writingDirection: 'ltr' },
  occurrenceHighlight: { backgroundColor: C.mark, color: '#1F1F1F' },
  occurrenceFa: { fontFamily: FA, fontSize: 9.5, lineHeight: 17, color: C.muted, writingDirection: 'rtl', textAlign: 'right' },
  sheetHint: { fontFamily: FA, fontSize: 8.5, lineHeight: 15, color: C.faint, writingDirection: 'rtl', textAlign: 'right' },
  sheetClose: { alignItems: 'center', justifyContent: 'center', height: 40, borderRadius: 11, borderWidth: 1, borderColor: C.border, backgroundColor: C.card },
  sheetCloseText: { fontFamily: FA_BOLD, fontSize: 10.5, color: C.muted, writingDirection: 'rtl' },

  /* review */
  reviewBackdrop: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 20, backgroundColor: 'rgba(17,24,39,0.55)' },
  reviewCard: { width: '100%', maxWidth: 390, gap: 10, padding: 17, borderRadius: 22, backgroundColor: '#FFFFFF' },
  reviewHead: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between' },
  reviewCounter: { fontFamily: FA_BOLD, fontSize: 9.5, color: C.faint },
  reviewTitle: { fontFamily: FA_BOLD, fontSize: 11, color: C.muted, writingDirection: 'rtl' },
  reviewSentenceBox: { flexDirection: 'row-reverse', alignItems: 'flex-start', gap: 8, padding: 12, borderRadius: 14, borderWidth: 1, borderColor: C.border, backgroundColor: C.soft },
  reviewSentence: { flex: 1, fontFamily: WORD_FONT, fontSize: 18, lineHeight: 28, color: C.ink, textAlign: 'right', writingDirection: 'ltr' },
  reviewSound: { width: 30, height: 30, alignItems: 'center', justifyContent: 'center', borderRadius: 9, backgroundColor: '#FFFFFF' },
  reviewFa: { fontFamily: FA, fontSize: 10, lineHeight: 18, color: C.muted, writingDirection: 'rtl', textAlign: 'right' },
  reviewWords: { gap: 6 },
  reviewWordRow: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', gap: 8, paddingVertical: 7, paddingHorizontal: 10, borderRadius: 10, backgroundColor: C.soft },
  reviewWord: { fontFamily: WORD_FONT, fontSize: 14, color: C.ink, writingDirection: 'ltr' },
  reviewMeaning: { fontFamily: FA_BOLD, fontSize: 10.5, color: C.text, writingDirection: 'rtl', flexShrink: 1, textAlign: 'left' },
  reviewHidden: { fontFamily: FA, fontSize: 10, color: C.faint, letterSpacing: 2 },
  reviewReveal: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'center', gap: 5, height: 38, borderRadius: 11, borderWidth: 1, borderStyle: 'dashed', borderColor: C.accentLine, backgroundColor: C.accentSoft },
  reviewRevealText: { fontFamily: FA_BOLD, fontSize: 10.5, color: C.accentDeep, writingDirection: 'rtl' },
  reviewActions: { flexDirection: 'row-reverse', gap: 8 },
  reviewButton: { flex: 1, flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'center', gap: 6, height: 42, borderRadius: 11, borderWidth: 1 },
  reviewButtonGood: { borderColor: C.sageLine, backgroundColor: C.sageSoft },
  reviewButtonReview: { borderColor: C.amberLine, backgroundColor: C.amberSoft },
  reviewButtonText: { fontFamily: FA_BOLD, fontSize: 10.5, writingDirection: 'rtl' },
  reviewSkip: { alignItems: 'center', paddingVertical: 4 },
  reviewSkipText: { fontFamily: FA, fontSize: 9.5, color: C.faint, writingDirection: 'rtl' },
  reviewDone: { alignItems: 'center', gap: 9, paddingVertical: 16 },
  reviewDoneTitle: { fontFamily: FA_BOLD, fontSize: 13, color: C.ink, textAlign: 'center', writingDirection: 'rtl' },
  reviewPrimary: { alignItems: 'center', justifyContent: 'center', height: 42, paddingHorizontal: 22, borderRadius: 12, backgroundColor: C.accent },
  reviewPrimaryText: { fontFamily: FA_BOLD, fontSize: 11, color: '#FFFFFF', writingDirection: 'rtl' },
});
