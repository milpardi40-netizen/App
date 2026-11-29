import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import type { TravelSpeak } from './TravelUI';

type Options = {
 text:string; enabled:boolean; speak:TravelSpeak; stop:()=>void;
 /** Separate playback from recording: study mode still reads every item aloud. */
 autoMic?:boolean;
 /** A new teaching item must get its own sample, even when its text is identical. */
 itemKey?:string;
};

/** Automatic sample → actual completion → microphone. Never infer completion from duration. */
export function useTravelAutoMic({text,enabled,speak,stop,autoMic=true,itemKey=text}:Options) {
 const [foreground,setForeground]=useState(AppState.currentState==null||AppState.currentState==='active');
 const [readyFor,setReadyFor]=useState<string|null>(null);
 const [failedFor,setFailedFor]=useState<string|null>(null);
 const generation=useRef(0);
 const identity=`${itemKey}\u0000${text}`;
 // Permission Activities (and transient focus changes) can background Android
 // after TTS finished. Keep that success for this item instead of starting a
 // narrator → permission → narrator loop. Never carry it into another item.
 const completed=useRef({identity,success:false});
 if(completed.current.identity!==identity)completed.current={identity,success:false};
 const allowed=enabled&&foreground;
 const latest=useRef({identity,allowed,autoMic,speak,stop,text,foreground});
 latest.current={identity,allowed,autoMic,speak,stop,text,foreground};
 const cancel=useCallback(()=>{
  generation.current++;setReadyFor(null);latest.current.stop();
 },[]);
 useEffect(()=>{
  const subscription=AppState.addEventListener('change',state=>{
   const active=state==='active';
   // Invalidate before React renders so a simultaneous late completion cannot open the mic.
   if(!active){latest.current.allowed=false;latest.current.foreground=false;cancel();}
   setForeground(active);
  });
  return()=>subscription.remove();
 },[cancel]);
 const replay=useCallback((slow=false,manual=false)=>{
  cancel();setFailedFor(null);
  const run=generation.current;
  const value=latest.current;
  if(!value.foreground||(!value.allowed&&!manual)||!value.text)return;
  completed.current={identity:value.identity,success:false};
  let settled=false;
  const current=()=>run===generation.current&&value.identity===latest.current.identity;
  value.speak(value.text,slow,()=>{
   if(settled||!current())return;settled=true;
   completed.current={identity:value.identity,success:true};
   if(latest.current.allowed&&latest.current.autoMic)setReadyFor(value.identity);
  },()=>{
   if(settled||!current())return;settled=true;
   setReadyFor(null);setFailedFor(value.identity);
  });
 },[cancel]);
 useEffect(()=>{
  if(!allowed)return;
  if(completed.current.identity===identity&&completed.current.success){
   // Resume the learner's turn, not the operator's. A pending/failed/stopped
   // sample never takes this path; only its actual successful callback does.
   setReadyFor(autoMic?identity:null);
  }else replay();
  return cancel;
 },[allowed,identity,autoMic,cancel,replay]);
 // Keyed readiness prevents the previous item's mic appearing during the next item's first paint.
 return {
  micReady:allowed&&autoMic&&readyFor===identity,
  failed:failedFor===identity,
  replay,cancel,foreground,
 };
}
