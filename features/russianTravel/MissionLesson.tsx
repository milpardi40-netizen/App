import React, { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { LocalizedText as Text } from '@/components/LocalizedText';
import { TRAVEL_ALPHABET, type TravelLesson } from '@/lib/russianTravel/content';
import { travelPageLabel } from '@/lib/russianTravel/pageLinks';
import { MISSION_STAGES, builderParts, builderTray, missionChoices, missionGroupFor, missionTargets, travelMissionFor } from '@/lib/russianTravel/missions';
import { finishTravelMission, missionBuiltCorrect, missionCanAdvance, missionCanFinish, missionMistake, newMissionSession, newTravelSession, restartTravelMission, type MissionSession, type TravelProgress } from '@/lib/russianTravel/state';
import { Button, Phrase, Track, s, type TravelSpeak } from './TravelUI';

export default function MissionLesson({ lesson, previous, progress, commit, disabled, speak, stop, onNext }: {
  lesson: TravelLesson; previous?: TravelLesson; progress: TravelProgress;
  commit: (next: TravelProgress) => Promise<boolean>; disabled: boolean; speak: TravelSpeak; stop: () => void; onNext: () => void;
}) {
  const session = progress.lessons[lesson.id] ?? newTravelSession();
  const mission = session.mission ?? newMissionSession(session);
  const scene = travelMissionFor(lesson.id);
  const [recallRevealed, setRecallRevealed] = useState(false);
  const [showExtra, setShowExtra] = useState(false);
  const [showTranslation, setShowTranslation] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [justFinished, setJustFinished] = useState(false);
  const readonly = disabled || !!mission.completedAt;
  const update = (next: MissionSession) => commit({ ...progress, lessons: { ...progress.lessons, [lesson.id]: { ...session, mission: next } } });
  const patch = (value: Partial<MissionSession>) => void update({ ...mission, ...value });
  const move = (stage: number) => { stop(); setFeedback(''); setShowTranslation(false); void update({ ...mission, stage, furthest: Math.max(mission.furthest, stage) }); };
  const targets = missionTargets(lesson);
  const recallIndex = mission.mistakes[0] ?? lesson.answer;
  const target = lesson.phrases[lesson.answer];
  const parts = builderParts(target.ru);
  const builtText = mission.built.map(i => parts.parts[i]).join(parts.joiner);
  const choose = (kind: 'listening' | 'role' | 'transfer', value: number) => {
    const correct = kind === 'listening' ? lesson.answer : kind === 'role' ? scene.replies[mission.roleTurn] : scene.transfer.reply;
    const next = value === correct ? mission : missionMistake(mission, correct);
    setFeedback(value === correct ? 'درست است؛ به کاربرد همین پاسخ در موقعیت توجه کن.' : 'هنوز مناسب نیست؛ معنی و موقعیت را دوباره بررسی کن و تلاش کن.');
    if (kind === 'listening') patchWith(next, { listeningAnswer: value });
    else if (kind === 'transfer') patchWith(next, { transferAnswer: value });
    else { const answers: [number | null, number | null] = [...next.roleAnswers]; answers[mission.roleTurn] = value; patchWith(next, { roleAnswers: answers }); }
  };
  const patchWith = (base: MissionSession, value: Partial<MissionSession>) => void update({ ...base, ...value });
  const choiceButtons = (kind: 'listening' | 'role' | 'transfer', correct: number, selected: number | null, seed: number) =>
    missionChoices(lesson, correct, seed).map(index => <Button key={index} title={kind === 'listening' ? lesson.phrases[index].fa : lesson.phrases[index].ru} secondary selected={selected === index} disabled={readonly} onPress={() => choose(kind, index)} />);
  return <View style={s.card}>
    <Text style={s.eyebrow}>{missionGroupFor(lesson.id)?.title} · مأموریت {lesson.supplemental ? 'مکمل' : 'سفر'}</Text>
    <Text style={s.heading}>{lesson.title}</Text>
    <Text style={s.small}>{MISSION_STAGES[mission.stage]} · گام {mission.stage + 1} از ۸</Text>
    <Track value={(mission.stage + 1) / 8} />
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 7 }}>
      {MISSION_STAGES.map((label, index) => <Button key={label} title={`${index + 1}. ${label}`} secondary selected={mission.stage === index} disabled={disabled || index > mission.furthest} onPress={() => move(index)} />)}
    </ScrollView>
    {!!session.completedAt && !mission.completedAt && <Text style={s.small}>سابقه و موعد مرور قبلی حفظ شده‌اند؛ تمرین‌های مدل تازه جداگانه ثبت می‌شوند.</Text>}
    {!!mission.completedAt && <Text style={s.success}>این دورِ مأموریت ثبت شده است؛ برای تمرین دوباره از دکمهٔ شروع دوباره استفاده کن.</Text>}
    <Button title="شروع دوبارهٔ همین مأموریت" secondary disabled={disabled} onPress={() => { stop(); setFeedback(''); setRecallRevealed(false); setJustFinished(false); void commit(restartTravelMission(progress, lesson.id)); }} />

    {mission.stage === 0 && <>
      <Text style={s.badge}>هدف: در پایان بتوانی در این موقعیت پاسخ مناسب بدهی.</Text>
      <Text style={s.heading}>چه کاری می‌خواهی انجام بدهی؟</Text><Text style={s.body}>{lesson.situation}</Text>
      <Text style={s.body}>{lesson.prompt}</Text>
      <Text style={s.small}>پاسخ را هنوز لازم نیست بدانی؛ قدم‌به‌قدم آماده‌اش می‌کنیم. این سناریو تمرین زبان است، نه وعدهٔ خدمت یا راهنمای روز سفر.</Text>
      {previous && <View style={s.phrase}><Text style={s.small}>پل به مأموریت قبل: {previous.title}</Text><Phrase phrase={previous.phrases[previous.answer]} speak={speak} /></View>}
    </>}
    {mission.stage === 1 && <>
      <Text style={s.heading}>عبارت‌های کلیدی را آماده کن</Text>
      <Text style={s.body}>بشنو، مکث کن و تکرار کن. همین عبارت‌ها در نقش‌آفرینی و موقعیت تازه برمی‌گردند؛ لازم نیست همهٔ واژه‌های مکمل را یک‌جا حفظ کنی.</Text>
      {targets.map(i => <Phrase key={i} phrase={lesson.phrases[i]} speak={speak} />)}
      {lesson.id === 'rt-alphabet' && <Text style={s.ru}>{TRAVEL_ALPHABET}</Text>}
    </>}
    {mission.stage === 2 && <>
      <Text style={s.heading}>بشنو؛ چه منظوری دارد؟</Text>
      <Text style={s.body}>عبارت را پخش کن و معنی مناسب را انتخاب کن. متن روسی تا انتخاب پاسخ پنهان است.</Text>
      <View style={s.row}><Button title="پخش عبارت شنیداری" onPress={() => speak(target.ru)} /><Button title="پخش آهستهٔ عبارت شنیداری" secondary onPress={() => speak(target.ru, true)} /></View>
      <Button title="صدا در دسترس نیست؛ تمرین متنی" secondary disabled={readonly} onPress={() => patch({ listeningMode: 'text' })} />
      {(mission.listeningMode === 'text' || mission.listeningAnswer !== null) && <Text style={s.ru}>{target.ru}</Text>}
      {mission.listeningMode === 'text' && <Text style={s.small}>این فعالیت به‌عنوان تمرین متنی ثبت می‌شود؛ نه موفقیت در شنیدن.</Text>}
      {choiceButtons('listening', lesson.answer, mission.listeningAnswer, 0)}
      {mission.listeningAnswer !== null && <Text style={s.small}>{target.ru} — {target.fa}</Text>}
    </>}
    {mission.stage === 3 && <>
      <Text style={s.heading}>چرا این جمله را اینجا می‌گوییم؟</Text><Text style={s.body}>{lesson.note}</Text>
      <Text style={s.small}>نمونهٔ کوتاه را با دو نقش بخوان؛ معنی و لحن را با موقعیت ارتباط بده.</Text>
      {lesson.dialogue.map((p, i) => <Phrase key={i} phrase={p} speak={speak} />)}
      <Button title={showExtra ? 'بستن عبارت‌ها و واژه‌های کامل' : 'دیدن همهٔ عبارت‌ها و واژه‌های این درس'} secondary onPress={() => setShowExtra(v => !v)} />
      {showExtra && lesson.phrases.map(p => <Phrase key={p.ru} phrase={p} speak={speak} />)}
      <Text style={s.small}>پیوند موضوعی کتاب: صفحات چاپی {travelPageLabel(lesson.sourcePages)}؛ محتوای تمرین تألیفی است.</Text>
    </>}
    {mission.stage === 4 && <>
      <Text style={s.heading}>{parts.joiner ? 'جمله را خودت بساز' : 'واژه را خودت بساز'}</Text>
      <Text style={s.body}>{target.fa}</Text><Text style={s.small}>قطعه‌ها را به ترتیب انتخاب کن. جای قطعهٔ تکراری با شماره مشخص می‌شود.</Text>
      <View style={s.phrase}><Text style={s.ru}>{builtText || '…'}</Text></View>
      <View style={s.row}>{builderTray(lesson).map(i => <Button key={i} title={`قطعه ${i + 1}: ${parts.parts[i]}`} secondary disabled={readonly || mission.built.includes(i)} onPress={() => { setFeedback(''); patch({ built: [...mission.built, i], builderAccepted: false }); }} />)}</View>
      <View style={s.row}><Button title="برداشتن قطعهٔ آخر" secondary disabled={readonly || !mission.built.length} onPress={() => patch({ built: mission.built.slice(0, -1), builderAccepted: false })} />
        <Button title="پاک‌کردن چیدمان" secondary disabled={readonly || !mission.built.length} onPress={() => patch({ built: [], builderAccepted: false })} /></View>
      <Button title="بررسی ساختهٔ من" disabled={readonly || !mission.built.length} onPress={() => {
        const correct = missionBuiltCorrect(lesson.id, mission);
        setFeedback(correct ? 'ساخت درست است. یک بار با صدای بلند بخوان و با نمونه مقایسه کن.' : 'ترتیب هنوز درست نیست؛ دوباره بساز یا الگو را ببین.');
        patchWith(correct ? mission : missionMistake(mission, lesson.answer), { builderAccepted: correct });
      }} />
      <Button title="برای ساختن راهنمایی می‌خواهم" secondary disabled={readonly} onPress={() => patchWith(missionMistake(mission, lesson.answer), { builderHint: true })} />
      {mission.builderHint && <Phrase phrase={target} speak={speak} />}
      {mission.builderAccepted && <Text style={s.success}>ساخت درست ثبت شد.</Text>}
    </>}
    {mission.stage === 5 && <>
      <Text style={s.heading}>حالا نوبت توست</Text><Text style={s.badge}>گفت‌وگوی هدایت‌شده · نوبت {mission.roleTurn + 1} از ۲</Text>
      <Text style={s.small}>نقش مسافر را بگیر. پاسخ را ابتدا خودت بگو؛ سپس گزینهٔ مناسب را انتخاب کن. این ارزیابی آزادِ گفتار یا تلفظ نیست.</Text>
      {mission.roleTurn === 1 && <View style={s.phrase}><Text style={s.small}>نوبت قبل</Text><Text style={s.ru}>{scene.partner[0].ru}</Text><Text style={s.ru}>{lesson.phrases[scene.replies[0]].ru}</Text></View>}
      <Text style={s.badge}>منظور تو: {lesson.phrases[scene.replies[mission.roleTurn]].fa}</Text>
      <Text style={s.ru}>{scene.partner[mission.roleTurn].ru}</Text>
      <Button title="شنیدن طرف مقابل" secondary onPress={() => speak(scene.partner[mission.roleTurn].ru)} />
      <Button title={showTranslation ? 'پنهان‌کردن راهنمای فارسی' : 'راهنمای فارسی طرف مقابل'} secondary onPress={() => setShowTranslation(v => !v)} />
      {showTranslation && <Text style={s.body}>{scene.partner[mission.roleTurn].fa}</Text>}
      {choiceButtons('role', scene.replies[mission.roleTurn], mission.roleAnswers[mission.roleTurn], mission.roleTurn + 1)}
      {mission.roleAnswers[mission.roleTurn] !== null && <Text style={s.small}>پاسخ متناسب: {lesson.phrases[scene.replies[mission.roleTurn]].fa}</Text>}
      {mission.roleTurn === 0 && mission.roleAnswers[0] === scene.replies[0] && <Button title="نوبت دوم گفت‌وگو" disabled={disabled} onPress={() => { stop(); setFeedback(''); setShowTranslation(false); patch({ roleTurn: 1 }); }} />}
      {mission.roleAnswers.every((n, i) => n === scene.replies[i]) && <Text style={s.success}>هر دو نوبت گفت‌وگو تمرین شد.</Text>}
    </>}
    {mission.stage === 6 && <>
      <Text style={s.heading}>همان مهارت؛ یک موقعیت تازه</Text><Text style={s.body}>{scene.transfer.situation}</Text>
      <Phrase phrase={scene.transfer.partner} speak={speak} />
      <Text style={s.small}>بدون برگشتن به نمونه، پاسخ مناسب را انتخاب کن؛ این مرحله فقط تکرار همان سؤال قبلی نیست.</Text>
      {choiceButtons('transfer', scene.transfer.reply, mission.transferAnswer, 4)}
      {mission.transferAnswer !== null && <Text style={s.small}>عبارتِ متناسب با این موقعیت: {lesson.phrases[scene.transfer.reply].fa}</Text>}
    </>}
    {mission.stage === 7 && <>
      <Text style={s.heading}>بدون نگاه‌کردن بازیابی کن</Text>
      <Text style={s.body}>{lesson.phrases[recallIndex].fa}</Text>
      <Button title="نمایش پاسخ مرور" secondary onPress={() => setRecallRevealed(true)} />
      {recallRevealed && <><Phrase phrase={lesson.phrases[recallIndex]} speak={speak} />
        <Button title={mission.recalled ? 'مقایسهٔ پاسخ ثبت شد' : 'پاسخم را با نمونه مقایسه کردم'} secondary disabled={readonly || mission.recalled} onPress={() => patch({ recalled: true })} /></>}
      <View style={s.phrase}><Text style={s.small}>{mission.listeningMode === 'text' ? 'تمرین درک با متن جایگزین' : 'فعالیت درک شنیداری با پاسخ انتخابی'} · جمله‌سازی · دو نوبت نقش‌آفرینی · موقعیت تازه</Text>
        <Text style={s.small}>اشتباه‌ها و استفاده از راهنما، مرور نزدیک‌تر ایجاد می‌کنند. تکمیل، ثبت تمرین است نه گواهی تسلط یا صحت تلفظ.</Text></View>
      <Button title="ثبت پایان مأموریت" disabled={disabled || !!mission.completedAt || !missionCanFinish(lesson.id, mission)} onPress={() => {
        stop(); void commit(finishTravelMission(progress, lesson.id, Date.now())).then(ok => { if (ok) setJustFinished(true); });
      }} />
      {(justFinished || !!mission.completedAt) && <><Text accessibilityLiveRegion="polite" style={s.success}>مأموریت ذخیره شد. موارد دشوار در مرور امروز می‌مانند؛ پیشرفت دورهٔ اصلی تغییری نکرد.</Text><Button title="مأموریت بعدی" onPress={onNext} /></>}
      {!missionCanFinish(lesson.id, mission) && <Text style={s.small}>برای ثبت، درک، ساختن، هر دو نوبت گفت‌وگو، موقعیت تازه و مقایسهٔ مرور باید انجام شده باشند.</Text>}
    </>}
    {!!feedback && <Text accessibilityLiveRegion="polite" style={s.body}>{feedback}</Text>}
    <View style={s.rule} /><View style={s.row}>
      {mission.stage > 0 && <Button title="گام قبل" secondary disabled={disabled} onPress={() => move(mission.stage - 1)} />}
      {mission.stage < 7 && <Button title="ادامه" disabled={disabled || !missionCanAdvance(lesson.id, mission)} onPress={() => move(mission.stage + 1)} />}
    </View>
  </View>;
}
