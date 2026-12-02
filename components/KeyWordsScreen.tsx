import { useRouter } from 'expo-router';
import { ChevronLeft, ChevronRight, CornerUpLeft, Search, Volume2, X } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { I18nManager, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import type { ReactNode } from 'react';
import type { KeyWordsCourse, KeyWordsLesson, KeyWord } from '@/lib/keyWords';
import { toPersianDigits } from '@/lib/format';

// ── Editorial palette: print-first, warm paper, deep ink, burnt-orange accent ──
const paper = '#F7F1E6';
const paperRaised = '#FFFDF6';
const ink = '#173A2C';
const inkSoft = '#3C544A';
const seenInk = '#8F887A';
const accent = '#C2410C';
const faint = '#7A7364';
const hairline = '#D8D0C0';
const serif = 'Times New Roman';

const normalize = (s: string): string => s.trim().toLowerCase();

export interface KeyWordsCoverage {
  /** Percent of course-unique new words introduced by the lessons the learner has completed (0–100). */
  percent: number;
  completedNewWords: number;
  /** First not-yet-completed Pre-A1 lesson in course order (null when everything is done). */
  suggestedLessonId: string | null;
}

interface KeyWordsScreenProps {
  course: KeyWordsCourse;
  accent: string;
  accentSoft: string;
  /** Real completion data; renders the colophon line only when present. */
  coverage?: KeyWordsCoverage | null;
  /** Speaks one word out loud (device engine or the recorded fallback, per language). */
  onSpeakWord: (word: string) => void;
  lessonHref: (lessonId: string) => string;
  bottomNav: ReactNode;
}

/**
 * «واژه‌های شاخص» — a newspaper, not a list.
 * The cover page is the issue index (فهرست); each lesson is one «شماره» with a print-style masthead and
 * two columns of words. Tapping a word speaks it; seen words carry a ٭ and stay quiet — nothing hand-picked.
 */
export function KeyWordsScreen({ course, coverage, onSpeakWord, lessonHref, bottomNav }: KeyWordsScreenProps) {
  const router = useRouter();
  const isRTL = I18nManager.isRTL;
  const [issue, setIssue] = useState<number | 'cover'>('cover');
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const needle = normalize(query);
  const wordFamily = course.language === 'ru' ? serif : undefined;

  const searchHits = useMemo(() => {
    if (!needle) return [];
    const hits: Array<{ word: KeyWord; lessonIndex: number; lessonTitle: string }> = [];
    for (const lesson of course.lessons) {
      for (const word of lesson.words) {
        if (normalize(word.word).includes(needle) || normalize(word.meaning).includes(needle)) {
          hits.push({ word, lessonIndex: lesson.index, lessonTitle: lesson.title });
        }
      }
    }
    return hits.slice(0, 60);
  }, [course.lessons, needle]);

  const currentLesson: KeyWordsLesson | null = typeof issue === 'number' ? course.lessons[issue - 1] ?? null : null;
  const suggested = coverage?.suggestedLessonId ? course.lessons.find(l => l.id === coverage.suggestedLessonId) : null;

  const backToCover = () => { setIssue('cover'); setSearchOpen(false); };
  const openIssue = (index: number) => {
    setIssue(Math.min(Math.max(1, index), course.lessons.length));
    setSearchOpen(false);
  };

  return (
    <View style={styles.root}>
      {/* ── thin utility strip ── */}
      <View style={styles.utilityStrip}>
        <Pressable onPress={() => (issue === 'cover' ? router.back() : backToCover())} hitSlop={12} accessibilityRole="button" accessibilityLabel="بازگشت" style={styles.utilityBack}>
          <ChevronRight size={19} color={ink} style={isRTL ? undefined : styles.flip} />
        </Pressable>
        <Text style={styles.utilityText} numberOfLines={1}>
          {issue === 'cover' ? 'روی جلد — فهرست کل روزنامه' : `شمارهٔ ${toPersianDigits(issue)} از ${toPersianDigits(course.lessons.length)}`}
        </Text>
        <Pressable
          onPress={() => { setSearchOpen(v => !v); if (issue !== 'cover') setIssue('cover'); }}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel="جستجو در همهٔ شماره‌ها"
          accessibilityState={{ expanded: searchOpen }}
        >
          {searchOpen ? <X size={19} color={ink} /> : <Search size={18} color={ink} />}
        </Pressable>
      </View>

      {/* ── search drawer (cover only) ── */}
      {searchOpen && (
        <View style={styles.searchDrawer}>
          <View style={styles.searchBox}>
            <Search size={15} color={faint} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="جستجو در واژه یا معنی — همهٔ شماره‌ها…"
              placeholderTextColor={faint}
              style={styles.searchInput}
              autoFocus
              returnKeyType="search"
              accessibilityLabel="جستجو در همهٔ شماره‌های روزنامه"
            />
          </View>
          {needle ? (
            <ScrollView style={styles.hitsScroll} keyboardShouldPersistTaps="handled">
              <Text style={styles.hitsCount}>{toPersianDigits(searchHits.length)} نتیجه</Text>
              {searchHits.map((hit, i) => (
                <Pressable key={`${hit.word.word}-${i}`} onPress={() => openIssue(hit.lessonIndex)} style={styles.hitRow} accessibilityRole="button" accessibilityLabel={`${hit.word.word} — شمارهٔ ${hit.lessonIndex}`}>
                  <Text style={[styles.hitWord, wordFamily ? { fontFamily: wordFamily } : null]} numberOfLines={1}>{hit.word.word}</Text>
                  <Text style={styles.hitMeaning} numberOfLines={1}>{hit.word.meaning}</Text>
                  <Text style={styles.hitSource}>ش.{toPersianDigits(hit.lessonIndex)}</Text>
                </Pressable>
              ))}
              {searchHits.length === 0 && <Text style={styles.noHits}>چیزی با «{query.trim()}» پیدا نشد.</Text>}
            </ScrollView>
          ) : null}
        </View>
      )}

      <ScrollView key={String(issue)} style={styles.scroll} contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        {issue === 'cover' ? (
          <CoverPage course={course} coverage={coverage} suggested={suggested} onOpenIssue={openIssue} wordFamily={wordFamily} />
        ) : currentLesson ? (
          <IssuePage
            course={course}
            lesson={currentLesson}
            onSpeakWord={onSpeakWord}
            onPrev={() => openIssue(Number(issue) - 1)}
            onNext={() => openIssue(Number(issue) + 1)}
            onOpenLesson={() => router.push(lessonHref(currentLesson.id) as never)}
            wordFamily={wordFamily}
          />
        ) : null}
      </ScrollView>
      {bottomNav}
    </View>
  );
}

/* ══════════════════════════ Cover — the index ══════════════════════════ */

function CoverPage({ course, coverage, suggested, onOpenIssue, wordFamily }: {
  course: KeyWordsCourse;
  coverage?: KeyWordsCoverage | null;
  suggested?: KeyWordsLesson | null;
  onOpenIssue: (index: number) => void;
  wordFamily?: string;
}) {
  return (
    <View style={styles.page}>
      <View style={styles.doubleRuleTop} />
      <Text style={styles.mastheadKicker}>روزنامهٔ واژگان · PRE‑A1 EDITION</Text>
      <Text style={styles.mastheadTitle}>واژه‌های شاخص</Text>
      <Text style={styles.mastheadEdition}>ویرایش {course.languageName} · شمارهٔ Pre‑A1 · هر درس یک «شماره» از همین روزنامه است</Text>
      <View style={styles.rule} />

      {/* colophon strip */}
      <View style={styles.colophon}>
        <ColophonStat value={toPersianDigits(course.lessons.length)} label="شماره" />
        <View style={styles.colophonDivider} />
        <ColophonStat value={toPersianDigits(course.totalUnique)} label="واژهٔ یکتا" />
        <View style={styles.colophonDivider} />
        <ColophonStat value={toPersianDigits(course.totalNew)} label="کلمهٔ جدید" accent />
      </View>

      {suggested && suggested.index > 1 ? (
        <Pressable onPress={() => onOpenIssue(suggested.index)} style={styles.resumeStrip} accessibilityRole="button" accessibilityLabel={`ادامه از شمارهٔ ${suggested.index}`}>
          <Text style={styles.resumeKicker}>ادامهٔ شما</Text>
          <Text style={styles.resumeText}>شمارهٔ {toPersianDigits(suggested.index)} — {suggested.title}</Text>
          <ChevronLeft size={18} color={accent} />
        </Pressable>
      ) : null}

      {/* index of issues */}
      <View style={styles.tocHeadRow}>
        <Text style={styles.sectionKicker}>فهرست</Text>
        <Text style={styles.sectionNote}>{coverage ? `شما ${toPersianDigits(coverage.completedNewWords)} کلمهٔ جدید را در درس‌های تکمیل‌شده دیده‌اید` : 'از درس ۱ شروع کنید و شماره‌به‌شماره پیش بروید'}</Text>
      </View>
      <View style={styles.toc}>
        {course.lessons.map(lesson => (
          <Pressable key={lesson.id} onPress={() => onOpenIssue(lesson.index)} style={styles.tocRow} accessibilityRole="button" accessibilityLabel={`شمارهٔ ${lesson.index}: ${lesson.title} — ${lesson.newCount} کلمهٔ جدید`}>
            <Text style={[styles.tocNumeral, wordFamily ? { fontFamily: serif } : null]}>{toPersianDigits(lesson.index).padStart(2, '۰')}</Text>
            <View style={styles.tocBody}>
              <View style={styles.tocTitleLine}>
                <Text style={styles.tocTitle} numberOfLines={1}>{lesson.title}</Text>
                <View style={styles.tocLeader} />
                <Text style={styles.tocCount}>{toPersianDigits(lesson.newCount)}</Text>
              </View>
              <Text style={styles.tocSub}>{toPersianDigits(lesson.uniqueCount)} واژهٔ یکتا{lesson.repeatCount > 0 ? ` · ${toPersianDigits(lesson.repeatCount)} تکراری` : ''}</Text>
            </View>
          </Pressable>
        ))}
      </View>

      <View style={styles.doubleRuleBottom} />
      <Text style={styles.colophonFoot}>این روزنامه از خودِ درس‌ها چاپ می‌شود — هیچ واژه‌ای دستی انتخاب یا حذف نشده است. ٭ یعنی کلمه‌ای که در شماره‌های قبلی آمده.</Text>
    </View>
  );
}

function ColophonStat({ value, label, accent: highlight }: { value: string; label: string; accent?: boolean }) {
  return (
    <View style={styles.colophonStat}>
      <Text style={[styles.colophonValue, highlight && styles.colophonValueAccent]}>{value}</Text>
      <Text style={styles.colophonLabel}>{label}</Text>
    </View>
  );
}

/* ══════════════════════════ Issue — one lesson as a page ══════════════════════════ */

function IssuePage({ course, lesson, onSpeakWord, onPrev, onNext, onOpenLesson, wordFamily }: {
  course: KeyWordsCourse;
  lesson: KeyWordsLesson;
  onSpeakWord: (word: string) => void;
  onPrev: () => void;
  onNext: () => void;
  onOpenLesson: () => void;
  wordFamily?: string;
}) {
  const half = Math.ceil(lesson.words.length / 2);
  const columnA = lesson.words.slice(0, half);
  const columnB = lesson.words.slice(half);
  const isFirst = lesson.index === 1;
  const isLast = lesson.index === course.lessons.length;

  return (
    <View style={styles.page}>
      <View style={styles.doubleRuleTop} />
      <View style={styles.issueHead}>
        <Text style={styles.issueKicker} numberOfLines={1}>شمارهٔ {toPersianDigits(lesson.index)} · {lesson.kicker ?? course.levelLabel}</Text>
        <View style={styles.issueHeadRow}>
          <Text style={[styles.issueNumeral, wordFamily ? { fontFamily: serif } : null]}>{toPersianDigits(lesson.index).padStart(2, '۰')}</Text>
          <View style={styles.issueHeadMeta}>
            <Text style={styles.issueTitle} numberOfLines={2}>{lesson.title}</Text>
            <Text style={styles.issueDateline}>{toPersianDigits(lesson.uniqueCount)} واژهٔ یکتا · {toPersianDigits(lesson.newCount)} کلمهٔ جدید{lesson.repeatCount > 0 ? ` · ${toPersianDigits(lesson.repeatCount)} تکراری` : ''}</Text>
          </View>
        </View>
      </View>
      <View style={styles.ruleThick} />
      <Text style={styles.sectionKicker}><Text style={styles.orangeSquare}>■ </Text>دایرهٔ واژگان</Text>

      <View style={styles.columns}>
        <View style={styles.column}>
          {columnA.map((word, i) => (
            <WordRow key={`${word.word}-${i}`} word={word} index={i + 1} onSpeak={onSpeakWord} wordFamily={wordFamily} />
          ))}
        </View>
        <View style={styles.columnRule} />
        <View style={styles.column}>
          {columnB.map((word, i) => (
            <WordRow key={`${word.word}-${i}`} word={word} index={half + i + 1} onSpeak={onSpeakWord} wordFamily={wordFamily} />
          ))}
        </View>
      </View>

      <Text style={styles.legend}>٭ کلمه‌ای که در شماره‌های قبلی آمده — لمس هر واژه، آن را می‌خواند.</Text>

      {/* issue footer: prev · page · next */}
      <View style={styles.issueFooter}>
        <Pressable onPress={onPrev} disabled={isFirst} accessibilityRole="button" accessibilityLabel="شمارهٔ قبل" style={[styles.issueNav, isFirst && styles.issueNavDisabled]} hitSlop={8}>
          <ChevronRight size={17} color={isFirst ? hairline : ink} />
          <Text style={[styles.issueNavText, isFirst && styles.issueNavTextDisabled]}>قبلی</Text>
        </Pressable>
        <Text style={styles.issuePageNo}>صفحهٔ {toPersianDigits(lesson.index)} از {toPersianDigits(course.lessons.length)}</Text>
        <Pressable onPress={onNext} disabled={isLast} accessibilityRole="button" accessibilityLabel="شمارهٔ بعد" style={[styles.issueNav, isLast && styles.issueNavDisabled]} hitSlop={8}>
          <Text style={[styles.issueNavText, isLast && styles.issueNavTextDisabled]}>بعدی</Text>
          <ChevronLeft size={17} color={isLast ? hairline : ink} />
        </Pressable>
      </View>
      <Pressable onPress={onOpenLesson} style={styles.lessonStrip} accessibilityRole="link" accessibilityLabel={`رفتن به درس ${lesson.index}: ${lesson.title}`}>
        <Text style={styles.lessonStripText}>این شماره از درس {toPersianDigits(lesson.index)} چاپ شده — رفتن به کلاس درس</Text>
        <CornerUpLeft size={15} color={accent} />
      </Pressable>
      <View style={styles.doubleRuleBottom} />
    </View>
  );
}

function WordRow({ word, index, onSpeak, wordFamily }: { word: KeyWord; index: number; onSpeak: (w: string) => void; wordFamily?: string }) {
  return (
    <Pressable onPress={() => onSpeak(word.word)} style={styles.wordRow} accessibilityRole="button" accessibilityLabel={`شنیدن واژهٔ ${word.word}`}>
      <View style={styles.wordTop}>
        <Text style={[styles.wordIndex, wordFamily ? { fontFamily: serif } : null]}>{toPersianDigits(index)}.</Text>
        <Text style={[styles.word, wordFamily ? { fontFamily: wordFamily } : null, !word.isNew && styles.wordSeen]} numberOfLines={1}>
          {word.word}
          {word.isNew ? '' : ' ٭'}
        </Text>
        <Volume2 size={11} color={word.isNew ? inkSoft : seenInk} style={styles.wordSoundIcon} />
      </View>
      <Text style={[styles.wordMeaning, !word.isNew && styles.wordMeaningSeen]} numberOfLines={2}>{word.meaning}</Text>
    </Pressable>
  );
}

/* ══════════════════════════ styles ══════════════════════════ */

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: paper },
  flip: { transform: [{ scaleX: -1 }] },
  scroll: { flex: 1 },
  scrollContent: { paddingBottom: 30 },

  utilityStrip: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, height: 46, backgroundColor: paperRaised, borderBottomWidth: 1, borderBottomColor: hairline },
  utilityBack: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center' },
  utilityText: { flex: 1, textAlign: 'center', fontSize: 10.5, color: inkSoft, fontWeight: '700' },

  searchDrawer: { backgroundColor: paperRaised, borderBottomWidth: 2, borderBottomColor: ink, maxHeight: 320 },
  searchBox: { flexDirection: 'row', alignItems: 'center', gap: 8, margin: 10, paddingHorizontal: 10, height: 40, borderWidth: 1, borderColor: hairline, borderRadius: 10, backgroundColor: paper },
  searchInput: { flex: 1, fontSize: 12.5, color: ink, textAlign: 'right', paddingVertical: 0 },
  hitsScroll: { paddingHorizontal: 12, paddingBottom: 10 },
  hitsCount: { fontSize: 9, color: faint, fontWeight: '800', marginBottom: 4 },
  hitRow: { flexDirection: 'row', alignItems: 'baseline', gap: 8, paddingVertical: 6, borderTopWidth: 1, borderTopColor: hairline },
  hitWord: { fontSize: 13, fontWeight: '800', color: ink },
  hitMeaning: { flex: 1, fontSize: 10, color: inkSoft },
  hitSource: { fontSize: 9, fontWeight: '800', color: accent },
  noHits: { fontSize: 11, color: faint, paddingVertical: 12, textAlign: 'center' },

  page: { paddingHorizontal: 16, paddingTop: 10 },
  doubleRuleTop: { borderTopWidth: 4, borderTopColor: ink, paddingTop: 2, borderBottomWidth: 1, borderBottomColor: ink },
  doubleRuleBottom: { borderTopWidth: 1, borderTopColor: ink, marginTop: 12, paddingTop: 3, borderBottomWidth: 4, borderBottomColor: ink },
  rule: { height: 1, backgroundColor: ink, marginTop: 6 },
  ruleThick: { height: 2, backgroundColor: ink, marginTop: 6 },

  mastheadKicker: { textAlign: 'center', fontSize: 9.5, letterSpacing: 2.2, color: accent, fontWeight: '800', marginTop: 12 },
  mastheadTitle: { textAlign: 'center', fontSize: 38, fontWeight: '900', color: ink, marginTop: 4, lineHeight: 48 },
  mastheadEdition: { textAlign: 'center', fontSize: 10, color: inkSoft, marginTop: 4, marginBottom: 8 },
  colophon: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 16, paddingVertical: 10 },
  colophonStat: { alignItems: 'center', minWidth: 74 },
  colophonValue: { fontSize: 24, fontWeight: '900', color: ink },
  colophonValueAccent: { color: accent },
  colophonLabel: { fontSize: 9, color: faint, fontWeight: '800', marginTop: 1 },
  colophonDivider: { width: 1, height: 30, backgroundColor: hairline },

  resumeStrip: { flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1, borderColor: accent, borderRadius: 12, backgroundColor: '#FCEBDD', paddingHorizontal: 12, paddingVertical: 9, marginTop: 2, marginBottom: 6 },
  resumeKicker: { fontSize: 9, fontWeight: '900', color: accent },
  resumeText: { flex: 1, fontSize: 11, color: ink, fontWeight: '700' },

  tocHeadRow: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 10, marginTop: 10, marginBottom: 2 },
  sectionKicker: { fontSize: 11, fontWeight: '900', color: ink, letterSpacing: 1.2 },
  sectionNote: { fontSize: 9, color: faint, flexShrink: 1, textAlign: 'left' },
  orangeSquare: { color: accent },
  toc: { borderTopWidth: 2, borderTopColor: ink },
  tocRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 9, borderBottomWidth: 1, borderBottomColor: hairline },
  tocNumeral: { width: 40, fontSize: 21, fontWeight: '900', color: ink, textAlign: 'center' },
  tocBody: { flex: 1, minWidth: 0 },
  tocTitleLine: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  tocTitle: { fontSize: 12.5, fontWeight: '800', color: ink, flexShrink: 1 },
  tocLeader: { flex: 1, borderBottomWidth: 1.5, borderBottomColor: hairline, borderStyle: 'dotted', marginBottom: 3 },
  tocCount: { fontSize: 12.5, fontWeight: '900', color: accent },
  tocSub: { fontSize: 8.5, color: faint, marginTop: 2 },
  colophonFoot: { textAlign: 'center', fontSize: 8.5, color: faint, lineHeight: 14, paddingVertical: 10 },

  issueHead: { paddingTop: 10 },
  issueKicker: { fontSize: 9.5, letterSpacing: 2, color: accent, fontWeight: '900', textAlign: 'center' },
  issueHeadRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 6 },
  issueNumeral: { fontSize: 64, fontWeight: '900', color: ink, lineHeight: 70, opacity: 0.92 },
  issueHeadMeta: { flex: 1, minWidth: 0 },
  issueTitle: { fontSize: 17, fontWeight: '800', color: ink, lineHeight: 24 },
  issueDateline: { fontSize: 9.5, color: inkSoft, marginTop: 3 },

  columns: { flexDirection: 'row', marginTop: 8 },
  column: { flex: 1, minWidth: 0 },
  columnRule: { width: 1, backgroundColor: hairline, marginHorizontal: 10 },
  wordRow: { paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: '#E7DFCE', borderStyle: 'dashed' },
  wordTop: { flexDirection: 'row', alignItems: 'baseline', gap: 5 },
  wordIndex: { fontSize: 9.5, color: faint, fontWeight: '700' },
  word: { fontSize: 13.5, fontWeight: '800', color: ink, flexShrink: 1 },
  wordSeen: { color: seenInk, fontWeight: '700' },
  wordSoundIcon: { marginLeft: 2 },
  wordMeaning: { fontSize: 9.5, color: inkSoft, marginTop: 1, paddingRight: 16, lineHeight: 13 },
  wordMeaningSeen: { color: seenInk },
  legend: { fontSize: 8.5, color: faint, marginTop: 8, textAlign: 'center' },

  issueFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderTopWidth: 2, borderTopColor: ink, marginTop: 12, paddingTop: 10 },
  issueNav: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingVertical: 6, paddingHorizontal: 8 },
  issueNavDisabled: { opacity: 0.5 },
  issueNavText: { fontSize: 12, fontWeight: '800', color: ink },
  issueNavTextDisabled: { color: faint },
  issuePageNo: { fontSize: 10, color: faint, fontWeight: '800', letterSpacing: 0.5 },
  lessonStrip: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, borderWidth: 1, borderColor: accent, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, marginTop: 10, backgroundColor: '#FCEBDD' },
  lessonStripText: { flex: 1, fontSize: 10.5, color: ink, fontWeight: '700', lineHeight: 16 },
});
