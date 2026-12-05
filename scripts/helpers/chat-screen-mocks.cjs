// Shared platform mocks for the user ⇄ manager chat screen guards.
// The real SupportConversation screen is bundled with the network, pickers, clipboard and
// media stack mocked, so guards assert behaviour instead of source strings.
const path = require('node:path');
const esbuild = require('esbuild');

const ICONS = [
  'ShieldCheck', 'X', 'Copy', 'MoreHorizontal', 'Pencil', 'Check', 'FilePlus2', 'ImagePlus',
  'Mic2', 'Plus', 'Send', 'Smile', 'Sticker', 'Trash2', 'Play', 'Pause', 'Download',
  'TriangleAlert', 'FileText', 'ChevronLeft',
];

const PICKERS_MOCK = `
  export const pickAttachments=async target=>{globalThis.__picks.push(target);return globalThis.__pickResult||[];};
  export const kindForFile=(file,target)=>{const mime=String(file.mime||'');if(mime.startsWith('video/'))return 'video';if(mime.startsWith('image/'))return 'image';if(mime.startsWith('audio/'))return 'file';return target==='video'?'video':'file';};
  export const displayNameOf=file=>file.name;
`;

function mocks(os) {
  return {
    'react-native': `
      export const Platform={OS:'${os}',select:value=>value['${os}']??value.default};
      export const View='View', ScrollView='ScrollView', Pressable='Pressable', ActivityIndicator='ActivityIndicator', Image='Image';
      export const StyleSheet={create:value=>value,flatten:value=>Object.assign({},...[].concat(value||[]).flat())};
      export const BackHandler={addEventListener:()=>({remove(){}})};
      export const Linking={openURL:async url=>{globalThis.__opened.push(url)}};
      export const TurboModuleRegistry={get:()=>null,getEnforcing:()=>({})};
      export const NativeModules={};
      export const NativeEventEmitter=class{addListener(){return {remove(){}}}removeAllListeners(){}removeListeners(){}};
      export const DeviceEventEmitter={addListener:()=>({remove(){}}),removeAllListeners(){}};
      export const UIManager={getViewManagerConfig:()=>({})};
      export const requireNativeComponent=name=>name;
      export const findNodeHandle=()=>null;
      export const AppState={currentState:'active',addEventListener:()=>({remove(){}})};
    `,
    'react-native-safe-area-context': `export const useSafeAreaInsets=()=>({top:0,bottom:0,left:0,right:0});export const SafeAreaView='SafeAreaView';`,
    'expo-router': `export const useRouter=()=>({push:()=>{},replace:()=>{},back:()=>{},canGoBack:()=>true});`,
    'lucide-react-native': ICONS.map(name => `export const ${name}='${name}';`).join(''),
    '@/components/LocalizedText': `export const LocalizedText='Text',LocalizedTextInput='TextInput';`,
    '@/components/ChatBackButton': `export const ChatBackButton=()=>null;`,
    '@/components/KeyboardAttachedView': `
      import React from 'react';
      import {View} from 'react-native';
      export function KeyboardAttachedView({children,...rest}){return React.createElement(View, rest, children);}
    `,
    '@/components/KeyboardRuntime': `
      const registry={keyboardWillShow:[],keyboardDidShow:[],keyboardWillHide:[],keyboardDidHide:[]};
      globalThis.__keyboard=registry;
      export const KeyboardEvents={addListener:(event,callback)=>{const list=registry[event]||(registry[event]=[]);list.push(callback);return {remove(){const index=list.indexOf(callback);if(index>=0)list.splice(index,1)}};}};
      export const KeyboardAwareScrollView='KeyboardAwareScrollView';
      export const KeyboardAvoidingView='KeyboardAvoidingView';
      export const KeyboardProvider=({children})=>children;
      export const KeyboardStickyView=({children})=>children;
    `,
    '@/lib/features': `export const MANAGEMENT_BUILD=Boolean(globalThis.__admin);export const isLanguageEnabled=()=>true;export const RUSSIAN_ONLY_BUILD=false;`,
    '@/lib/theme': `export const Colors={primary:{300:'#818CF8',400:'#6366F1',500:'#5146E5',600:'#4338CA'},neutral:{0:'#0F172A',100:'#1E293B',200:'#334155',400:'#64748B',600:'#94A3B8'},error:{300:'#DC2626'},success:{500:'#22C55E'}};
      export const Radius={full:999,lg:16,xl:22};export const Spacing={sm:8,md:16,lg:24};
      export const Typography={fontFamily:'Beiruti',latinFontFamily:'Inter',sizes:{xs:12,sm:14,md:16},weights:{bold:'700'}};`,
    '@/lib/format': `export const formatTime=()=>'۱۲:۳۰';export const timeAgo=()=>'';export const toPersianDigits=value=>String(value);`,
    '@/lib/clipboard': `export const copyText=async text=>{globalThis.__copied.push(text);return globalThis.__copyOk!==false};export const canCopyText=()=>true;`,
    '@/lib/conversations': `
      export const CHAT_ATTACHMENT_LABEL={text:'پیام',voice:'پیام صوتی',system:'',image:'📷 عکس',video:'🎬 ویدیو',file:'📎 فایل',sticker:'استیکر'};
      const build=(type,body,extra)=>({id:'m-'+Math.random().toString(36).slice(2,7),conversationId:'c1',senderId:'me',type,body:body??null,mediaPath:extra?.mediaPath??null,mediaName:extra?.name??null,mediaMime:extra?.mime??null,mediaSize:extra?.size??null,readAt:null,createdAt:new Date(2026,0,1,10,0,0).toISOString(),editedAt:null});
      export const currentChatUserId=async()=>'me';
      export const listMessages=async()=>globalThis.__messages.slice();
      export const subscribeToMessages=(id,onInsert,onUpdate)=>{globalThis.__subscription={onInsert,onUpdate};return {id};};
      export const unsubscribeFromMessages=async()=>{};
      export const sendTextMessage=async(id,body)=>{globalThis.__sent.push({kind:'text',body});return build('text',body);};
      export const sendStickerMessage=async(id,sticker)=>{globalThis.__sent.push({kind:'sticker',body:sticker});return build('sticker',sticker);};
      export const sendVoiceMessage=async(id,uri,seconds)=>{if(globalThis.__voiceSendGate)await globalThis.__voiceSendGate;globalThis.__sent.push({kind:'voice',uri,seconds});return build('voice',String(seconds),{mediaPath:'voice/'+seconds});};
      export const sendMediaMessage=async(id,payload)=>{globalThis.__sent.push({kind:'media',payload});return build(payload.kind,payload.caption||payload.name,{mediaPath:'media/p',name:payload.name,mime:payload.mime,size:payload.size});};
      export const editTextMessage=async(id,body)=>{globalThis.__edits.push({id,body});const found=globalThis.__messages.find(item=>item.id===id);return {...found,body,editedAt:new Date(2026,0,2).toISOString()};};
      export const isConversationClosedError=()=>false;
      export const recoverSupportConversation=async()=>null;
      export const getChatMediaUrl=async()=>'https://signed.example/x.jpg';
    `,
    '../ui/chatPickers': PICKERS_MOCK,
    '@/features/chat/ui/chatPickers': PICKERS_MOCK,
    'expo-document-picker': `export const getDocumentAsync=async()=>({canceled:true,assets:[]});`,
    'expo-image-picker': `export const requestMediaLibraryPermissionsAsync=async()=>({granted:true});export const launchImageLibraryAsync=async()=>({canceled:true,assets:[]});`,
    'expo-audio': `
      export const RecordingPresets={HIGH_QUALITY:{}};
      export const requestRecordingPermissionsAsync=async()=>({granted:globalThis.__micAllowed!==false});
      export const setAudioModeAsync=async()=>{};
      export const useAudioRecorder=()=>globalThis.__recorderApi;
      export const useAudioRecorderState=()=>({durationMillis:globalThis.__recordMillis||7000,isRecording:Boolean(globalThis.__recorder.recording)});
      export const useAudioPlayer=()=>({play(){},pause(){},replace(){}});
      export const useAudioPlayerStatus=()=>({playing:false,currentTime:0,duration:0});
    `,
    'expo-video': `export const useVideoPlayer=()=>({});export const VideoView='VideoView';`,
  };
}

async function build(os, tag) {
  const outfile = path.resolve(`node_modules/.cache/chat-media-${tag}.cjs`);
  const table = mocks(os);
  await esbuild.build({
    entryPoints: ['features/chat/screens/SupportConversation.tsx'],
    outfile,
    bundle: true,
    platform: 'node',
    format: 'cjs',
    jsx: 'automatic',
    external: ['react', 'react/jsx-runtime'],
    plugins: [{
      name: 'chat-platform',
      setup(build) {
        build.onResolve({ filter: /.*/ }, args => (table[args.path] ? { path: args.path, namespace: 'chat-mock' } : undefined));
        build.onLoad({ filter: /.*/, namespace: 'chat-mock' }, args => ({ contents: table[args.path], loader: 'js', resolveDir: process.cwd() }));
      },
    }],
  });
  return require(outfile).default;
}

/** Bundles the real support screen. `overrides` replaces individual module mocks. */
async function buildScreen(os, tag, overrides = {}) {
  const outfile = path.resolve(`node_modules/.cache/chat-screen-${tag}.cjs`);
  const table = { ...mocks(os), ...overrides };
  await esbuild.build({
    entryPoints: ['features/chat/screens/SupportConversation.tsx'],
    outfile,
    bundle: true,
    platform: 'node',
    format: 'cjs',
    jsx: 'automatic',
    external: ['react', 'react/jsx-runtime'],
    plugins: [{
      name: 'chat-platform',
      setup(build) {
        build.onResolve({ filter: /.*/ }, args => (table[args.path] ? { path: args.path, namespace: 'chat-mock' } : undefined));
        build.onLoad({ filter: /.*/, namespace: 'chat-mock' }, args => ({ contents: table[args.path], loader: 'js', resolveDir: process.cwd() }));
      },
    }],
  });
  return require(outfile).default;
}

module.exports = { ICONS, PICKERS_MOCK, mocks, buildScreen };
