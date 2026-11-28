import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Image, Pressable, StyleSheet, View } from 'react-native';
import { Check, MapPin, Volume2 } from 'lucide-react-native';
import { LocalizedText as Text } from '@/components/LocalizedText';
import { DisplayTypographyContext } from '@/components/FitScrollView';
import type { TravelSceneKind } from '@/lib/russianTravel/experience';
import { C, x } from './ExperienceStyles';

export const TRAVEL_SCENE_ART = require('../../assets/travel-city-scene.png');
export const travelSceneArt=(kind:TravelSceneKind='city')=>({city:TRAVEL_SCENE_ART,hotel:require('../../assets/travel-hotel-scene.png'),cafe:require('../../assets/travel-cafe-scene.png'),service:require('../../assets/travel-service-scene.png'),health:require('../../assets/travel-health-scene.png'),station:require('../../assets/travel-station-scene.png'),reference:require('../../assets/travel-reference-scene.png')})[kind];
/** Local typography only: original courses retain their fonts and the user's scale is retained. */
export function TravelTypography({children}:{children:React.ReactNode}) {
 const previous=React.useContext(DisplayTypographyContext);
 return <DisplayTypographyContext.Provider value={{...previous,fontPreset:previous.fontPreset==='app'?'modern':previous.fontPreset}}>{children}</DisplayTypographyContext.Provider>;
}
export function TravelScene({kind='city',text,translation,role,success=false,compact=false,onSpeak,onReveal,speakLabel='شنیدن روی صحنه',revealLabel='دیدن معنی روی صحنه',onLandmark,children}: {
 kind?:TravelSceneKind;text:string;translation?:string;role:string;success?:boolean;compact?:boolean;onSpeak?:()=>void;onReveal?:()=>void;speakLabel?:string;revealLabel?:string;onLandmark?:()=>void;children?:React.ReactNode;
}) {
 const entrance=useRef(new Animated.Value(1)).current;
 const [reduce,setReduce]=useState(true);
 useEffect(()=>{let alive=true;void AccessibilityInfo.isReduceMotionEnabled().then(v=>{if(alive)setReduce(v);}).catch(()=>undefined);const subscription=AccessibilityInfo.addEventListener('reduceMotionChanged',setReduce);return()=>{alive=false;subscription.remove();};},[]);
 useEffect(()=>{if(reduce){entrance.setValue(1);return;}entrance.setValue(0);const animation=Animated.timing(entrance,{toValue:1,duration:210,useNativeDriver:true});animation.start();return()=>animation.stop();},[text,success,reduce,entrance]);
 return <View testID="travel-scene" style={[s.frame,compact&&s.compact,success&&s.success]}>
  <Image accessible={false} source={travelSceneArt(kind)} resizeMode="cover" style={[StyleSheet.absoluteFillObject,{width:'100%',height:'100%'}]}/>
  <Animated.View style={[s.speech,{opacity:entrance,transform:[{translateY:entrance.interpolate({inputRange:[0,1],outputRange:[7,0]})}]},success&&s.speechSuccess]}>
   <View style={[x.row,x.spread]}><Text keepColor noFontBump style={s.role}>{role}</Text>{onSpeak&&<Pressable accessibilityRole="button" accessibilityLabel={speakLabel} onPress={onSpeak} style={s.speaker}><Volume2 size={18} color={C.teal}/></Pressable>}</View>
   <Pressable accessibilityRole={onReveal?'button':undefined} accessibilityLabel={onReveal?revealLabel:undefined} disabled={!onReveal} onPress={onReveal}><Text keepColor noFontBump style={s.foreign}>{text}</Text>{translation&&<Text keepColor noFontBump style={s.translation}>{translation}</Text>}</Pressable>
   <View style={[s.tail,success&&{backgroundColor:'#EAF5EF'}]}/>
  </Animated.View>
  {onLandmark&&!success&&<Pressable accessibilityRole="button" accessibilityLabel="لمس ورودی مترو" onPress={onLandmark} style={s.landmark}><MapPin size={16} color={C.teal}/><Text keepColor noFontBump style={s.arrivedText}>метро</Text></Pressable>}
  {success&&<View accessibilityLiveRegion="polite" style={s.arrived}><View style={s.arrivedDot}><Check size={15} color="#FFFFFF"/></View><Text keepColor noFontBump style={s.arrivedText}>ارتباط برقرار شد</Text></View>}
  {children}
 </View>;
}
const s=StyleSheet.create({
 landmark:{position:'absolute',left:12,bottom:24,minHeight:44,backgroundColor:'#FFFDF5',borderRadius:15,borderWidth:1,borderColor:'#8BAA90',paddingHorizontal:12,flexDirection:'row',gap:5,alignItems:'center'},
 frame:{height:322,borderRadius:25,overflow:'hidden',backgroundColor:'#F3E8D4',borderWidth:1,borderColor:'#E5DBC9',position:'relative'},compact:{height:216},success:{borderColor:'#6EA893'},
 speech:{margin:14,paddingHorizontal:16,paddingTop:9,paddingBottom:14,borderRadius:19,backgroundColor:'#FFFDF9',borderWidth:1,borderColor:'#E5DDCF',gap:3,shadowColor:'#775A38',shadowOpacity:0.08,shadowRadius:12,shadowOffset:{width:0,height:4},elevation:2},speechSuccess:{backgroundColor:'#EAF5EF',borderColor:'#95BEA8'},
 role:{fontSize:11,lineHeight:18,color:'#687A70',fontFamily:'Vazirmatn-Bold'},speaker:{minHeight:36,minWidth:40,alignItems:'center',justifyContent:'center',backgroundColor:'#E8EEEA',borderRadius:12},
 foreign:{fontSize:23,lineHeight:32,color:'#233E3B',writingDirection:'ltr',textAlign:'left'},translation:{fontSize:12,lineHeight:22,color:'#627166',textAlign:'right',marginTop:3},tail:{position:'absolute',bottom:-7,right:61,width:14,height:14,transform:[{rotate:'45deg'}],backgroundColor:'#FFFDF9'},
 arrived:{position:'absolute',bottom:14,left:14,backgroundColor:'#FFFDF4',borderRadius:20,paddingVertical:6,paddingHorizontal:10,flexDirection:'row',gap:7,alignItems:'center'},arrivedDot:{width:23,height:23,borderRadius:12,backgroundColor:'#256C59',alignItems:'center',justifyContent:'center'},arrivedText:{fontSize:11,lineHeight:20,color:'#245644'},
});
