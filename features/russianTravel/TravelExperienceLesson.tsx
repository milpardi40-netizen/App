import React, { useEffect, useRef, useState } from 'react';
import { Modal, Pressable, ScrollView, View } from 'react-native';
import { ArrowLeft, ArrowRight, BookOpen, Check, CheckCircle2, Play, RotateCcw, Square, Volume2, X } from 'lucide-react-native';
import { LocalizedText as Text } from '@/components/LocalizedText';
import SpeakCheck from '@/components/SpeakCheck';
import { toPersianDigits as fa } from '@/lib/format';
import { EXPERIENCE_STEPS, experienceCanFinish, newExperienceSession, TRAVEL_EXPERIENCES, type ExperienceSession, type TravelExperience } from '@/lib/russianTravel/experience';
import { finishTravelExperience, newTravelSession, restartTravelExperience, type TravelProgress } from '@/lib/russianTravel/state';
import type { TravelPhrase } from '@/lib/russianTravel/content';
import type { TravelSpeak } from './TravelUI';
import { C, x } from './ExperienceStyles';
import { useTravelAutoMic } from './useTravelAutoMic';
import { useSpeakAutoAdvance } from '@/lib/useSpeakAutoAdvance';
import { TravelScene, TravelTypography } from './TravelScene';

export type ExperienceLessonProps = {
 lesson:TravelExperience; progress:TravelProgress; commit:(p:TravelProgress)=>Promise<boolean>; ready:boolean; disabled:boolean;
 error:string; speechError:string; playing:boolean; active:boolean; reload:()=>void; speak:TravelSpeak; stop:()=>void; onBack:()=>void; onNext:()=>void;
};
function ExperienceLesson({lesson,progress,commit,ready,disabled,error,speechError,playing,active,reload,speak,stop,onBack,onNext}:ExperienceLessonProps) {
 const old=progress.lessons[lesson.id]??newTravelSession();
 const session=old.experience??newExperienceSession();
 const {phase,task}=session;
 const guide=lesson.guide[task];
 const [dialogueIndex,setDialogueIndex]=useState(0);
 const [focusedWord,setFocusedWord]=useState<TravelPhrase|null>(null);
 const [sheet,setSheet]=useState<TravelPhrase|null>(null);
 const [revealed,setRevealed]=useState<number[]>([]);
 const [tokens,setTokens]=useState<number[]>([]);
 const [mode,setMode]=useState<'choice'|'speech'>('speech');
 const [learningMic,setLearningMic]=useState(true);
 const [selected,setSelected]=useState<number|null>(null);
 const [finalWrong,setFinalWrong]=useState(false);
 const [playingLine,setPlayingLine]=useState<number|null>(null);
 const [sequence,setSequence]=useState(false);
 const scroll=useRef<ScrollView>(null),run=useRef(0);
 const patch=(value:Partial<ExperienceSession>)=>commit({...progress,lessons:{...progress.lessons,[lesson.id]:{...old,experience:{...session,...value}}}});
 const halt=()=>{run.current++;handoff.cancel();speechAdvance.cancel();stop();setPlayingLine(null);setSequence(false);};
 const learningText=focusedWord?.ru??lesson.dialogue[dialogueIndex].ru;
 const speechTarget=phase===2?lesson.challenge.target:learningText;
 const handoff=useTravelAutoMic({text:speechTarget,enabled:ready&&active&&!sheet&&!sequence&&((phase===0&&learningMic)||(phase===2&&mode==='speech'&&!session.response)),speak,stop});
 const speechAdvance=useSpeakAutoAdvance(`${lesson.id}:${phase}:${speechTarget}:${active}:${!!sheet}:${learningMic}`);
 useEffect(()=>{run.current++;setPlayingLine(null);setSequence(false);setTokens([]);setSelected(null);setFinalWrong(false);scroll.current?.scrollTo({y:0,animated:false});},[phase,task,active,stop,handoff.foreground]);
 useEffect(()=>()=>{run.current++;},[]);
 const playLine=(i:number)=>{halt();setFocusedWord(null);setDialogueIndex(i);if(!learningMic)speak(lesson.dialogue[i].ru);else if(learningText===lesson.dialogue[i].ru)handoff.replay();};
 const playAll=()=>{halt();setSequence(true);};
 useEffect(()=>{if(!sequence||!active||!ready)return;const n=run.current;const play=(i:number)=>{if(n!==run.current)return;if(i>=lesson.dialogue.length){setSequence(false);setPlayingLine(null);return;}setPlayingLine(i);setDialogueIndex(i);setFocusedWord(null);speak(lesson.dialogue[i].ru,false,()=>{if(n===run.current)play(i+1);});};play(0);return()=>{run.current++;};},[sequence,active,ready]);
 const go=(next:number)=>{halt();void patch({phase:next});};
 const answer=async(value:number)=>{
  if(disabled||session.completedAt)return;
  const answers=[...session.answers];answers[task]=value;
  await patch({answers,attempts:Math.min(session.attempts+1,100000),difficult:value===guide.correct?session.difficult:[...new Set([...session.difficult,task])]});
 };
 const finish=()=>{halt();if(session.completedAt){void patch({phase:3});return;}void commit(finishTravelExperience({...progress,lessons:{...progress.lessons,[lesson.id]:{...old,experience:session}}},lesson.id,Date.now()));};
 const correct=session.answers[task]===guide.correct;
 const finalReady=experienceCanFinish(lesson.id,session);
 const nextLabel=phase===0?'حالا با هم تمرین کنیم':phase===1?(task<2?'تمرین بعدی':'حالا نوبت توست'):'دریافت کارت همراه';
 const advance=()=>{if(phase===0)go(1);else if(phase===1){if(task<2){halt();void patch({task:task+1});}else go(2);}else finish();};
 const back=()=>{if(phase===1&&task>0){halt();void patch({task:task-1});}else if(phase>0)go(phase-1);else{halt();onBack();}};
 const watched=lesson.dialogue[dialogueIndex];
 const onWord=(phrase:TravelPhrase)=>{halt();setFocusedWord(phrase);if(!learningMic)speak(phrase.ru);else if(learningText===phrase.ru)handoff.replay();};
 return <View style={x.root}>
  <ScrollView ref={scroll} style={x.scroll} contentContainerStyle={x.page} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
   <View style={x.nav}><View style={x.grow}><Text style={x.eyebrow}>روسی در سفر / تجربهٔ {fa(lesson.number)}</Text><Text style={x.heading}>{lesson.title}</Text></View><Pressable accessibilityRole="button" accessibilityLabel="بازگشت به فهرست سفر" style={x.iconButton} onPress={()=>{halt();onBack();}}><ArrowRight size={21} color={C.ink}/></Pressable></View>
   {phase<3&&<View accessibilityRole="tablist" style={x.tabs}>{EXPERIENCE_STEPS.map((name,i)=><Pressable accessibilityRole="tab" accessibilityLabel={name} accessibilityState={{selected:i===phase,disabled:disabled||i>phase}} disabled={disabled||i>phase} key={name} style={[x.tab,i===phase&&x.tabActive]} onPress={()=>go(i)}><Text style={[x.tabText,i===phase&&x.tabSelected]}>{fa(i+1)} · {name}</Text></Pressable>)}</View>}
   {!!error&&<View style={x.card}><Text accessibilityRole="alert" style={x.error}>{error}</Text>{!ready&&<Action label="تلاش دوباره برای خواندن پیشرفت" onPress={reload}/>}</View>}
   {!ready&&!error&&<Text style={x.sub}>در حال بازیابی تجربهٔ سفر…</Text>}
   {!!speechError&&<Text accessibilityLiveRegion="polite" style={x.error}>{speechError}</Text>}
   {playing&&phase!==0&&<Pressable accessibilityRole="button" accessibilityLabel="توقف صدا" onPress={halt} style={x.secondary}><View style={x.row}><Square size={15} color={C.ink}/><Text style={x.label}>توقف صدا</Text></View></Pressable>}
   {ready&&active&&<>
    {phase===0&&<>
     <View style={x.stageLine}><Text style={[x.helperText,x.grow]}>{lesson.place} · یک برخورد کوتاه</Text><Pressable accessibilityRole="button" accessibilityLabel={playing?'توقف صدا':'پخش کامل گفت‌وگو'} onPress={playing?halt:playAll} style={x.audio}><View style={x.row}>{playing?<Square size={13} color={C.teal}/>:<Play size={13} color={C.teal}/>}<Text style={x.tiny}>{playing?'توقف':'بشنو'}</Text></View></Pressable></View>
     <TravelScene kind={lesson.sceneKind} onLandmark={lesson.number===1?()=>onWord(lesson.words[0]):undefined} text={focusedWord?.ru??watched.ru} translation={focusedWord?focusedWord.fa:revealed.includes(dialogueIndex)?watched.fa:'برای دیدن معنی، حباب را لمس کن'} role={focusedWord?'عبارت انتخابی':lesson.roles[dialogueIndex]} onSpeak={()=>handoff.replay(false,true)} speakLabel={`شنیدن پیام ${dialogueIndex+1}`} onReveal={()=>focusedWord?setSheet(focusedWord):setRevealed(v=>v.includes(dialogueIndex)?v.filter(n=>n!==dialogueIndex):[...v,dialogueIndex])} revealLabel={`معنی پیام ${dialogueIndex+1}`}/>
     <View style={x.stageLine}><Text style={[x.helperText,x.grow]}>{learningMic?(handoff.micReady?'حالا بگو؛ میکروفن آماده است.':'اول نمونه، بعد نوبت توست؛ میکروفن خودکار.'):'تمرین بدون میکروفن'}</Text><Pressable accessibilityRole="button" accessibilityLabel={learningMic?'ادامه بدون میکروفن':'فعال‌کردن میکروفن خودکار'} style={x.inlineHelp} onPress={()=>{halt();setLearningMic(v=>!v);}}><Text style={[x.helperText,x.grow]}>{learningMic?'بدون میکروفن':'با میکروفن'}</Text></Pressable></View>
     {handoff.failed&&<Text accessibilityRole="alert" style={x.error}>نمونه پخش نشد؛ میکروفن خودکار باز نشد. دوباره پخش کن یا بدون میکروفن ادامه بده.</Text>}
     {handoff.micReady&&learningMic&&active&&!sheet&&<SpeakCheck key={`learn:${speechTarget}`} compact text={speechTarget} locale="ru-RU" autoStart={handoff.micReady} recordActivity={false} onResult={result=>speechAdvance.scheduleOnPass(result,()=>{if(focusedWord){const next=lesson.words[lesson.words.findIndex(w=>w.ru===focusedWord.ru)+1];if(next)onWord(next);}else if(dialogueIndex<lesson.dialogue.length-1)playLine(dialogueIndex+1);else go(1);})}/>}
     <View style={x.speechPager}>{lesson.dialogue.map((_,i)=><Pressable key={i} accessibilityRole="button" accessibilityLabel={`نمایش نوبت ${i+1}`} accessibilityState={{selected:dialogueIndex===i&&!focusedWord}} style={[x.pagerButton,dialogueIndex===i&&!focusedWord&&x.pagerActive]} onPress={()=>playLine(i)}><Text style={x.label}>{lesson.roles[i]}</Text></Pressable>)}</View>
     <Text style={x.sub}>{lesson.scene}</Text>
     <View style={x.section}><View style={x.stageLine}><Text style={x.label}>{lesson.number===1?'تابلوها و واژه‌ها را لمس کن':'عبارت‌های این موقعیت را لمس کن'}</Text>{focusedWord&&<Pressable accessibilityRole="button" accessibilityLabel="جزئیات عبارت انتخابی" style={x.inlineHelp} onPress={()=>{halt();setSheet(focusedWord);}}><Text style={x.helperText}>معنی و نکته ↗</Text></Pressable>}</View><View style={x.words}>{lesson.words.map((phrase,i)=><Pressable key={i} accessibilityRole="button" accessibilityLabel={`یادگیری عبارت: ${phrase.ru}`} accessibilityState={{selected:focusedWord?.ru===phrase.ru}} style={[x.wordChip,focusedWord?.ru===phrase.ru&&x.wordChipActive]} onPress={()=>onWord(phrase)}><Text keepColor noFontBump style={[x.wordRu,{flexShrink:1}]}>{phrase.ru}</Text></Pressable>)}</View></View>
    </>}
    {phase===1&&<>
     <View style={x.stageLine}><Text style={x.label}>این بار، تو همراهی کن.</Text><Text style={x.helperText}>تمرین {fa(task+1)} از ۳</Text></View>
     <View style={x.rail}>{lesson.guide.map((_,i)=><View key={i} style={[x.railPiece,session.answers[i]===lesson.guide[i].correct&&x.railDone]}/>)}</View>
     <TravelScene kind={lesson.sceneKind} compact success={correct} text={correct?(guide.kind==='build'?(guide.target??lesson.dialogue[0].ru):guide.options[guide.correct]):guide.audio??guide.prompt} translation={correct?guide.explanation:guide.audio?'بشنو؛ معنی را از پایین انتخاب کن.':undefined} role={correct?'پاسخ تو در موقعیت':guide.kind==='build'?'نوبت تو · عبارت را بساز':guide.audio?'نمونهٔ شنیداری':'راهنمای موقعیت'} onSpeak={guide.audio?()=>{halt();speak(guide.audio!);}:undefined} speakLabel="شنیدن نمونهٔ تمرین"/>
     {guide.audio&&<View style={x.stageLine}><Text style={x.helperText}>بشنو و معنی را پیدا کن.</Text><Pressable accessibilityRole="button" accessibilityLabel="دیدن متن نمونه" style={x.inlineHelp} onPress={()=>{halt();setSheet({ru:guide.audio!,fa:lesson.words.find(w=>w.ru===guide.audio)?.fa??lesson.dialogue.find(w=>w.ru===guide.audio)?.fa??guide.explanation});}}><Text style={x.helperText}>بدون صدا؟ متن نمونه ↗</Text></Pressable></View>}
     <View style={x.section}>
      {guide.kind==='build'?<><View style={x.tokenArea}><Text keepColor style={x.ru}>{correct?(guide.target??lesson.dialogue[0].ru):tokens.length?tokens.map(i=>guide.options[i]).join(' '):'…'}</Text></View><View style={x.tokens}>{guide.options.map((word,i)=><Pressable key={i} accessibilityRole="button" accessibilityLabel={`قطعه: ${word}`} disabled={disabled||correct||tokens.includes(i)} style={[x.token,(tokens.includes(i)||correct)&&x.dim]} onPress={()=>setTokens(v=>[...v,i])}><Text keepColor style={x.wordRu}>{word}</Text></Pressable>)}</View><View style={x.row}><View style={x.grow}><Action secondary label="پاک‌کردن چیدمان" disabled={disabled||correct} onPress={()=>setTokens([])}/></View><View style={x.grow}><Action label="بررسی عبارت" disabled={disabled||correct||!tokens.length} onPress={()=>void answer(tokens.map(i=>guide.options[i]).join(' ')===(guide.target??lesson.dialogue[0].ru)?guide.correct:(guide.correct+1)%guide.options.length)}/></View></View></>:guide.options.map((option,i)=><Choice key={i} label={option} index={i} selected={session.answers[task]===i} disabled={disabled||correct} onPress={()=>void answer(i)}/>)}
      {session.answers[task]!==null&&<Text accessibilityLiveRegion="polite" style={correct?x.feedbackText:x.error}>{correct?'درست انتخاب کردی.':'هنوز نه؛ یک بار دیگر امتحان کن.'}</Text>}
      <Pressable accessibilityRole="button" accessibilityLabel="نگاهی به عبارت‌های درس" style={x.inlineHelp} onPress={()=>{halt();setSheet(lesson.dialogue[0]);}}><Text style={x.helperText}>نیاز به راهنما داری؟ عبارت‌ها را ببین ↗</Text></Pressable>
     </View>
    </>}
    {phase===2&&<>
     <View style={x.stageLine}><Text style={x.label}>حالا تو مسافری.</Text><Text style={x.helperText}>نوبت توست</Text></View>
     <TravelScene kind={lesson.sceneKind} success={!!session.response} text={session.response?lesson.challenge.target:lesson.challenge.cueRu??'…'} translation={session.response?[...lesson.dialogue,...lesson.words].find(d=>d.ru===lesson.challenge.target)?.fa:lesson.challenge.cue} role={session.response?'تو · مسافر':lesson.challenge.cueRu?'طرف مقابل':'طرف مقابل منتظر توست'} onSpeak={!!session.response?()=>speak(lesson.challenge.target):()=>handoff.replay(false,true)} speakLabel={session.response?'شنیدن پاسخ من':'شنیدن طرف مقابل'}/>
     <Text style={x.prompt}>{lesson.challenge.prompt}</Text>
     <View style={x.modeSwitch}>{(['choice','speech'] as const).map(v=><Pressable accessibilityRole="button" accessibilityLabel={v==='choice'?'پاسخ با انتخاب':'پاسخ با صدا'} accessibilityState={{selected:mode===v}} key={v} style={[x.mode,mode===v&&x.modeActive]} onPress={()=>{halt();setMode(v);}}><Text style={x.label}>{v==='choice'?'انتخاب عبارت':'پاسخ با صدا'}</Text></Pressable>)}</View>
     <View style={x.section}>
      {mode==='choice'?<>{lesson.challenge.options.map((option,i)=><Choice key={i} label={option} index={i} selected={selected===i||session.response==='choice'&&i===lesson.challenge.correct} disabled={disabled||!!session.response} onPress={()=>{setSelected(i);const ok=i===lesson.challenge.correct;setFinalWrong(!ok);void patch({response:ok?'choice':null,attempts:Math.min(session.attempts+1,100000),difficult:ok?session.difficult:[...new Set([...session.difficult,3])]});}}/>)}</>:<><Text style={x.helperText}>بعد از نمونه، میکروفن خودکار روشن می‌شود؛ بار اول اجازهٔ دستگاه لازم است. تشخیص گفتار، تأیید تخصصی تلفظ نیست.</Text>{handoff.failed&&<Text accessibilityRole="alert" style={x.error}>نمونه پخش نشد؛ دوباره پخش کن یا پاسخ با انتخاب را بزن.</Text>}{handoff.micReady&&active&&!sheet&&!session.response&&<SpeakCheck key={`${lesson.id}:challenge`} text={lesson.challenge.target} locale="ru-RU" autoStart={handoff.micReady} recordActivity={false} onResult={result=>{void patch({score:result.score,response:result.score>=70?'speech':null,attempts:Math.min(session.attempts+1,100000),difficult:result.score>=70?session.difficult:[...new Set([...session.difficult,3])]});}}/>}</>}
      {finalWrong&&!session.response&&<Text accessibilityLiveRegion="polite" style={x.error}>این عبارت با موقعیت هماهنگ نیست. دوباره انتخاب کن یا به نمونه نگاه کن.</Text>}
      {!!session.response&&<Text accessibilityLiveRegion="polite" style={x.feedbackText}>{session.response==='speech'?'پاسخت با نمونه تطبیق داشت.':'پاسخ مناسب را انتخاب کردی.'}</Text>}
      <Pressable accessibilityRole="button" accessibilityLabel="کمک؛ دیدن نمونه" style={x.inlineHelp} onPress={()=>{halt();setSheet({ru:lesson.challenge.target,fa:[...lesson.dialogue,...lesson.words].find(d=>d.ru===lesson.challenge.target)?.fa??''});}}><Text style={x.helperText}>کمک؛ دیدن نمونه ↗</Text></Pressable>
     </View>
    </>}
    {phase===3&&<>
     <View style={x.section}><View style={x.row}><CheckCircle2 size={27} color={C.teal}/><Text style={x.eyebrow}>تجربهٔ {fa(lesson.number)} ثبت شد</Text></View><Text style={x.title}>این کارت، همراه توست.</Text><Text style={x.sub}>تمرین این درس: {lesson.outcome}</Text></View>
     <View style={x.ticket}><View style={x.ticketTop}><View style={[x.row,x.spread]}><Text style={x.eyebrow}>کارت همراه سفر</Text><BookOpen size={23} color={C.teal}/></View><Text style={x.heading}>{lesson.title}</Text>{lesson.dialogue.map((line,i)=><Pressable accessibilityRole="button" accessibilityLabel={`پخش کارت: ${line.ru}`} key={i} onPress={()=>speak(line.ru)}><View style={x.row}><Volume2 size={17} color={C.teal}/><Text keepColor style={[x.wordRu,x.grow]}>{line.ru}</Text></View><Text style={x.sub}>{line.fa}</Text></Pressable>)}</View><View style={x.ticketBottom}><View style={[x.row,x.spread]}><Text style={x.label}>فهم عبارت‌ها</Text><Text style={x.sub}>۳ تمرین پاسخ‌داده‌شده</Text></View><View style={[x.row,x.spread]}><Text style={x.label}>پاسخ‌دادن در موقعیت</Text><Text style={x.sub}>{session.response==='speech'?'با تشخیص گفتار دستگاه':'با انتخاب عبارت'}</Text></View><Text style={x.tiny}>{session.difficult.length?'بخش‌های دشوار برای مرور علامت‌گذاری شدند.':'می‌توانی عبارت‌ها را هر زمان دوباره بشنوی.'} پایان درس به معنی گواهی تسلط نیست.</Text></View></View>
     <Action secondary label="تمرین دوبارهٔ این تجربه" icon={<RotateCcw size={17} color={C.ink}/>} disabled={disabled} onPress={()=>{halt();void commit(restartTravelExperience(progress,lesson.id));}}/>
    </>}
   </>}
   {phase===3&&<Text style={x.helperText}>محتوای مستقل · صوت مصنوعی دستگاه · پیشرفت جدا از روسی اصلی</Text>}
  </ScrollView>
  <View style={x.footer}><View style={x.footerInner}>{phase<3&&<Pressable accessibilityRole="button" accessibilityLabel="برگشت یک قدم" disabled={disabled} onPress={back} style={[x.iconButton,disabled&&x.dim]}><ArrowRight size={20} color={C.ink}/></Pressable>}<View style={x.grow}><Action label={phase===3?(lesson.number<TRAVEL_EXPERIENCES.length?'تجربهٔ بعدی':'بازگشت به فهرست درس‌ها'):nextLabel} disabled={disabled||!active||(phase===1&&!correct)||(phase===2&&!finalReady)} onPress={phase===3?()=>{halt();onNext();}:advance} icon={<ArrowLeft size={19} color="#FFFFFF"/>}/></View></View></View>
  <Modal transparent visible={!!sheet} animationType="slide" onRequestClose={()=>{halt();setSheet(null);}}><View style={x.overlay}><Pressable accessibilityRole="button" accessibilityLabel="بستن پنجرهٔ عبارت" style={{flex:1}} onPress={()=>{halt();setSheet(null);}}/><View style={x.sheet}><View style={x.handle}/><View style={x.nav}><Text style={x.heading}>یک نگاه نزدیک‌تر</Text><Pressable accessibilityRole="button" accessibilityLabel="بستن راهنما" style={x.iconButton} onPress={()=>{halt();setSheet(null);}}><X size={22} color={C.ink}/></Pressable></View><ScrollView contentContainerStyle={{gap:18,paddingBottom:20}}>{sheet&&<><Text keepColor style={x.ru}>{sheet.ru}</Text><Text style={x.body}>{sheet.fa}</Text><View style={x.row}><Action secondary label="پخش طبیعی عبارت" onPress={()=>speak(sheet.ru)}/><Action secondary label="پخش آهستهٔ عبارت" onPress={()=>speak(sheet.ru,true)}/></View><Text style={x.sub}>{lesson.note}</Text><Text style={x.eyebrow}>همهٔ عبارت‌های همین درس</Text>{[...lesson.words,...lesson.dialogue].map((line,i)=><Pressable accessibilityRole="button" accessibilityLabel={`نمایش عبارت: ${line.ru}`} key={`${i}:${line.ru}`} style={[x.word,{flexGrow:0,flexBasis:'auto'}]} onPress={()=>{halt();setSheet(line);}}><Text keepColor style={x.wordRu}>{line.ru}</Text><Text style={x.sub}>{line.fa}</Text></Pressable>)}</>}</ScrollView></View></View></Modal>
 </View>;
}
export default function TravelExperienceLesson(props:ExperienceLessonProps) { return <TravelTypography><ExperienceLesson {...props}/></TravelTypography>; }
export function Action({label,onPress,disabled=false,secondary=false,icon}:{label:string;onPress:()=>void;disabled?:boolean;secondary?:boolean;icon?:React.ReactNode}) {
 return <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{disabled}} disabled={disabled} onPress={onPress} style={({pressed})=>[secondary?x.secondary:x.primary,(disabled||pressed)&&x.dim]}><View style={x.row}>{icon}<Text keepColor style={secondary?x.secondaryText:x.primaryText}>{label}</Text></View></Pressable>;
}
function Choice({label,index,selected,disabled,onPress}:{label:string;index:number;selected:boolean;disabled:boolean;onPress:()=>void}) {
 return <Pressable accessibilityRole="radio" accessibilityLabel={label} accessibilityState={{checked:selected,disabled}} disabled={disabled} onPress={onPress} style={[x.choice,selected&&x.choiceChosen]}><View style={x.choiceCircle}>{selected?<Check size={14} color={C.purple}/>:<Text style={x.tiny}>{fa(index+1)}</Text>}</View><Text keepColor style={x.choiceText}>{label}</Text></Pressable>;
}
