import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import type { TravelSpeak } from './TravelUI';

/** Only a successful, current TTS completion may arm recognition. No duration guess. */
export function useTravelAutoMic({text,enabled,speak,stop}:{text:string;enabled:boolean;speak:TravelSpeak;stop:()=>void}) {
 const [foreground,setForeground]=useState(AppState.currentState==null||AppState.currentState==='active');
 useEffect(()=>{const subscription=AppState.addEventListener('change',state=>setForeground(state==='active'));return()=>subscription.remove();},[]);
 const allowed=enabled&&foreground;
 const [micReady,setMicReady]=useState(false);
 const [failed,setFailed]=useState(false);
 const generation=useRef(0);
 const latest=useRef({text,enabled,speak,stop,foreground});latest.current={text,enabled:allowed,speak,stop,foreground};
 const cancel=useCallback(()=>{generation.current++;setMicReady(false);latest.current.stop();},[]);
 const replay=useCallback((slow=false,manual=false)=>{
  cancel();setFailed(false);
  const n=generation.current;
  const value=latest.current;
  if(!value.foreground||(!value.enabled&&!manual)||!value.text)return;
  value.speak(value.text,slow,()=>{if(n===generation.current&&latest.current.enabled)setMicReady(true);},()=>{if(n===generation.current){setMicReady(false);setFailed(true);}});
 },[cancel]);
 useEffect(()=>{if(!foreground)cancel();},[foreground,cancel]);
 useEffect(()=>{
  if(!allowed)return;
  replay();
  return cancel;
 },[allowed,text,cancel,replay]);
 return {micReady,failed,replay,cancel,foreground};
}
