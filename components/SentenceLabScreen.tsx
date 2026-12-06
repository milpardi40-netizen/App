import { LocalizedText as Text } from '@/components/LocalizedText';
import { useCallback, useEffect, useMemo, useState, type ComponentType } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Redirect, useLocalSearchParams } from 'expo-router';
import { Blocks, Check, Layers, RotateCcw, Scale, Volume2, X } from 'lucide-react-native';
import { PageNavigation } from '@/components/PageNavigation';
import { AppBottomNav } from '@/components/AppBottomNav';
import { RussianBottomNav } from '@/components/RussianBottomNav';
import { TurkishBottomNav } from '@/components/TurkishBottomNav';
import { StarterBottomNav } from '@/components/StarterBottomNav';
import { ArabicBottomNav } from '@/components/arabic/ArabicBottomNav';
import { IraqiBottomNav } from '@/components/iraqi/IraqiBottomNav';
import { Radius, Spacing, Typography } from '@/lib/theme';
import { isLanguageEnabled, FEATURES } from '@/lib/features';
import { narrationRate } from '@/lib/narration';
import { playResponsiveSpeech } from '@/lib/responsiveSpeech';
import { playRussianSpeech } from '@/lib/russianSpeech';
import { playTurkishSpeech } from '@/lib/turkishSpeech';
import { playStarterSpeech } from '@/lib/starterSpeech';
import { playArabicSpeech } from '@/lib/arabic/speech';
import { playIraqiSpeech } from '@/lib/iraqi/speech';
import { COURSE_LEVELS, ENGLISH_LEARNER_LESSONS } from '@/lib/courseContent';
import { RUSSIAN_LEVELS, RUSSIAN_LESSONS } from '@/lib/languages/russian';
import { TURKISH_LEVELS, TURKISH_LESSONS } from '@/lib/languages/turkish';
import { ARABIC_LEVELS, ARABIC_LESSONS } from '@/lib/arabic/content';
import { IRAQI_LEVELS, IRAQI_LESSONS } from '@/lib/iraqi/content';
import { NEW_COURSES } from '@/lib/languages/newCourses';
import {
  buildChunkPieces,
  diagnoseSentenceBuild,
  formatBuiltSentence,
  scrambleSentencePieces,
  type SentencePiece,
} from '@/lib/sentenceBuilderEngine';
import {
  AXIS_FA,
  LAB_AXES,
  MOOD_FA,
  MOOD_HINT_FA,
  REGISTER_FA,
  REGISTER_HINT_FA,
  REGISTER_RUNGS,
  SENTENCE_MOODS,
  SPEECH_ACT_FA,
  axisPercent,
  exclamationDrills,
  frameDrills,
  identifyDrills,
  labItemsOf,
  mergeAxisResult,
  readSentenceLabStore,
  recordSentenceLabResult,
  rotationDrills,
  type LabAxis,
  type LabDrill,
  type SentenceLabItem,
  type SentenceLabLanguage,
  type SentenceLabStore,
  type RawLesson,
} from '@/lib/sentenceLab';
import { IMPERATIVES, REGISTER_LADDERS, imperativeDrills, registerDrills } from '@/lib/sentenceLabContent';

/**
 * «جمله‌سازی» — the standalone sentence-construction section.
 *
 * It is a NEW VIEW over the existing course, not a fourth content kind and not a tenth lesson
 * stage: the nine-stage ladder is untouched. Three practice tracks map onto the three axes a
 * learner can actually move between:
 *
 *   · چرخش نوع   one meaning across خبری / پرسشی / منفی / تعجبی / امری
 *   · نردبان ادب  one meaning across five registers, with the blunt rung recognised, never produced
 *   · قالب‌سازی   one authored pattern, rebuilt from tiles with the frame shown as scaffolding
 *
 * Mastery is stored per axis, so the profile says «پرسشی ۸۰٪ · ادب ۴۰٪» rather than one blurred score.
 */

const Palette = {
  canvas: '#F8FAFF',
  card: '#FFFFFF',
  ink: '#211A68',
  text: '#475569',
  muted: '#7C8AA5',
  border: '#E3E7F3',
  primary: '#5146E5',
  primarySoft: '#E9E7FF',
  success: '#07886A',
  successSoft: '#E6F6F1',
  gold: '#D97706',
  goldSoft: '#FEF3C7',
  danger: '#B91C1C',
  dangerSoft: '#FEECEC',
} as const;

const RTL_LANGUAGES: readonly SentenceLabLanguage[] = ['ar', 'iq'];
/** Latin/Cyrillic use the platform-aware serif (Android has no reliable Times); Arabic keeps Beiruti. */
const TARGET_FONT: Record<SentenceLabLanguage, string> = {
  en: Typography.latinFontFamily, ru: Typography.latinFontFamily, tr: Typography.latinFontFamily,
  de: Typography.latinFontFamily, fr: Typography.latinFontFamily, es: Typography.latinFontFamily,
  ar: 'Beiruti', iq: 'Beiruti',
};

type LabSpeak = (text: string, slow: boolean, onDone: () => void) => void;

interface LabWiring {
  nameFa: string;
  home: string;
  levels: readonly { id: number; title: string; cefr: string }[];
  lessons: readonly RawLesson[];
  BottomNav: ComponentType;
  speak: LabSpeak;
}

function wiringFor(language: SentenceLabLanguage): LabWiring {
  if (language === 'en') {
    return {
      nameFa: 'انگلیسی', home: '/lang', levels: COURSE_LEVELS, lessons: ENGLISH_LEARNER_LESSONS,
      BottomNav: AppBottomNav,
      speak: (text, slow, onDone) => playResponsiveSpeech({ text, locale: 'en-US', rate: narrationRate('en-US', slow ? 'slow' : 'normal'), onDone, onError: onDone }),
    };
  }
  if (language === 'ru') {
    return {
      nameFa: 'روسی', home: '/learn/ru', levels: RUSSIAN_LEVELS, lessons: RUSSIAN_LESSONS,
      BottomNav: RussianBottomNav,
      speak: (text, slow, onDone) => { void playRussianSpeech(text, narrationRate('ru-RU', slow ? 'slow' : 'normal'), onDone, onDone); },
    };
  }
  if (language === 'tr') {
    return {
      nameFa: 'ترکی', home: '/learn/tr', levels: TURKISH_LEVELS, lessons: TURKISH_LESSONS,
      BottomNav: TurkishBottomNav,
      speak: (text, slow, onDone) => { void playTurkishSpeech(text, narrationRate('tr-TR', slow ? 'slow' : 'normal'), onDone, onDone); },
    };
  }
  if (language === 'ar') {
    return {
      nameFa: 'عربی', home: '/learn/ar',
      levels: ARABIC_LEVELS.map(level => ({ id: level.id, title: level.title, cefr: level.cefr })),
      lessons: ARABIC_LESSONS, BottomNav: ArabicBottomNav,
      speak: (text, slow, onDone) => { void playArabicSpeech(text, { slow, onDone, onError: onDone }); },
    };
  }
  if (language === 'iq') {
    return {
      nameFa: 'عراقی', home: '/learn/iq',
      levels: IRAQI_LEVELS.map(level => ({ id: level.id, title: level.title, cefr: level.cefr })),
      lessons: IRAQI_LESSONS, BottomNav: IraqiBottomNav,
      speak: (text, slow, onDone) => { void playIraqiSpeech(text, { slow, onDone, onError: onDone }); },
    };
  }
  const course = NEW_COURSES[language];
  return {
    nameFa: course.name, home: course.home, levels: course.levels, lessons: course.lessons,
    BottomNav: () => <StarterBottomNav course={course} />,
    speak: (text, slow, onDone) => playStarterSpeech(course.locale, text, narrationRate(course.locale, slow ? 'slow' : 'normal'), onDone, undefined, onDone),
  };
}

// ---------------------------------------------------------------------------
// Small shared pieces
// ---------------------------------------------------------------------------

function TargetText({ text, language, size = 20, bold }: { text: string; language: SentenceLabLanguage; size?: number; bold?: boolean }) {
  const rtl = RTL_LANGUAGES.includes(language);
  return (
    <Text style={{
      fontFamily: TARGET_FONT[language], fontSize: size, lineHeight: size * 1.65, color: Palette.ink,
      fontWeight: bold ? '700' : '500', writingDirection: rtl ? 'rtl' : 'ltr', textAlign: rtl ? 'right' : 'left',
    }}>{text}</Text>
  );
}

function SpeakButton({ onPress, label }: { onPress: () => void; label: string }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({ pressed }) => [styles.speak, pressed && styles.pressed]}>
      <Volume2 size={16} color={Palette.primary} />
    </Pressable>
  );
}

function AxisBar({ axis, percent }: { axis: LabAxis; percent: number | null }) {
  const value = percent ?? 0;
  const tone = percent === null ? Palette.muted : value >= 80 ? Palette.success : value >= 50 ? Palette.gold : Palette.danger;
  return (
    <View style={styles.axisRow}>
      <View style={styles.axisHead}>
        <Text style={styles.axisName}>{AXIS_FA[axis]}</Text>
        <Text style={[styles.axisValue, { color: tone }]}>{percent === null ? 'هنوز تمرین نشده' : `${value}٪`}</Text>
      </View>
      <View style={styles.track}><View style={[styles.fill, { width: `${value}%`, backgroundColor: tone }]} /></View>
    </View>
  );
}

// ---------------------------------------------------------------------------
// The tile builder used by the frame track
// ---------------------------------------------------------------------------

function FrameBuilder({ item, frame, language, onSpeak, onResult }: {
  item: SentenceLabItem;
  frame: { pattern: string; slots: string[] };
  language: SentenceLabLanguage;
  onSpeak: (text: string) => void;
  onResult: (correct: boolean) => void;
}) {
  const pieces = useMemo(() => buildChunkPieces(item.text, item.vocabulary), [item.text, item.vocabulary]);
  const scrambled = useMemo(() => scrambleSentencePieces(pieces, item.id), [pieces, item.id]);
  const [chosen, setChosen] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);

  useEffect(() => { setChosen([]); setChecked(false); }, [item.id]);

  const chosenPieces = useMemo(
    () => chosen.map(id => pieces.find(piece => piece.id === id)).filter((piece): piece is SentencePiece => Boolean(piece)),
    [chosen, pieces],
  );
  const diagnosis = useMemo(() => diagnoseSentenceBuild(pieces, chosenPieces, frame.pattern), [pieces, chosenPieces, frame.pattern]);
  const preview = formatBuiltSentence(pieces, chosen);

  const toggle = (id: number) => {
    if (checked) return;
    setChosen(current => current.includes(id) ? current.filter(value => value !== id) : [...current, id]);
  };

  return (
    <View style={styles.drillCard}>
      <Text style={styles.drillPrompt}>با همین قالب، جمله را بساز.</Text>
      <View style={styles.frameBox}>
        <Text style={styles.frameLabel}>قالب</Text>
        <TargetText text={frame.pattern} language={language} size={17} bold />
        {frame.slots.length ? (
          <View style={styles.slotRow}>
            {frame.slots.map((slot, index) => (
              <View key={`${slot}-${index}`} style={styles.slotChip}><Text style={styles.slotText}>{slot}</Text></View>
            ))}
          </View>
        ) : null}
      </View>
      <Text style={styles.meaning}>{item.fa}</Text>

      <View style={styles.buildArea}>
        {chosenPieces.length === 0
          ? <Text style={styles.buildHint}>واژه‌ها را به ترتیب لمس کن.</Text>
          : chosenPieces.map(piece => (
            <Pressable key={piece.id} accessibilityRole="button" accessibilityLabel={`برداشتن ${piece.label}`} onPress={() => toggle(piece.id)} style={[styles.tile, styles.tileChosen, checked && (diagnosis.slotStates[chosenPieces.indexOf(piece)] === 'ok' ? styles.tileOk : styles.tileWrong)]}>
              <TargetText text={piece.label} language={language} size={17} />
            </Pressable>
          ))}
      </View>

      <View style={styles.poolArea}>
        {scrambled.filter(piece => !chosen.includes(piece.id)).map(piece => (
          <Pressable key={piece.id} accessibilityRole="button" accessibilityLabel={`افزودن ${piece.label}`} onPress={() => toggle(piece.id)} style={({ pressed }) => [styles.tile, pressed && styles.pressed]}>
            <TargetText text={piece.label} language={language} size={17} />
          </Pressable>
        ))}
      </View>

      {checked ? (
        <View style={[styles.feedback, diagnosis.correct ? styles.feedbackOk : styles.feedbackBad]}>
          <View style={styles.feedbackHead}>
            {diagnosis.correct ? <Check size={16} color={Palette.success} /> : <X size={16} color={Palette.danger} />}
            <Text style={[styles.feedbackTitle, { color: diagnosis.correct ? Palette.success : Palette.danger }]}>
              {diagnosis.correct ? 'درست ساختی!' : 'ترتیب درست نیست'}
            </Text>
          </View>
          <TargetText text={item.text} language={language} size={18} bold />
          <Text style={styles.feedbackBody}>{diagnosis.feedbackFa}</Text>
          <Pressable accessibilityRole="button" accessibilityLabel="شنیدن جملهٔ درست" onPress={() => onSpeak(item.text)} style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}>
            <Volume2 size={15} color={Palette.primary} /><Text style={styles.secondaryText}>بشنو</Text>
          </Pressable>
        </View>
      ) : null}

      <View style={styles.actionRow}>
        {!checked ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="بررسی جملهٔ ساخته‌شده"
            disabled={!diagnosis.complete}
            onPress={() => { setChecked(true); onResult(diagnosis.correct); }}
            style={({ pressed }) => [styles.primaryButton, !diagnosis.complete && styles.disabled, pressed && styles.pressed]}
          >
            <Text style={styles.primaryText}>بررسی کن</Text>
          </Pressable>
        ) : (
          <Pressable accessibilityRole="button" accessibilityLabel="تلاش دوباره" onPress={() => { setChosen([]); setChecked(false); }} style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}>
            <RotateCcw size={15} color={Palette.primary} /><Text style={styles.secondaryText}>دوباره</Text>
          </Pressable>
        )}
        {preview ? <Text style={styles.previewNote} numberOfLines={1}>{preview}</Text> : null}
      </View>
    </View>
  );
}

// ---------------------------------------------------------------------------
// The screen
// ---------------------------------------------------------------------------

export function SentenceLabScreen({ language }: { language: SentenceLabLanguage }) {
  const wiring = useMemo(() => wiringFor(language), [language]);
  const rtl = RTL_LANGUAGES.includes(language);
  const [axis, setAxis] = useState<LabAxis>('mood');
  const [levelId, setLevelId] = useState<number | null>(null);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [store, setStore] = useState<SentenceLabStore>({ version: 1, languages: {} });
  const [seed, setSeed] = useState(7);

  useEffect(() => { void readSentenceLabStore().then(setStore); }, []);

  const allItems = useMemo(() => labItemsOf(language, wiring.lessons), [language, wiring.lessons]);
  const items = useMemo(
    () => (levelId === null ? allItems : allItems.filter(item => item.levelId === levelId)),
    [allItems, levelId],
  );
  const usedLevels = useMemo(() => {
    const ids = new Set(allItems.map(item => item.levelId));
    return wiring.levels.filter(level => ids.has(level.id));
  }, [allItems, wiring.levels]);

  const drills = useMemo<LabDrill[]>(() => {
    if (axis === 'register') return registerDrills(language, 18, seed);
    if (axis === 'frame') return frameDrills(items, 24, seed);
    return [
      ...rotationDrills(language, items, 14, seed),
      ...identifyDrills(language, items, 8, seed + 1),
      ...exclamationDrills(language, items, 6, seed + 2),
      ...imperativeDrills(language, 9, seed + 3),
    ];
  }, [axis, language, items, seed]);

  const drill = drills.length ? drills[index % drills.length] : null;

  const speak = useCallback((text: string, slow = false) => wiring.speak(text, slow, () => {}), [wiring]);

  // The optimistic update and the persisted update share ONE reducer, so the bar on screen and
  // the record on disk can never disagree about what a hit counts as.
  const record = useCallback((target: LabAxis, correct: boolean) => {
    setStore(current => mergeAxisResult(current, language, target, correct));
    void recordSentenceLabResult(language, target, correct);
  }, [language]);

  const advance = useCallback(() => { setPicked(null); setIndex(current => current + 1); }, []);
  const changeAxis = (next: LabAxis) => { setAxis(next); setIndex(0); setPicked(null); };
  const changeLevel = (next: number | null) => { setLevelId(next); setIndex(0); setPicked(null); };

  const mastery = store.languages[language] ?? {};
  const ladders = REGISTER_LADDERS[language] ?? [];
  const imperatives = IMPERATIVES[language] ?? [];

  return (
    <View style={styles.root}>
      <PageNavigation backFallback={wiring.home} />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.kicker}>جمله‌سازی {wiring.nameFa}</Text>
          <Text style={styles.title}>یک معنا، چند جمله</Text>
          <Text style={styles.lede}>
            جمله فقط یک برچسب ندارد. «نوع»، «قطبیت» و «ادب» سه محور جداگانه‌اند و یک جمله می‌تواند هم‌زمان پرسشی و مودبانه باشد.
            اینجا همان معنا را بین این صورت‌ها جابه‌جا می‌کنی.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>پروفایل تسلط تو</Text>
          {LAB_AXES.map(item => <AxisBar key={item} axis={item} percent={axisPercent(mastery[item])} />)}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>محورهای جمله در این زبان</Text>
          <View style={styles.moodGrid}>
            {SENTENCE_MOODS.map(mood => (
              <View key={mood} style={styles.moodChip}>
                <Text style={styles.moodName}>{MOOD_FA[mood]}</Text>
                <Text style={styles.moodHint}>{MOOD_HINT_FA[mood]}</Text>
              </View>
            ))}
          </View>
          <Text style={styles.cardNote}>
            روی محور ادب، پنج پله داریم: {REGISTER_RUNGS.map(rung => REGISTER_FA[rung]).join(' · ')}.
            پلهٔ بی‌ادبانه فقط برای شناختن و اصلاح کردن است؛ هیچ تمرینی از تو نمی‌خواهد آن را بسازی.
          </Text>
        </View>

        {usedLevels.length > 1 ? (
          <View style={styles.levelRow}>
            <Pressable accessibilityRole="button" accessibilityLabel="همهٔ سطح‌ها" onPress={() => changeLevel(null)} style={[styles.levelChip, levelId === null && styles.levelChipOn]}>
              <Text style={[styles.levelText, levelId === null && styles.levelTextOn]}>همه</Text>
            </Pressable>
            {usedLevels.map(level => (
              <Pressable key={level.id} accessibilityRole="button" accessibilityLabel={`سطح ${level.cefr}`} onPress={() => changeLevel(level.id)} style={[styles.levelChip, levelId === level.id && styles.levelChipOn]}>
                <Text style={[styles.levelText, levelId === level.id && styles.levelTextOn]}>{level.cefr}</Text>
              </Pressable>
            ))}
          </View>
        ) : null}

        <View style={styles.tabs}>
          {LAB_AXES.map(item => {
            const Icon = item === 'mood' ? Layers : item === 'register' ? Scale : Blocks;
            const on = axis === item;
            return (
              <Pressable key={item} accessibilityRole="tab" accessibilityState={{ selected: on }} accessibilityLabel={AXIS_FA[item]} onPress={() => changeAxis(item)} style={[styles.tab, on && styles.tabOn]}>
                <Icon size={16} color={on ? Palette.primary : Palette.muted} />
                <Text style={[styles.tabText, on && styles.tabTextOn]}>{AXIS_FA[item]}</Text>
              </Pressable>
            );
          })}
        </View>

        {axis === 'register' ? (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>نردبان ادب — {ladders.length} موقعیت</Text>
            {ladders.map(entry => (
              <View key={entry.act} style={styles.ladderBlock}>
                <Text style={styles.ladderAct}>{SPEECH_ACT_FA[entry.act]}</Text>
                <Text style={styles.ladderScene}>{entry.situationFa}</Text>
                {REGISTER_RUNGS.map(rung => {
                  const value = entry.rungs[rung];
                  const blunt = rung === 'blunt';
                  return (
                    <View key={rung} style={[styles.rung, blunt && styles.rungBlunt]}>
                      <View style={styles.rungHead}>
                        <Text style={[styles.rungName, blunt && { color: Palette.danger }]}>{REGISTER_FA[rung]}</Text>
                        {blunt ? <Text style={styles.rungWarn}>این را نگو</Text> : <SpeakButton label={`شنیدن ${REGISTER_FA[rung]}`} onPress={() => speak(value.text)} />}
                      </View>
                      <TargetText text={value.text} language={language} size={18} />
                      <Text style={styles.rungFa}>{value.fa}</Text>
                    </View>
                  );
                })}
                <Text style={styles.ladderNote}>{entry.noteFa}</Text>
              </View>
            ))}
          </View>
        ) : null}

        {axis === 'mood' && imperatives.length ? (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>جملهٔ امری و نهی</Text>
            {imperatives.map(entry => (
              <View key={entry.id} style={styles.impBlock}>
                <Text style={styles.rungFa}>{entry.fa}</Text>
                <View style={styles.impRow}>
                  <Text style={styles.impTag}>امر</Text>
                  <TargetText text={entry.command} language={language} size={17} />
                  <SpeakButton label="شنیدن فرمان" onPress={() => speak(entry.command)} />
                </View>
                <View style={styles.impRow}>
                  <Text style={[styles.impTag, { color: Palette.success }]}>مودبانه</Text>
                  <TargetText text={entry.polite} language={language} size={17} />
                </View>
                <View style={styles.impRow}>
                  <Text style={[styles.impTag, { color: Palette.danger }]}>نهی</Text>
                  <TargetText text={entry.negative} language={language} size={17} />
                </View>
                <Text style={styles.ladderNote}>{entry.noteFa}</Text>
              </View>
            ))}
          </View>
        ) : null}

        {drill ? (
          drill.axis === 'frame' ? (
            <FrameBuilder
              key={drill.id}
              item={drill.item}
              frame={drill.frame}
              language={language}
              onSpeak={speak}
              onResult={correct => record('frame', correct)}
            />
          ) : (
            <View style={styles.drillCard}>
              <View style={styles.drillHead}>
                <Text style={styles.drillCounter}>{(index % drills.length) + 1} از {drills.length}</Text>
                <Text style={styles.drillAxis}>{AXIS_FA[drill.axis]}</Text>
              </View>
              <Text style={styles.drillPrompt}>{drill.promptFa}</Text>
              {'item' in drill ? (
                <View style={styles.stemBox}>
                  <View style={styles.stemHead}>
                    <Text style={styles.stemMeta}>{drill.item.lessonTitle}</Text>
                    <SpeakButton label="شنیدن جمله" onPress={() => speak(drill.item.text)} />
                  </View>
                  <TargetText text={drill.item.text} language={language} size={21} bold />
                  <Text style={styles.meaning}>{drill.item.fa}</Text>
                  {drill.kind === 'identify' ? (
                    <View style={styles.tagRow}>
                      <View style={styles.tag}><Text style={styles.tagText}>{MOOD_FA[drill.item.analysis.mood]}</Text></View>
                    </View>
                  ) : null}
                </View>
              ) : drill.situationFa ? (
                <View style={styles.sceneBox}><Text style={styles.sceneText}>{drill.situationFa}</Text></View>
              ) : null}

              <View style={styles.optionList}>
                {drill.options.map((option, optionIndex) => {
                  const answered = picked !== null;
                  const isCorrect = optionIndex === drill.correctIndex;
                  const isPicked = optionIndex === picked;
                  return (
                    <Pressable
                      key={`${option}-${optionIndex}`}
                      accessibilityRole="button"
                      accessibilityLabel={option}
                      accessibilityState={{ selected: isPicked, disabled: answered }}
                      disabled={answered}
                      onPress={() => { setPicked(optionIndex); record(drill.axis, isCorrect); }}
                      style={[styles.option, answered && isCorrect && styles.optionOk, answered && isPicked && !isCorrect && styles.optionBad]}
                    >
                      <TargetText text={option} language={language} size={18} />
                      {answered && isCorrect ? <Check size={16} color={Palette.success} /> : null}
                      {answered && isPicked && !isCorrect ? <X size={16} color={Palette.danger} /> : null}
                    </Pressable>
                  );
                })}
              </View>

              {picked !== null ? (
                <View style={[styles.feedback, picked === drill.correctIndex ? styles.feedbackOk : styles.feedbackBad]}>
                  <Text style={[styles.feedbackTitle, { color: picked === drill.correctIndex ? Palette.success : Palette.danger }]}>
                    {picked === drill.correctIndex ? 'درست است!' : 'این یکی نبود'}
                  </Text>
                  <Text style={styles.feedbackBody}>{drill.explanationFa}</Text>
                  {'item' in drill ? (
                    <Pressable accessibilityRole="button" accessibilityLabel="شنیدن جمله" onPress={() => speak(drill.item.text)} style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}>
                      <Volume2 size={15} color={Palette.primary} /><Text style={styles.secondaryText}>بشنو</Text>
                    </Pressable>
                  ) : null}
                </View>
              ) : null}

              <View style={styles.actionRow}>
                <Pressable accessibilityRole="button" accessibilityLabel="تمرین بعدی" onPress={advance} style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}>
                  <Text style={styles.primaryText}>بعدی</Text>
                </Pressable>
                <Pressable accessibilityRole="button" accessibilityLabel="تمرین‌های تازه" onPress={() => { setSeed(current => current + 1); setIndex(0); setPicked(null); }} style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}>
                  <RotateCcw size={15} color={Palette.primary} /><Text style={styles.secondaryText}>تمرین تازه</Text>
                </Pressable>
              </View>
            </View>
          )
        ) : (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>برای این انتخاب تمرینی نیست</Text>
            <Text style={styles.cardNote}>
              {axis === 'frame'
                ? 'این سطح قالبِ علامت‌گذاری‌شده ندارد. سطح دیگری را انتخاب کن یا به محور «چرخش نوع» برو.'
                : 'سطح دیگری را انتخاب کن؛ جمله‌های این سطح شکلِ قابل تبدیل ندارند.'}
            </Text>
          </View>
        )}

        <View style={styles.card}>
          <Text style={styles.cardTitle}>پنج پلهٔ ادب</Text>
          {REGISTER_RUNGS.map(rung => (
            <View key={rung} style={styles.legendRow}>
              <Text style={[styles.legendName, rung === 'blunt' && { color: Palette.danger }]}>{REGISTER_FA[rung]}</Text>
              <Text style={styles.legendHint}>{REGISTER_HINT_FA[rung]}</Text>
            </View>
          ))}
        </View>

        <View style={styles.footerNote}>
          <Text style={styles.footerText}>
            جمله‌ها از درس‌های همین زبان می‌آیند و صورت‌های پرسشی و منفی با همان قواعدی ساخته می‌شوند که «سنجش واقعی» به کار می‌برد؛
            هیچ جمله‌ای اینجا از نو نوشته نمی‌شود. {rtl ? 'متن عربی راست‌به‌چپ نمایش داده می‌شود.' : ''}
          </Text>
        </View>
      </ScrollView>
      <wiring.BottomNav />
    </View>
  );
}

/** Route entry: reads «language» from the path and guards the build scope. */
export default function SentenceLabRoute() {
  const { language } = useLocalSearchParams<{ language?: string }>();
  if (!isLanguageEnabled(language)) return <Redirect href={'/languages' as never} />;
  if (language === 'ru' && !FEATURES.russianCourse) return <Redirect href={'/languages' as never} />;
  return <SentenceLabScreen language={language as SentenceLabLanguage} />;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Palette.canvas },
  scroll: { padding: Spacing.lg, paddingBottom: Spacing.xxl * 2, gap: Spacing.md },
  header: { gap: 6 },
  kicker: { fontFamily: Typography.fontFamily, fontSize: 13, color: Palette.primary, fontWeight: '700', textAlign: 'right' },
  title: { fontFamily: Typography.fontFamily, fontSize: 25, color: Palette.ink, fontWeight: '800', textAlign: 'right' },
  lede: { fontFamily: Typography.fontFamily, fontSize: 13.5, lineHeight: 24, color: Palette.text, textAlign: 'right' },
  card: { backgroundColor: Palette.card, borderRadius: Radius.lg, borderWidth: 1, borderColor: Palette.border, padding: Spacing.md, gap: Spacing.sm },
  cardTitle: { fontFamily: Typography.fontFamily, fontSize: 15, fontWeight: '800', color: Palette.ink, textAlign: 'right' },
  cardNote: { fontFamily: Typography.fontFamily, fontSize: 12.5, lineHeight: 22, color: Palette.muted, textAlign: 'right' },
  axisRow: { gap: 5 },
  axisHead: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center' },
  axisName: { fontFamily: Typography.fontFamily, fontSize: 13, color: Palette.text, fontWeight: '600' },
  axisValue: { fontFamily: Typography.fontFamily, fontSize: 12.5, fontWeight: '700' },
  track: { height: 7, borderRadius: 4, backgroundColor: Palette.border, overflow: 'hidden' },
  fill: { height: 7, borderRadius: 4 },
  moodGrid: { gap: Spacing.sm },
  moodChip: { backgroundColor: Palette.canvas, borderRadius: Radius.md, padding: Spacing.sm, gap: 3, borderWidth: 1, borderColor: Palette.border },
  moodName: { fontFamily: Typography.fontFamily, fontSize: 13.5, fontWeight: '800', color: Palette.primary, textAlign: 'right' },
  moodHint: { fontFamily: Typography.fontFamily, fontSize: 12, lineHeight: 20, color: Palette.text, textAlign: 'right' },
  levelRow: { flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 7 },
  levelChip: { paddingHorizontal: 13, paddingVertical: 7, borderRadius: Radius.full, borderWidth: 1, borderColor: Palette.border, backgroundColor: Palette.card },
  levelChipOn: { backgroundColor: Palette.primarySoft, borderColor: Palette.primary },
  levelText: { fontFamily: Typography.fontFamily, fontSize: 12.5, color: Palette.muted, fontWeight: '600' },
  levelTextOn: { color: Palette.primary, fontWeight: '800' },
  tabs: { flexDirection: 'row-reverse', gap: 7 },
  tab: { flex: 1, alignItems: 'center', gap: 5, paddingVertical: 11, borderRadius: Radius.md, borderWidth: 1, borderColor: Palette.border, backgroundColor: Palette.card },
  tabOn: { borderColor: Palette.primary, backgroundColor: Palette.primarySoft },
  tabText: { fontFamily: Typography.fontFamily, fontSize: 12, color: Palette.muted, fontWeight: '700', textAlign: 'center' },
  tabTextOn: { color: Palette.primary },
  ladderBlock: { gap: 7, paddingTop: Spacing.sm, borderTopWidth: 1, borderTopColor: Palette.border },
  ladderAct: { fontFamily: Typography.fontFamily, fontSize: 14, fontWeight: '800', color: Palette.primary, textAlign: 'right' },
  ladderScene: { fontFamily: Typography.fontFamily, fontSize: 12.5, lineHeight: 21, color: Palette.text, textAlign: 'right' },
  ladderNote: { fontFamily: Typography.fontFamily, fontSize: 12, lineHeight: 21, color: Palette.muted, textAlign: 'right' },
  rung: { backgroundColor: Palette.canvas, borderRadius: Radius.md, padding: Spacing.sm, gap: 4, borderWidth: 1, borderColor: Palette.border },
  rungBlunt: { backgroundColor: Palette.dangerSoft, borderColor: '#F3C9C9' },
  rungHead: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center' },
  rungName: { fontFamily: Typography.fontFamily, fontSize: 12, fontWeight: '800', color: Palette.primary },
  rungWarn: { fontFamily: Typography.fontFamily, fontSize: 11.5, fontWeight: '800', color: Palette.danger },
  rungFa: { fontFamily: Typography.fontFamily, fontSize: 12.5, lineHeight: 21, color: Palette.text, textAlign: 'right' },
  impBlock: { gap: 5, paddingTop: Spacing.sm, borderTopWidth: 1, borderTopColor: Palette.border },
  impRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: Spacing.sm },
  impTag: { fontFamily: Typography.fontFamily, fontSize: 11.5, fontWeight: '800', color: Palette.primary, minWidth: 56, textAlign: 'right' },
  drillCard: { backgroundColor: Palette.card, borderRadius: Radius.lg, borderWidth: 1, borderColor: Palette.border, padding: Spacing.md, gap: Spacing.sm },
  drillHead: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center' },
  drillCounter: { fontFamily: Typography.fontFamily, fontSize: 12, color: Palette.muted },
  drillAxis: { fontFamily: Typography.fontFamily, fontSize: 12, color: Palette.primary, fontWeight: '800' },
  drillPrompt: { fontFamily: Typography.fontFamily, fontSize: 14.5, lineHeight: 25, color: Palette.ink, fontWeight: '700', textAlign: 'right' },
  stemBox: { backgroundColor: Palette.canvas, borderRadius: Radius.md, borderWidth: 1, borderColor: Palette.border, padding: Spacing.sm, gap: 5 },
  stemHead: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center' },
  stemMeta: { fontFamily: Typography.fontFamily, fontSize: 11.5, color: Palette.muted, flexShrink: 1, textAlign: 'right' },
  meaning: { fontFamily: Typography.fontFamily, fontSize: 13, lineHeight: 22, color: Palette.text, textAlign: 'right' },
  tagRow: { flexDirection: 'row-reverse', gap: 6 },
  tag: { backgroundColor: Palette.primarySoft, borderRadius: Radius.sm, paddingHorizontal: 9, paddingVertical: 3 },
  tagText: { fontFamily: Typography.fontFamily, fontSize: 11.5, color: Palette.primary, fontWeight: '700' },
  sceneBox: { backgroundColor: Palette.goldSoft, borderRadius: Radius.md, padding: Spacing.sm },
  sceneText: { fontFamily: Typography.fontFamily, fontSize: 12.5, lineHeight: 22, color: '#7C4A03', textAlign: 'right' },
  optionList: { gap: 7 },
  option: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', gap: Spacing.sm, borderWidth: 1, borderColor: Palette.border, borderRadius: Radius.md, padding: Spacing.sm, backgroundColor: Palette.card },
  optionOk: { borderColor: Palette.success, backgroundColor: Palette.successSoft },
  optionBad: { borderColor: Palette.danger, backgroundColor: Palette.dangerSoft },
  feedback: { borderRadius: Radius.md, padding: Spacing.sm, gap: 6 },
  feedbackOk: { backgroundColor: Palette.successSoft },
  feedbackBad: { backgroundColor: Palette.dangerSoft },
  feedbackHead: { flexDirection: 'row-reverse', alignItems: 'center', gap: 6 },
  feedbackTitle: { fontFamily: Typography.fontFamily, fontSize: 13.5, fontWeight: '800', textAlign: 'right' },
  feedbackBody: { fontFamily: Typography.fontFamily, fontSize: 12.5, lineHeight: 22, color: Palette.text, textAlign: 'right' },
  actionRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: Spacing.sm, flexWrap: 'wrap' },
  primaryButton: { backgroundColor: Palette.primary, borderRadius: Radius.md, paddingHorizontal: Spacing.lg, paddingVertical: 11 },
  primaryText: { fontFamily: Typography.fontFamily, fontSize: 13.5, color: '#FFFFFF', fontWeight: '800' },
  secondaryButton: { flexDirection: 'row-reverse', alignItems: 'center', gap: 6, borderWidth: 1, borderColor: Palette.primary, borderRadius: Radius.md, paddingHorizontal: Spacing.md, paddingVertical: 9 },
  secondaryText: { fontFamily: Typography.fontFamily, fontSize: 12.5, color: Palette.primary, fontWeight: '700' },
  disabled: { opacity: 0.45 },
  pressed: { opacity: 0.75 },
  speak: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: Palette.primarySoft },
  previewNote: { fontFamily: Typography.fontFamily, fontSize: 11.5, color: Palette.muted, flex: 1, textAlign: 'right' },
  frameBox: { backgroundColor: Palette.primarySoft, borderRadius: Radius.md, padding: Spacing.sm, gap: 5 },
  frameLabel: { fontFamily: Typography.fontFamily, fontSize: 11.5, fontWeight: '800', color: Palette.primary, textAlign: 'right' },
  slotRow: { flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 6 },
  slotChip: { backgroundColor: Palette.card, borderRadius: Radius.sm, paddingHorizontal: 9, paddingVertical: 3, borderWidth: 1, borderColor: Palette.primary },
  slotText: { fontFamily: Typography.fontFamily, fontSize: 11.5, color: Palette.primary },
  buildArea: { minHeight: 58, flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 7, alignItems: 'center', borderWidth: 1, borderStyle: 'dashed', borderColor: Palette.border, borderRadius: Radius.md, padding: Spacing.sm, backgroundColor: Palette.canvas },
  buildHint: { fontFamily: Typography.fontFamily, fontSize: 12.5, color: Palette.muted, flex: 1, textAlign: 'right' },
  poolArea: { flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 7 },
  tile: { borderWidth: 1, borderColor: Palette.border, borderRadius: Radius.md, paddingHorizontal: 11, paddingVertical: 7, backgroundColor: Palette.card },
  tileChosen: { borderColor: Palette.primary, backgroundColor: Palette.primarySoft },
  tileOk: { borderColor: Palette.success, backgroundColor: Palette.successSoft },
  tileWrong: { borderColor: Palette.danger, backgroundColor: Palette.dangerSoft },
  legendRow: { gap: 2 },
  legendName: { fontFamily: Typography.fontFamily, fontSize: 12.5, fontWeight: '800', color: Palette.primary, textAlign: 'right' },
  legendHint: { fontFamily: Typography.fontFamily, fontSize: 12, lineHeight: 20, color: Palette.text, textAlign: 'right' },
  footerNote: { paddingVertical: Spacing.sm },
  footerText: { fontFamily: Typography.fontFamily, fontSize: 11.5, lineHeight: 20, color: Palette.muted, textAlign: 'right' },
});
