import { useRouter } from 'expo-router';
import { ArrowLeft, ChevronDown, ChevronRight, Search, Volume2, X } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { I18nManager, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import type { ReactNode } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import type { KeyWordsCourse, KeyWordsLesson } from '@/lib/keyWords';
import { toPersianDigits } from '@/lib/format';

const ink = '#191919';
const muted = '#595959';
const faint = '#8A857C';
const line = '#E8E3DA';
const bg = '#FAF8F4';
const soft = '#F7F5F0';
const seenWord = '#6B675C';

const normalize = (s: string): string => s.trim().toLowerCase();
type Filter = 'all' | 'new' | 'seen';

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
  /** Real completion data; render the progress strip only when present. */
  coverage?: KeyWordsCoverage | null;
  /** Speaks one word out loud (device engine or the recorded fallback, per language). */
  onSpeakWord: (word: string) => void;
  /** Speaks the example sentence out loud. */
  onSpeakExample: (sentence: string) => void;
  lessonHref: (lessonId: string) => string;
  bottomNav: ReactNode;
}

const FILTERS: ReadonlyArray<{ id: Filter; label: string }> = [
  { id: 'all', label: 'همه' },
  { id: 'new', label: 'فقط کلمهٔ جدید' },
  { id: 'seen', label: 'تکراری‌ها' },
];

/**
 * «واژه‌های شاخص» — the compact professional course map of the unique words each Pre-A1 lesson teaches.
 * Accordion per lesson: one tap opens the lesson's words; closed lessons cost nothing but a row.
 */
export function KeyWordsScreen({ course, accent, accentSoft, coverage, onSpeakWord, onSpeakExample, lessonHref, bottomNav }: KeyWordsScreenProps) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(() => {
    const target = coverage?.suggestedLessonId ?? course.lessons[0]?.id;
    return target ? new Set([target]) : new Set();
  });
  const needle = normalize(query);
  const isRTL = I18nManager.isRTL;
  const wordFamily = course.language === 'ru' ? 'Times New Roman' : undefined;
  const exampleDir = course.language === 'ru' ? styles.exLatin : styles.exRtl;

  const visible = useMemo<KeyWordsLesson[]>(() => {
    return course.lessons
      .map(lesson => ({
        ...lesson,
        words: lesson.words.filter(word => {
          if (filter === 'new' && !word.isNew) return false;
          if (filter === 'seen' && word.isNew) return false;
          if (!needle) return true;
          return normalize(word.word).includes(needle)
            || normalize(word.meaning).includes(needle)
            || normalize(word.example).includes(needle)
            || (word.exampleFa ? normalize(word.exampleFa).includes(needle) : false);
        }),
      }))
      .filter(lesson => lesson.words.length > 0);
  }, [course.lessons, needle, filter]);

  const matchCount = useMemo(() => visible.reduce((sum, lesson) => sum + lesson.words.length, 0), [visible]);
  const totalShown = visible.length;

  const toggle = (id: string) => {
    setExpanded(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <View style={styles.root}>
      {/* ── Top bar ─────────────────────────────────────────── */}
      <View style={styles.topbar}>
        <Pressable onPress={() => router.back()} hitSlop={12} accessibilityRole="button" accessibilityLabel="بازگشت" style={styles.backButton}>
          <ChevronRight size={20} color={ink} style={isRTL ? undefined : styles.flip} />
        </Pressable>
        <View style={styles.topbarText}>
          <Text style={styles.kicker}>واژگان یکتای هر درس · {course.levelLabel}</Text>
          <Text style={styles.title}>واژه‌های شاخص · {course.languageName}</Text>
        </View>
        <View style={[styles.levelChip, { borderColor: accent, backgroundColor: accentSoft }]}>
          <Text style={[styles.levelChipText, { color: accent }]}>{course.levelLabel}</Text>
        </View>
      </View>

      {/* ── Dark hero summary ───────────────────────────────── */}
      <LinearGradient colors={['#26233B', '#17171F']} start={{ x: 0.9, y: 0 }} end={{ x: 0.1, y: 1 }} style={styles.hero}>
        <Text style={styles.heroKicker}>دورهٔ {course.levelLabel} · {course.languageName}</Text>
        <Text style={styles.heroTitle}>هر درس، واژه‌های خودش</Text>
        <View style={styles.heroStats}>
          <HeroStat value={toPersianDigits(course.lessons.length)} label="درس" />
          <View style={styles.heroDivider} />
          <HeroStat value={toPersianDigits(course.totalUnique)} label="واژهٔ یکتا" />
          <View style={styles.heroDivider} />
          <HeroStat value={toPersianDigits(course.totalNew)} label="کلمهٔ جدید" highlight />
        </View>
        {coverage ? (
          <View style={styles.coverageBlock}>
            <View style={styles.coverageTrack}>
              <View style={[styles.coverageFill, { width: `${Math.min(100, Math.max(0, coverage.percent))}%` }]} />
            </View>
            <Text style={styles.coverageNote}>
              {coverage.percent > 0
                ? <>در درس‌های تکمیل‌شده با <Text style={styles.coverageStrong}>{toPersianDigits(coverage.completedNewWords)}</Text> کلمهٔ جدید ({toPersianDigits(coverage.percent)}٪) آشنا شده‌اید</>
                : 'هنوز درسی از این دوره تمام نشده — با تکمیل درس‌ها این نوار پر می‌شود'}
            </Text>
          </View>
        ) : (
          <Text style={styles.coverageNote}>«جدید» یعنی اولین بار در ترتیب همین دوره؛ واژه‌های تکراری کم‌رنگ و «دیده‌شده» می‌آیند.</Text>
        )}
      </LinearGradient>

      {/* ── Segmented filter + search ───────────────────────── */}
      <View style={styles.segment}>
        {FILTERS.map(item => {
          const active = filter === item.id;
          return (
            <Pressable key={item.id} onPress={() => setFilter(item.id)} style={[styles.seg, active && styles.segOn]} accessibilityRole="tab" accessibilityState={{ selected: active }} accessibilityLabel={`فیلتر: ${item.label}`}>
              <Text style={[styles.segText, active && styles.segTextOn]}>{item.label}</Text>
            </Pressable>
          );
        })}
      </View>
      <View style={styles.searchRow}>
        <Search size={17} color={faint} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="جستجو در واژه، معنی یا مثال…"
          placeholderTextColor={faint}
          style={styles.searchInput}
          accessibilityLabel="جستجو در واژه‌های شاخص"
          returnKeyType="search"
        />
        {query.length > 0 && (
          <Pressable onPress={() => setQuery('')} hitSlop={10} accessibilityRole="button" accessibilityLabel="پاک کردن جستجو">
            <X size={17} color={muted} />
          </Pressable>
        )}
      </View>
      {(needle || filter !== 'all') && (
        <Text style={styles.countNote}>{toPersianDigits(matchCount)} واژه در {toPersianDigits(totalShown)} درس</Text>
      )}

      {/* ── Lesson accordions ───────────────────────────────── */}
      <ScrollView contentContainerStyle={styles.list} keyboardShouldPersistTaps="handled">
        {visible.map(lesson => {
          const open = expanded.has(lesson.id);
          return (
            <View key={lesson.id} style={styles.lesson}>
              <Pressable onPress={() => toggle(lesson.id)} style={styles.lhead} accessibilityRole="button" accessibilityState={{ expanded: open }} accessibilityLabel={`درس ${lesson.index}: ${lesson.title} — ${lesson.uniqueCount} واژهٔ یکتا، ${lesson.newCount} کلمهٔ جدید`}>
                <View style={[styles.lnum, { backgroundColor: accentSoft }]}>
                  <Text style={[styles.lnumValue, { color: accent }]}>{toPersianDigits(lesson.index)}</Text>
                  <Text style={[styles.lnumLabel, { color: accent }]}>درس</Text>
                </View>
                <View style={styles.lmeta}>
                  <Text style={styles.ltitle} numberOfLines={1}>{lesson.title}</Text>
                  <Text style={styles.lsub} numberOfLines={1}>{toPersianDigits(lesson.uniqueCount)} واژهٔ یکتا{lesson.repeatCount > 0 ? ` · ${toPersianDigits(lesson.repeatCount)} تکراری` : ''}</Text>
                </View>
                <View style={styles.lbadge}>
                  <Text style={[styles.lbadgeValue, { color: accent }]}>{toPersianDigits(lesson.newCount)}</Text>
                  <Text style={styles.lbadgeLabel}>جدید</Text>
                </View>
                <ChevronDown size={19} color={faint} style={[styles.chev, open && styles.chevOpen]} />
              </Pressable>

              {open && (
                <View style={styles.words}>
                  {lesson.words.map((word, i) => (
                    <View key={`${word.word}-${i}`} style={styles.wordRow}>
                      <Pressable onPress={() => onSpeakWord(word.word)} style={[styles.sound, { backgroundColor: accentSoft, borderColor: accent }]} hitSlop={8} accessibilityRole="button" accessibilityLabel={`شنیدن واژهٔ ${word.word}`}>
                        <Volume2 size={16} color={accent} />
                      </Pressable>
                      <View style={styles.wbody}>
                        <View style={styles.wline}>
                          <Text style={[styles.w, wordFamily ? { fontFamily: wordFamily } : null, !word.isNew && styles.wSeen]} numberOfLines={1}>{word.word}</Text>
                          <Text style={styles.m} numberOfLines={1}>{word.meaning}</Text>
                        </View>
                        {word.example ? (
                          <Pressable onPress={() => onSpeakExample(word.example)} accessibilityRole="button" accessibilityLabel={`شنیدن مثال: ${word.example}`}>
                            <Text style={[styles.ex, exampleDir, wordFamily ? { fontFamily: wordFamily } : null, !word.isNew && styles.exSeen]} numberOfLines={1}>{word.example}</Text>
                          </Pressable>
                        ) : null}
                      </View>
                      <View style={[styles.state, word.isNew ? { backgroundColor: accentSoft, borderColor: accent } : styles.seenChip]}>
                        <Text style={[styles.stateText, word.isNew ? { color: accent } : styles.seenChipText]}>{word.isNew ? 'جدید' : 'دیده‌شده'}</Text>
                      </View>
                    </View>
                  ))}
                  <View style={styles.lopen}>
                    <Text style={styles.lopenNote}>{lesson.repeatCount > 0 ? `${toPersianDigits(lesson.repeatCount)} واژه از درس‌های قبلی` : 'همهٔ واژه‌ها تازه‌اند'}</Text>
                    <Pressable onPress={() => router.push(lessonHref(lesson.id) as never)} style={styles.lopenLink} accessibilityRole="link" accessibilityLabel={`رفتن به درس ${lesson.index}: ${lesson.title}`} hitSlop={8}>
                      <Text style={[styles.lopenLinkText, { color: accent }]}>رفتن به این درس</Text>
                      <ArrowLeft size={14} color={accent} />
                    </Pressable>
                  </View>
                </View>
              )}
            </View>
          );
        })}
        {visible.length === 0 && <Text style={styles.noResult}>نتیجه‌ای برای «{query.trim()}» پیدا نشد.</Text>}
        <Text style={styles.footnote}>کل فهرست از خودِ درس‌ها استخراج می‌شود؛ هیچ واژه‌ای دستی انتخاب نشده است. پوشش فعلی: Pre‑A1 روسی و Pre‑A1 عربی عراقی.</Text>
      </ScrollView>
      {bottomNav}
    </View>
  );
}

function HeroStat({ value, label, highlight }: { value: string; label: string; highlight?: boolean }) {
  return (
    <View style={styles.heroStat}>
      <Text style={[styles.heroStatValue, highlight && styles.heroStatValueHighlight]}>{value}</Text>
      <Text style={styles.heroStatLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: bg },

  topbar: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12, paddingTop: 12, paddingBottom: 10, backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: line },
  backButton: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: soft, borderWidth: 1, borderColor: line },
  topbarText: { flex: 1, minWidth: 0 },
  kicker: { fontSize: 9.5, color: faint, fontWeight: '800', letterSpacing: 0.3 },
  title: { fontSize: 15.5, fontWeight: '800', color: ink, marginTop: 1 },
  levelChip: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 4 },
  levelChipText: { fontSize: 11, fontWeight: '800' },
  flip: { transform: [{ scaleX: -1 }] },

  hero: { paddingHorizontal: 14, paddingTop: 12, paddingBottom: 12 },
  heroKicker: { fontSize: 9, color: '#A5A0C8', fontWeight: '800', letterSpacing: 0.6 },
  heroTitle: { fontSize: 15.5, fontWeight: '800', color: '#F5F3FF', marginTop: 2 },
  heroStats: { flexDirection: 'row', alignItems: 'center', marginTop: 10, backgroundColor: 'rgba(255,255,255,0.06)', borderColor: 'rgba(255,255,255,0.10)', borderWidth: 1, borderRadius: 14, overflow: 'hidden' },
  heroStat: { flex: 1, alignItems: 'center', paddingVertical: 9 },
  heroStatValue: { fontSize: 20, fontWeight: '800', color: '#F5F3FF', lineHeight: 24 },
  heroStatValueHighlight: { color: '#A5B4FC' },
  heroStatLabel: { fontSize: 9, color: '#BDB8DE', marginTop: 1 },
  heroDivider: { width: 1, height: 30, backgroundColor: 'rgba(255,255,255,0.10)' },
  coverageBlock: { marginTop: 10, gap: 5 },
  coverageTrack: { height: 5, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.14)', overflow: 'hidden' },
  coverageFill: { height: '100%', borderRadius: 3, backgroundColor: '#8B85FF' },
  coverageNote: { fontSize: 9, color: '#8F8AB8', lineHeight: 13 },
  coverageStrong: { color: '#C7C5F5', fontWeight: '800' },

  segment: { flexDirection: 'row', gap: 6, paddingHorizontal: 12, paddingTop: 10 },
  seg: { flex: 1, alignItems: 'center', borderRadius: 10, borderWidth: 1, borderColor: line, backgroundColor: soft, paddingVertical: 8 },
  segOn: { backgroundColor: ink, borderColor: ink },
  segText: { fontSize: 11, fontWeight: '800', color: muted },
  segTextOn: { color: bg },

  searchRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginHorizontal: 12, marginTop: 8, paddingHorizontal: 12, height: 42, backgroundColor: '#FFFFFF', borderRadius: 12, borderWidth: 1, borderColor: line },
  searchInput: { flex: 1, fontSize: 12.5, color: ink, textAlign: 'right', paddingVertical: 0 },
  countNote: { fontSize: 9.5, color: faint, paddingHorizontal: 17, paddingTop: 5 },

  list: { padding: 10, gap: 9, paddingBottom: 32 },
  lesson: { backgroundColor: '#FFFFFF', borderRadius: 15, borderWidth: 1, borderColor: line, overflow: 'hidden' },
  lhead: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10 },
  lnum: { width: 38, height: 38, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  lnumValue: { fontSize: 15, fontWeight: '800', lineHeight: 17 },
  lnumLabel: { fontSize: 7.5, fontWeight: '800' },
  lmeta: { flex: 1, minWidth: 0 },
  ltitle: { fontSize: 12, fontWeight: '800', color: ink },
  lsub: { fontSize: 9, color: faint, marginTop: 2 },
  lbadge: { alignItems: 'center', minWidth: 34 },
  lbadgeValue: { fontSize: 16, fontWeight: '800', lineHeight: 19 },
  lbadgeLabel: { fontSize: 8, color: faint, fontWeight: '800' },
  chev: {},
  chevOpen: { transform: [{ rotate: '180deg' }] },

  words: { borderTopWidth: 1, borderTopColor: line, backgroundColor: '#FCFCFA' },
  wordRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8, paddingHorizontal: 11, borderBottomWidth: 1, borderBottomColor: '#EFEDE6' },
  sound: { width: 34, height: 34, borderRadius: 17, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  wbody: { flex: 1, minWidth: 0, gap: 1 },
  wline: { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  w: { fontSize: 15.5, fontWeight: '800', color: ink, writingDirection: 'auto' },
  wSeen: { color: seenWord },
  m: { fontSize: 10.5, color: muted, flexShrink: 1 },
  ex: { fontSize: 9.5, color: faint },
  exLatin: { writingDirection: 'ltr', textAlign: 'left' },
  exRtl: { writingDirection: 'rtl', textAlign: 'right' },
  exSeen: { color: '#B4B0A4' },
  state: { borderWidth: 1, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 3 },
  stateText: { fontSize: 8, fontWeight: '800' },
  seenChip: { backgroundColor: soft, borderColor: line },
  seenChipText: { color: faint },

  lopen: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, paddingVertical: 8, backgroundColor: '#FFFFFF', borderTopWidth: 1, borderTopColor: line },
  lopenNote: { fontSize: 9.5, color: muted },
  lopenLink: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  lopenLinkText: { fontSize: 10.5, fontWeight: '800' },

  noResult: { textAlign: 'center', color: muted, paddingVertical: 26, fontSize: 12.5 },
  footnote: { textAlign: 'center', color: faint, fontSize: 9, paddingHorizontal: 22, paddingTop: 4, lineHeight: 14 },
});
