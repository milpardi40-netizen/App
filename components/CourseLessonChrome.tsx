import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Check, ChevronLeft, Volume2 } from 'lucide-react-native';
import { LocalizedText as Text } from './LocalizedText';
import { MiloGlobeHeadphoneMark } from './MiloBrandMark';
import { PageNavigation } from './PageNavigation';
import RevealText from './RevealText';
import { Colors } from '@/lib/theme';
import { toPersianDigits as fa } from '@/lib/format';
import { englishLessonStyles as s } from './EnglishLessonStyles';

/** Extracted from EnglishLessonRoute, used by both courses (not a lookalike). */
export function CourseLessonHeader({ title, stage, progress, steps, colors, backFallback, onBack, children }: {
  title: string; stage: number; progress: number;
  steps: readonly { id: string; labelFa: string; labelEn: string }[];
  colors: [string, string]; backFallback: string; onBack?: () => void; children?: ReactNode;
}) {
  return <>
    <View style={s.brandRow}><MiloGlobeHeadphoneMark size={48} /><PageNavigation backFallback={backFallback} onBack={onBack} /></View>
    <LinearGradient colors={colors} start={{ x: .95, y: 0 }} end={{ x: .05, y: 1 }} style={s.header}>
      <View style={s.headerTop}><View style={s.headerText}><Text style={s.headerTitle}>{title}</Text><Text style={s.headerSub}>{`${steps[stage].labelFa} · مرحله ${fa(stage + 1)} از ${fa(steps.length)}`}</Text></View>
        <View style={s.percentBadge}><Text style={s.percent}>{fa(progress)}٪</Text><Text style={s.percentLabel}>پیشرفت</Text></View>
      </View>
    </LinearGradient>
    <View style={s.stepperCard}><View style={s.stepSegments}>{steps.map((item, i) => <View key={item.id} accessibilityLabel={`${item.labelEn} ${i + 1} از ${steps.length}`} style={[s.stepSegment, i <= stage && s.stepSegmentDone, i === stage && s.stepSegmentCurrent]} />)}</View>{children}</View>
  </>;
}
export function CourseSentenceCard({ text, translation, pronunciation, pattern, hideTranslation, resetKey, onSpeak, children }: {
  text: string; translation: string; pronunciation?: string; pattern?: string;
  hideTranslation?: boolean; resetKey: string; onSpeak: () => void; children?: ReactNode;
}) {
  return <View style={s.sentenceCard}>
    <Pressable accessibilityRole="button" accessibilityLabel={`پخش نمونهٔ صوتی جمله: ${text}`} accessibilityHint="فقط نمونهٔ گفتاری پخش می‌شود؛ میکروفن فعال نیست." style={s.soundButton} onPress={onSpeak}><Volume2 size={25} color={Colors.onColor} /></Pressable>
    {children}<Text style={s.english}>{text}</Text><Text style={s.pronunciation}>{pronunciation ?? ''}</Text><View style={s.divider} />
    {hideTranslation ? <RevealText text={translation} style={s.persian} resetKey={resetKey} /> : <Text keepColor style={s.persian}>{translation}</Text>}
    {pattern ? <View style={s.pattern}><Text style={s.patternLabel}>الگو</Text><Text style={s.patternEnglish}>{pattern}</Text></View> : null}
  </View>;
}
export function CourseLessonFooter({ disabled = false, previousLabel, previousDisabled = false, onPrevious, onNext, nextLabel, last = false, children }: {
  disabled?: boolean; previousLabel?: string; previousDisabled?: boolean; onPrevious?: () => void; onNext: () => void; nextLabel: string; last?: boolean; children?: ReactNode;
}) {
  return <View style={s.footer}>{children}<View style={s.footerButtons}>
    {previousLabel && <Pressable accessibilityRole="button" accessibilityLabel={previousLabel} accessibilityState={{ disabled: disabled || previousDisabled }} disabled={disabled || previousDisabled} onPress={onPrevious} style={[s.previousButton, (disabled || previousDisabled) && { opacity: .45 }]}><Text style={s.secondaryControlText}>{previousLabel === 'جملهٔ قبلی' ? 'جمله قبلی' : previousLabel}</Text></Pressable>}
    <Pressable accessibilityRole="button" accessibilityLabel={nextLabel} accessibilityState={{ disabled }} disabled={disabled} style={[s.nextButton, disabled && { opacity: .45 }]} onPress={onNext}><Text style={s.nextText}>{nextLabel}</Text>{last ? <Check size={20} color={Colors.onColor} /> : <ChevronLeft size={20} color={Colors.onColor} />}</Pressable>
  </View></View>;
}
