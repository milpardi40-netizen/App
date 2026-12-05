import { useRouter } from 'expo-router';
import { ArrowRight, Check, Globe, RotateCcw, Search, Volume2 } from 'lucide-react-native';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, SectionList, StyleSheet, Text, TextInput, View } from 'react-native';
import { toPersianDigits as fa } from '@/lib/format';
import { findLanguageEntry, type LanguageId } from '@/lib/languages/registry';
import { loadKeyWordsData, type KeyWordsData, type UnifiedKeyWord } from '@/lib/keyWordsUnified';
import { buildKeyWordsQueue, knownCount, statusOf, useKeyWordsProgress, KEY_WORDS_SESSION_SIZE, type KeyWordStatus } from '@/lib/keyWordsProgress';
import { KeyWordsBottomNav } from '@/components/KeyWordsBottomNav';

/**
 * «واژه‌های شاخص» — the one vocabulary destination for every course.
 *
 * Two modes, one minimal card:
 *   • تمرین (default): a short queue of word cards. See the word, hear it, read its first real
 *     sentence, then mark «بلدم» or «نیاز به مرور». The mark IS the advance — «بلدم» drops the word
 *     from the queue, «نیاز به مرور» keeps it for the next round. No rings, streaks or badges.
 *   • فهرست واژه‌ها: every unique word grouped by the lesson that first teaches it, with search and
 *     a single coloured status dot per word. The list is virtualized (SectionList) so a course with
 *     thousands of words stays smooth.
 *
 * The marks are real: they live in `keyWordsProgress` and directly shape the practice queue, so
 * marking a word actually changes what the learner reviews next.
 */

const C = {
  primary: '#4338CA',
  primaryDark: '#3730A3',
  primarySoft: '#EEF2FF',
  sage: '#16A34A',
  sageSoft: '#F0FDF4',
  sageLine: '#BBF7D0',
  amber: '#D97706',
  amberSoft: '#FFFBEB',
  amberLine: '#FDE68A',
  ink: '#1E293B',
  text: '#64748B',
  muted: '#94A3B8',
  border: '#E9EDF3',
  canvas: '#FAFBFD',
  surface: '#FFFFFF',
  newDot: '#CBD5E1',
};

const FA = 'Vazirmatn';
const FA_BOLD = 'Vazirmatn-Bold';
const WORD_FONT = 'Times New Roman';

type Tab = 'practice' | 'list';
interface WordSection { title: string; key: string; data: UnifiedKeyWord[] }

function matchesQuery(word: UnifiedKeyWord, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return word.target.toLowerCase().includes(q) || word.meaning.toLowerCase().includes(q);
}

export function KeyWordsUnifiedScreen({ language }: { language: LanguageId }) {
  const router = useRouter();
  const entry = findLanguageEntry(language);
  const home = entry?.home ?? '/languages';
  const accent = entry?.accent ?? C.primary;
  const rtlWord = language === 'ar' || language === 'iq';

  const [data, setData] = useState<KeyWordsData | null>(null);
  const [loadError, setLoadError] = useState(false);
  const { progress, ready, mark } = useKeyWordsProgress(language);

  const [tab, setTab] = useState<Tab>('practice');
  const [session, setSession] = useState<UnifiedKeyWord[] | null>(null);
  const [index, setIndex] = useState(0);
  const [query, setQuery] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  // Load this language's lessons + narrator on demand (keeps the heavy lesson graph code-split).
  useEffect(() => {
    let alive = true;
    setData(null);
    setLoadError(false);
    setSession(null);
    setIndex(0);
    setQuery('');
    setTab('practice');
    loadKeyWordsData(language)
      .then(value => {
        if (!alive) return;
        if (value) setData(value);
        else setLoadError(true);
      })
      .catch(() => {
        if (alive) setLoadError(true);
      });
    return () => { alive = false; };
  }, [language, reloadKey]);

  // Build the practice queue once, when both the words and the saved marks are ready. Marking a word
  // updates `progress` but must NOT rebuild the queue mid-session (that would reshuffle the cards).
  useEffect(() => {
    if (data && ready && session === null) {
      setSession(buildKeyWordsQueue(data.words, progress).slice(0, KEY_WORDS_SESSION_SIZE));
      setIndex(0);
    }
  }, [data, ready, session, progress]);

  const wordById = useMemo(() => new Map((data?.words ?? []).map(word => [word.id, word])), [data]);
  const known = useMemo(() => knownCount(progress), [progress]);
  const total = data?.total ?? 0;
  const allKnown = total > 0 && known >= total;

  const current = session && index < session.length ? session[index] : null;
  const done = session !== null && index >= session.length;
  const practicePct = session && session.length ? Math.min(100, Math.round((index / session.length) * 100)) : 100;
  const listPct = total ? Math.round((known / total) * 100) : 0;

  const speak = useCallback((text: string) => { data?.speak(text); }, [data]);

  const onMark = useCallback((status: KeyWordStatus) => {
    if (!current) return;
    mark(current.id, status);
    if (status === 'known') {
      // The word leaves the queue; the same index now points at the next card.
      setSession(prev => (prev ? prev.filter((_, i) => i !== index) : prev));
    } else {
      // «نیاز به مرور» stays in the queue for next time; move past it for now.
      setIndex(i => i + 1);
    }
  }, [current, index, mark]);

  const restart = useCallback(() => {
    if (!data) return;
    setSession(buildKeyWordsQueue(data.words, progress).slice(0, KEY_WORDS_SESSION_SIZE));
    setIndex(0);
    setTab('practice');
  }, [data, progress]);

  const sections = useMemo<WordSection[]>(() => {
    if (!data) return [];
    return data.lessons
      .map(group => ({
        title: group.title,
        key: group.id,
        data: group.wordIds
          .map(id => wordById.get(id))
          .filter((word): word is UnifiedKeyWord => !!word && matchesQuery(word, query)),
      }))
      .filter(group => group.data.length > 0);
  }, [data, wordById, query]);

  const loading = !data && !loadError;

  const centerState = (
    <View style={styles.center}>
      {loadError ? (
        <>
          <Text style={styles.centerText}>واژه‌ها بارگذاری نشد.</Text>
          <Pressable style={styles.retry} onPress={() => setReloadKey(k => k + 1)}>
            <RotateCcw size={15} color={C.primary} />
            <Text style={styles.retryText}>تلاش دوباره</Text>
          </Pressable>
        </>
      ) : total === 0 ? (
        <Text style={styles.centerText}>هنوز واژه‌ای برای این دوره ثبت نشده است.</Text>
      ) : (
        <>
          <ActivityIndicator color={C.primary} />
          <Text style={styles.centerText}>در حال آماده‌کردن واژه‌ها…</Text>
        </>
      )}
    </View>
  );

  const listHeader = (
    <View>
      <View style={styles.sum}>
        <Text style={styles.sumN}>{fa(known)}</Text>
        <View style={styles.sumBody}>
          <Text style={styles.sumT}>واژه را بلدم، از {fa(total)} واژهٔ این دوره</Text>
          <View style={styles.sumTrack}>
            <View style={[styles.sumFill, { width: `${listPct}%` }]} />
          </View>
        </View>
      </View>
      <View style={styles.search}>
        <Search size={16} color={C.muted} />
        <TextInput
          style={styles.searchInput}
          value={query}
          onChangeText={setQuery}
          placeholder="جست‌وجوی واژه…"
          placeholderTextColor={C.muted}
          autoCorrect={false}
          autoCapitalize="none"
        />
      </View>
    </View>
  );

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <View style={styles.barRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="بازگشت"
            onPress={() => router.replace(home as never)}
            style={({ pressed }) => [styles.back, pressed && styles.pressed]}
          >
            <ArrowRight size={20} color={C.text} />
          </Pressable>
          <Text style={styles.barTitle}>واژه‌های شاخص</Text>
          <View style={styles.langChip}>
            <Globe size={13} color={accent} />
            <Text style={styles.langName}>{entry?.name ?? ''}</Text>
          </View>
        </View>
        <View style={styles.seg}>
          <Pressable accessibilityRole="tab" accessibilityState={{ selected: tab === 'practice' }} style={styles.segItem} onPress={() => setTab('practice')}>
            <Text style={[styles.segText, tab === 'practice' && styles.segTextOn]}>تمرین</Text>
            {tab === 'practice' ? <View style={styles.segUnderline} /> : null}
          </Pressable>
          <Pressable accessibilityRole="tab" accessibilityState={{ selected: tab === 'list' }} style={styles.segItem} onPress={() => setTab('list')}>
            <Text style={[styles.segText, tab === 'list' && styles.segTextOn]}>فهرست واژه‌ها</Text>
            {tab === 'list' ? <View style={styles.segUnderline} /> : null}
          </Pressable>
        </View>
      </View>

      {loading || loadError || total === 0 ? (
        <ScrollView style={styles.scroll} contentContainerStyle={styles.contentFill}>{centerState}</ScrollView>
      ) : tab === 'practice' ? (
        <ScrollView style={styles.scroll} contentContainerStyle={[styles.content, styles.contentFill]} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <View style={styles.practice}>
            {session === null ? (
              <View style={styles.center}>
                <ActivityIndicator color={C.primary} />
                <Text style={styles.centerText}>در حال آماده‌کردن واژه‌ها…</Text>
              </View>
            ) : done ? (
              <View style={styles.done}>
                <View style={styles.doneIc}>
                  <Check size={36} color={C.sage} strokeWidth={2.4} />
                </View>
                <Text style={styles.doneTitle}>{allKnown ? 'همه را بلدی 🎉' : 'تمام شد 🎉'}</Text>
                <Text style={styles.doneText}>
                  {allKnown
                    ? 'همهٔ واژه‌های این دوره را بلد شدی.'
                    : 'همهٔ واژه‌های این نوبت مرور شد.\nواژه‌های «نیاز به مرور» در نوبت بعد برمی‌گردند.'}
                </Text>
                {!allKnown ? (
                  <Pressable style={styles.restart} onPress={restart}>
                    <RotateCcw size={15} color={C.primary} />
                    <Text style={styles.restartText}>مرور دوباره</Text>
                  </Pressable>
                ) : null}
                <Pressable style={styles.toList} onPress={() => setTab('list')}>
                  <Text style={styles.toListText}>دیدن فهرست واژه‌ها</Text>
                </Pressable>
              </View>
            ) : current ? (
              <>
                <View style={styles.prog}>
                  <View style={styles.track}>
                    <View style={[styles.fill, { width: `${practicePct}%` }]} />
                  </View>
                  <Text style={styles.cnt}>{fa(index + 1)} از {fa(session.length)}</Text>
                </View>

                <View style={styles.card}>
                  <Text style={styles.lessonTag}>{current.lessonTitle}</Text>
                  <Text style={[styles.word, rtlWord && styles.wordRtl]}>{current.target}</Text>
                  <Text style={styles.meaning}>{current.meaning}</Text>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="شنیدن واژه"
                    style={({ pressed }) => [styles.audio, pressed && styles.audioPressed]}
                    onPress={() => speak(current.target)}
                  >
                    <Volume2 size={16} color={C.primary} />
                    <Text style={styles.audioText}>شنیدن واژه</Text>
                  </Pressable>
                  <View style={styles.divider} />
                  <Text style={styles.exLabel}>جملهٔ نمونه</Text>
                  <Text style={[styles.ex, rtlWord && styles.exRtl]}>{current.example}</Text>
                  {current.examplePronunciation ? (
                    <Text style={[styles.exPron, rtlWord && styles.exRtl]}>{current.examplePronunciation}</Text>
                  ) : null}
                  {current.exampleFa ? <Text style={styles.exFa}>{current.exampleFa}</Text> : null}
                </View>

                <View style={styles.actions}>
                  <Pressable
                    accessibilityRole="button"
                    style={({ pressed }) => [styles.act, styles.actRev, pressed && styles.actRevPressed]}
                    onPress={() => onMark('review')}
                  >
                    <RotateCcw size={17} color={C.amber} strokeWidth={2.3} />
                    <Text style={styles.actRevText}>نیاز به مرور</Text>
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    style={({ pressed }) => [styles.act, styles.actKnow, pressed && styles.actKnowPressed]}
                    onPress={() => onMark('known')}
                  >
                    <Check size={17} color={C.sage} strokeWidth={2.6} />
                    <Text style={styles.actKnowText}>بلدم</Text>
                  </Pressable>
                </View>
              </>
            ) : null}
          </View>
        </ScrollView>
      ) : (
        <SectionList
          style={styles.scroll}
          sections={sections}
          keyExtractor={item => item.id}
          stickySectionHeadersEnabled={false}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
          ListHeaderComponent={listHeader}
          ListEmptyComponent={<Text style={styles.empty}>واژه‌ای پیدا نشد.</Text>}
          renderSectionHeader={({ section }) => (
            <View style={styles.lessonH}>
              <Text style={styles.lessonHText}>{section.title}</Text>
              <View style={styles.lessonHLine} />
            </View>
          )}
          renderItem={({ item }) => {
            const status = statusOf(progress, item.id);
            return (
              <View style={styles.wrow}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`شنیدن ${item.target}`}
                  style={({ pressed }) => [styles.au, pressed && styles.pressed]}
                  onPress={() => speak(item.target)}
                >
                  <Volume2 size={15} color={C.text} />
                </Pressable>
                <View style={styles.cp}>
                  <Text style={[styles.wt, rtlWord && styles.wtRtl]} numberOfLines={1}>{item.target}</Text>
                  <Text style={styles.wf} numberOfLines={1}>{item.meaning}</Text>
                </View>
                <View
                  accessibilityLabel={status === 'known' ? 'بلدم' : status === 'review' ? 'نیاز به مرور' : 'تازه'}
                  style={[styles.dot, status === 'known' ? styles.dotKnown : status === 'review' ? styles.dotReview : styles.dotNew]}
                />
              </View>
            );
          }}
        />
      )}

      <KeyWordsBottomNav language={language} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.canvas },
  header: { paddingHorizontal: 18, paddingTop: 14, paddingBottom: 0, backgroundColor: C.canvas, borderBottomWidth: 1.5, borderBottomColor: C.border },
  barRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: 11, paddingBottom: 12 },
  back: { width: 36, height: 36, borderRadius: 12, backgroundColor: C.surface, borderWidth: 1, borderColor: C.border, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.6 },
  barTitle: { flex: 1, fontFamily: FA_BOLD, fontSize: 17, color: C.ink, textAlign: 'right', writingDirection: 'rtl' },
  langChip: { flexDirection: 'row-reverse', alignItems: 'center', gap: 5, backgroundColor: C.surface, borderWidth: 1, borderColor: C.border, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6 },
  langName: { fontFamily: FA_BOLD, fontSize: 12, color: C.primaryDark, writingDirection: 'rtl' },
  seg: { flexDirection: 'row-reverse' },
  segItem: { flex: 1, alignItems: 'center', paddingVertical: 11 },
  segText: { fontFamily: FA_BOLD, fontSize: 13.5, color: C.muted, writingDirection: 'rtl' },
  segTextOn: { color: C.primary },
  segUnderline: { position: 'absolute', bottom: -1.5, left: '20%', right: '20%', height: 2.5, backgroundColor: C.primary, borderRadius: 99 },

  scroll: { flex: 1 },
  content: { padding: 18, paddingBottom: 28 },
  contentFill: { flexGrow: 1, padding: 18 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, paddingVertical: 60 },
  centerText: { fontFamily: FA, fontSize: 13, color: C.text, textAlign: 'center', writingDirection: 'rtl', lineHeight: 24 },
  retry: { flexDirection: 'row-reverse', alignItems: 'center', gap: 7, backgroundColor: C.primarySoft, borderRadius: 999, paddingHorizontal: 18, paddingVertical: 10 },
  retryText: { fontFamily: FA_BOLD, fontSize: 13, color: C.primary, writingDirection: 'rtl' },

  practice: { flex: 1 },
  prog: { flexDirection: 'row-reverse', alignItems: 'center', gap: 11, marginBottom: 18 },
  track: { flex: 1, height: 6, backgroundColor: C.border, borderRadius: 99, overflow: 'hidden' },
  fill: { height: '100%', backgroundColor: C.primary, borderRadius: 99 },
  cnt: { fontFamily: FA_BOLD, fontSize: 12, color: C.muted, writingDirection: 'rtl' },

  card: { flex: 1, backgroundColor: C.surface, borderWidth: 1, borderColor: C.border, borderRadius: 26, paddingTop: 30, paddingBottom: 28, paddingHorizontal: 24, alignItems: 'center', shadowColor: '#1E1B4B', shadowOpacity: 0.06, shadowRadius: 28, shadowOffset: { width: 0, height: 8 }, elevation: 3 },
  lessonTag: { fontFamily: FA, fontSize: 11, color: C.muted, marginBottom: 18, textAlign: 'center', writingDirection: 'rtl' },
  word: { fontFamily: WORD_FONT, fontSize: 40, lineHeight: 52, fontWeight: '700', color: C.ink, textAlign: 'center', writingDirection: 'ltr' },
  wordRtl: { fontFamily: FA_BOLD, writingDirection: 'rtl' },
  meaning: { fontFamily: FA_BOLD, fontSize: 20, color: C.primaryDark, textAlign: 'center', writingDirection: 'rtl', marginTop: 14, marginBottom: 18 },
  audio: { flexDirection: 'row-reverse', alignItems: 'center', gap: 8, backgroundColor: C.primarySoft, borderRadius: 999, paddingHorizontal: 22, paddingVertical: 11 },
  audioPressed: { transform: [{ scale: 0.95 }] },
  audioText: { fontFamily: FA_BOLD, fontSize: 13, color: C.primary, writingDirection: 'rtl' },
  divider: { alignSelf: 'stretch', height: 1, backgroundColor: C.border, marginTop: 24, marginBottom: 18 },
  exLabel: { fontFamily: FA_BOLD, fontSize: 10.5, color: C.muted, marginBottom: 9, textAlign: 'center', writingDirection: 'rtl' },
  ex: { fontFamily: WORD_FONT, fontSize: 17, lineHeight: 28, color: C.ink, textAlign: 'center', writingDirection: 'ltr', fontWeight: '500' },
  exRtl: { fontFamily: FA, writingDirection: 'rtl' },
  exPron: { fontFamily: WORD_FONT, fontSize: 12.5, color: C.muted, textAlign: 'center', writingDirection: 'ltr', marginTop: 6 },
  exFa: { fontFamily: FA, fontSize: 13.5, color: C.text, textAlign: 'center', writingDirection: 'rtl', marginTop: 9, lineHeight: 24 },

  actions: { flexDirection: 'row-reverse', gap: 12, marginTop: 18 },
  act: { flex: 1, flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 16, paddingHorizontal: 10, borderRadius: 18, borderWidth: 1.5, backgroundColor: C.surface },
  actRev: { borderColor: C.amberLine },
  actRevPressed: { backgroundColor: C.amberSoft, transform: [{ scale: 0.97 }] },
  actRevText: { fontFamily: FA_BOLD, fontSize: 14, color: C.amber, writingDirection: 'rtl' },
  actKnow: { borderColor: C.sageLine },
  actKnowPressed: { backgroundColor: C.sageSoft, transform: [{ scale: 0.97 }] },
  actKnowText: { fontFamily: FA_BOLD, fontSize: 14, color: C.sage, writingDirection: 'rtl' },

  done: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 40, gap: 4 },
  doneIc: { width: 76, height: 76, borderRadius: 38, backgroundColor: C.sageSoft, alignItems: 'center', justifyContent: 'center', marginBottom: 18 },
  doneTitle: { fontFamily: FA_BOLD, fontSize: 19, color: C.ink, textAlign: 'center', writingDirection: 'rtl', marginBottom: 8 },
  doneText: { fontFamily: FA, fontSize: 13, color: C.text, textAlign: 'center', writingDirection: 'rtl', lineHeight: 26 },
  restart: { flexDirection: 'row-reverse', alignItems: 'center', gap: 7, backgroundColor: C.primarySoft, borderRadius: 999, paddingHorizontal: 20, paddingVertical: 11, marginTop: 20 },
  restartText: { fontFamily: FA_BOLD, fontSize: 13, color: C.primary, writingDirection: 'rtl' },
  toList: { paddingVertical: 12, marginTop: 4 },
  toListText: { fontFamily: FA_BOLD, fontSize: 12.5, color: C.muted, textAlign: 'center', writingDirection: 'rtl' },

  sum: { flexDirection: 'row-reverse', alignItems: 'center', gap: 12, backgroundColor: C.surface, borderWidth: 1, borderColor: C.border, borderRadius: 18, paddingHorizontal: 17, paddingVertical: 15, marginBottom: 16 },
  sumN: { fontFamily: FA_BOLD, fontSize: 24, color: C.primary, writingDirection: 'rtl' },
  sumBody: { flex: 1 },
  sumT: { fontFamily: FA, fontSize: 12.5, color: C.text, writingDirection: 'rtl', textAlign: 'right', lineHeight: 21 },
  sumTrack: { height: 6, backgroundColor: C.border, borderRadius: 99, overflow: 'hidden', marginTop: 7 },
  sumFill: { height: '100%', backgroundColor: C.sage, borderRadius: 99 },
  search: { flexDirection: 'row-reverse', alignItems: 'center', gap: 9, backgroundColor: C.surface, borderWidth: 1, borderColor: C.border, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 11, marginBottom: 16 },
  searchInput: { flex: 1, fontFamily: FA, fontSize: 13.5, color: C.ink, textAlign: 'right', writingDirection: 'rtl', paddingVertical: 0 },
  empty: { fontFamily: FA, fontSize: 13, color: C.muted, textAlign: 'center', writingDirection: 'rtl', paddingVertical: 24 },

  lessonH: { flexDirection: 'row-reverse', alignItems: 'center', gap: 8, marginBottom: 9, marginTop: 4 },
  lessonHText: { fontFamily: FA_BOLD, fontSize: 12, color: C.muted, writingDirection: 'rtl' },
  lessonHLine: { flex: 1, height: 1, backgroundColor: C.border },
  wrow: { flexDirection: 'row-reverse', alignItems: 'center', gap: 12, backgroundColor: C.surface, borderWidth: 1, borderColor: C.border, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12, marginBottom: 8 },
  au: { width: 32, height: 32, borderRadius: 10, backgroundColor: '#F4F6FA', alignItems: 'center', justifyContent: 'center' },
  cp: { flex: 1, minWidth: 0 },
  wt: { fontFamily: WORD_FONT, fontSize: 15.5, fontWeight: '600', color: C.ink, writingDirection: 'ltr', textAlign: 'right' },
  wtRtl: { fontFamily: FA_BOLD, writingDirection: 'rtl' },
  wf: { fontFamily: FA, fontSize: 11.5, color: C.muted, writingDirection: 'rtl', textAlign: 'right', marginTop: 1 },
  dot: { width: 9, height: 9, borderRadius: 4.5 },
  dotKnown: { backgroundColor: C.sage },
  dotReview: { backgroundColor: C.amber },
  dotNew: { backgroundColor: C.newDot },
});
