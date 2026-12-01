import { useRouter } from 'expo-router';
import { BookOpen, ChevronRight, Search, X } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { I18nManager, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import type { ReactNode } from 'react';
import { KeyWordCard } from '@/components/KeyWordCard';
import type { KeyWordsCourse, KeyWordsLesson } from '@/lib/keyWords';

const ink = '#191919';
const muted = '#595959';
const faint = '#8A857C';
const line = '#E8E3DA';
const bg = '#FAF8F4';
const soft = '#F7F5F0';

const normalize = (s: string): string => s.trim().toLowerCase();

interface KeyWordsScreenProps {
  course: KeyWordsCourse;
  accent: string;
  accentSoft: string;
  /** Speaks one word out loud (device engine or the recorded fallback, per language). */
  onSpeakWord: (word: string) => void;
  /** Speaks the example sentence out loud. */
  onSpeakExample: (sentence: string) => void;
  lessonHref: (lessonId: string) => string;
  bottomNav: ReactNode;
}

/**
 * «واژه‌های شاخص» — the unique-word structure, one section per Pre-A1 lesson:
 * how many words that lesson teaches, how many of them are new in course order, and the cards themselves.
 */
export function KeyWordsScreen({ course, accent, accentSoft, onSpeakWord, onSpeakExample, lessonHref, bottomNav }: KeyWordsScreenProps) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const needle = normalize(query);

  const visible = useMemo<KeyWordsLesson[]>(() => {
    if (!needle) return course.lessons;
    return course.lessons
      .map(lesson => ({
        ...lesson,
        words: lesson.words.filter(word => normalize(word.word).includes(needle) || normalize(word.meaning).includes(needle) || (word.exampleFa && normalize(word.exampleFa).includes(needle)) || normalize(word.example).includes(needle)),
      }))
      .filter(lesson => lesson.words.length > 0);
  }, [course.lessons, needle]);

  const matchCount = useMemo(() => visible.reduce((sum, lesson) => sum + lesson.words.length, 0), [visible]);
  const isRTL = I18nManager.isRTL;

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={12} accessibilityRole="button" accessibilityLabel="بازگشت" style={styles.backButton}>
          <ChevronRight size={24} color={ink} style={isRTL ? undefined : styles.flip} />
        </Pressable>
        <View style={styles.headerText}>
          <Text style={styles.kicker}>واژه‌های یکتای هر درس</Text>
          <Text style={styles.title}>واژه‌های شاخص · {course.languageName}</Text>
        </View>
        <View style={[styles.levelChip, { backgroundColor: accentSoft, borderColor: accent }]}>
          <Text style={[styles.levelChipText, { color: accent }]}>{course.levelLabel}</Text>
        </View>
      </View>

      <View style={styles.summary}>
        <View style={styles.summaryStats}>
          <SummaryStat value={course.lessons.length} label="درس" />
          <View style={styles.summaryDivider} />
          <SummaryStat value={course.totalUnique} label="واژهٔ یکتا" accent={accent} />
          <View style={styles.summaryDivider} />
          <SummaryStat value={course.totalNew} label="کلمهٔ جدید" accent={accent} emphasize />
        </View>
        <Text style={styles.summaryNote}>«جدید» یعنی اولین بار در ترتیب همین دوره؛ واژه‌های تکراری در هر درس کم‌رنگ و با برچسب «قبلاً دیده شد» می‌آیند. هیچ واژه‌ای دستی انتخاب نشده است.</Text>
      </View>

      <View style={styles.searchRow}>
        <Search size={18} color={faint} />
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
            <X size={18} color={muted} />
          </Pressable>
        )}
      </View>
      {needle ? <Text style={styles.matchNote}>{matchCount} واژه در {visible.length} درس با «{query.trim()}»</Text> : null}

      <ScrollView contentContainerStyle={styles.list} keyboardShouldPersistTaps="handled">
        {visible.map(lesson => (
          <View key={lesson.id} style={styles.lessonPanel}>
            <View style={styles.lessonHead}>
              <View style={styles.lessonHeadText}>
                <Text style={styles.lessonKicker}>درس {lesson.index}</Text>
                <Text style={styles.lessonTitle}>{lesson.title}</Text>
                {lesson.situation ? <Text style={styles.lessonSituation} numberOfLines={2}>{lesson.situation}</Text> : null}
              </View>
              <View style={[styles.newBadge, { backgroundColor: accentSoft, borderColor: accent }]}>
                <Text style={[styles.newBadgeValue, { color: accent }]}>{lesson.newCount}</Text>
                <Text style={[styles.newBadgeLabel, { color: accent }]}>کلمهٔ جدید</Text>
              </View>
            </View>

            <View style={styles.panelMeta}>
              <Text style={styles.panelMetaText}>{lesson.uniqueCount} واژهٔ یکتا</Text>
              {lesson.repeatCount > 0 ? <Text style={styles.panelMetaMuted}>· {lesson.repeatCount} واژه از درس‌های قبلی</Text> : null}
              <View style={styles.panelMetaSpacer} />
              <Pressable onPress={() => router.push(lessonHref(lesson.id) as never)} style={styles.openLesson} accessibilityRole="link" accessibilityLabel={`رفتن به درس ${lesson.index}: ${lesson.title}`} hitSlop={8}>
                <Text style={[styles.openLessonText, { color: accent }]}>رفتن به این درس</Text>
                <BookOpen size={15} color={accent} />
              </Pressable>
            </View>

            <View style={styles.wordList}>
              {lesson.words.map((word, i) => (
                <KeyWordCard
                  key={`${word.word}-${i}`}
                  index={i + 1}
                  word={word}
                  accent={accent}
                  accentSoft={accentSoft}
                  onSpeakWord={onSpeakWord}
                  onSpeakExample={onSpeakExample}
                  accessibilityPrefix={`درس ${lesson.index}: `}
                />
              ))}
              {lesson.words.length === 0 && needle ? <Text style={styles.emptyNote}>هیچ واژه‌ای از این درس با «{query.trim()}» هم‌خوان نشد.</Text> : null}
            </View>
          </View>
        ))}
        {visible.length === 0 && needle ? <Text style={styles.noResult}>نتیجه‌ای برای «{query.trim()}» پیدا نشد.</Text> : null}
        <Text style={styles.footnote}>کل فهرست از خودِ درس‌ها استخراج می‌شود؛ تعداد هر درس دقیقاً همان واژه‌های یکتای آن درس است. پوشش فعلی: Pre‑A1 روسی و Pre‑A1 عربی عراقی.</Text>
      </ScrollView>
      {bottomNav}
    </View>
  );
}

function SummaryStat({ value, label, accent, emphasize }: { value: number; label: string; accent?: string; emphasize?: boolean }) {
  return (
    <View style={styles.summaryStat}>
      <Text style={[styles.summaryValue, accent ? { color: accent } : null, emphasize ? styles.summaryValueEmphasize : null]}>{value}</Text>
      <Text style={styles.summaryLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: bg },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, paddingTop: 14, paddingBottom: 12, backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: line },
  backButton: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', backgroundColor: soft, borderWidth: 1, borderColor: line },
  headerText: { flex: 1 },
  kicker: { fontSize: 10.5, color: muted, fontWeight: '700' },
  title: { fontSize: 17, fontWeight: '800', color: ink, marginTop: 1 },
  levelChip: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 5 },
  levelChipText: { fontSize: 12, fontWeight: '800' },
  flip: { transform: [{ scaleX: -1 }] },

  summary: { paddingHorizontal: 14, paddingTop: 10, paddingBottom: 12, backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: line, gap: 8 },
  summaryStats: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', backgroundColor: soft, borderWidth: 1, borderColor: line, borderRadius: 14, paddingVertical: 10 },
  summaryStat: { alignItems: 'center', gap: 1, minWidth: 78 },
  summaryValue: { fontSize: 22, fontWeight: '800', color: ink },
  summaryValueEmphasize: { fontSize: 24 },
  summaryLabel: { fontSize: 10.5, color: muted, fontWeight: '700' },
  summaryDivider: { width: 1, height: 30, backgroundColor: line },
  summaryNote: { fontSize: 10.5, color: faint, lineHeight: 15 },

  searchRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginHorizontal: 12, marginTop: 12, paddingHorizontal: 12, height: 44, backgroundColor: '#FFFFFF', borderRadius: 13, borderWidth: 1, borderColor: line },
  searchInput: { flex: 1, fontSize: 13, color: ink, textAlign: 'right' },
  matchNote: { fontSize: 10.5, color: muted, paddingHorizontal: 16, paddingTop: 6 },

  list: { padding: 12, gap: 14, paddingBottom: 36 },
  lessonPanel: { backgroundColor: '#FFFFFF', borderRadius: 18, borderWidth: 1, borderColor: line, overflow: 'hidden' },
  lessonHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, paddingHorizontal: 14, paddingTop: 12, paddingBottom: 8 },
  lessonHeadText: { flex: 1 },
  lessonKicker: { fontSize: 10, color: faint, fontWeight: '800', letterSpacing: 0.4 },
  lessonTitle: { fontSize: 14.5, color: ink, fontWeight: '800', marginTop: 2 },
  lessonSituation: { fontSize: 10.5, color: muted, marginTop: 3, lineHeight: 15 },
  newBadge: { alignItems: 'center', borderWidth: 1, borderRadius: 14, paddingVertical: 6, paddingHorizontal: 12, minWidth: 74 },
  newBadgeValue: { fontSize: 19, fontWeight: '800', lineHeight: 22 },
  newBadgeLabel: { fontSize: 9, fontWeight: '800' },

  panelMeta: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingBottom: 10, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: line },
  panelMetaText: { fontSize: 11, color: ink, fontWeight: '700' },
  panelMetaMuted: { fontSize: 10.5, color: faint },
  panelMetaSpacer: { flex: 1 },
  openLesson: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingVertical: 4 },
  openLessonText: { fontSize: 11.5, fontWeight: '800' },

  wordList: { padding: 12, gap: 10, backgroundColor: '#FFFFFF' },
  emptyNote: { fontSize: 11.5, color: muted, paddingVertical: 6 },
  noResult: { textAlign: 'center', color: muted, paddingVertical: 28, fontSize: 13 },
  footnote: { textAlign: 'center', color: faint, fontSize: 10, paddingHorizontal: 24, paddingTop: 2, lineHeight: 15 },
});
