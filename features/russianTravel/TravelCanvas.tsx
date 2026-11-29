import React from 'react';
import {StyleSheet,View} from 'react-native';
import {LinearGradient} from 'expo-linear-gradient';
import {TRAVEL_BACKDROP_COLORS} from './LinearTravelStyles';

/** Static, non-interactive atmosphere; never competes with lesson text or captures a tap. */
export function TravelCanvas({children}:{children:React.ReactNode}) {
 return <View style={styles.canvas}>
  <View pointerEvents="none" accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.art} testID="travel-backdrop">
   <LinearGradient colors={TRAVEL_BACKDROP_COLORS} locations={[0,0.56,1]} start={{x:1,y:0}} end={{x:0,y:1}} style={StyleSheet.absoluteFillObject}/>
   <LinearGradient colors={['#D2EAE780','#E9F6F200']} start={{x:0,y:0}} end={{x:1,y:1}} style={styles.tealWash}/>
   <View style={styles.orbitOuter}/><View style={styles.orbitInner}/>
   <View style={styles.route}><View style={styles.routeDot}/><View style={styles.routeLine}/><View style={styles.destination}/></View>
   <View style={styles.sandOrbit}/>
  </View>
  {children}
 </View>;
}
const styles=StyleSheet.create({
 canvas:{flex:1,backgroundColor:'#EDF3FA'},
 art:{...StyleSheet.absoluteFillObject,overflow:'hidden'},
 tealWash:{position:'absolute',width:420,height:520,top:120,left:-190,borderRadius:210,transform:[{rotate:'-20deg'}]},
 orbitOuter:{position:'absolute',width:420,height:420,borderRadius:210,borderWidth:1,borderColor:'#FFFFFF99',top:-240,right:-170},
 orbitInner:{position:'absolute',width:340,height:340,borderRadius:170,borderWidth:1,borderColor:'#839BC324',top:-200,right:-130},
 route:{position:'absolute',right:15,top:200,width:12,height:150,alignItems:'center',opacity:0.45},
 routeDot:{width:6,height:6,borderRadius:3,backgroundColor:'#7A92B1'},
 routeLine:{flex:1,borderLeftWidth:1,borderStyle:'dashed',borderColor:'#9FB2CB',marginVertical:8},
 destination:{width:10,height:10,borderRadius:5,borderWidth:2,borderColor:'#8AAFA9',backgroundColor:'#ECF6F3'},
 sandOrbit:{position:'absolute',width:380,height:380,borderRadius:190,borderWidth:1,borderColor:'#D5B77724',left:-230,bottom:-100},
});
