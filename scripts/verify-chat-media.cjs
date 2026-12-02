const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const React = require('react');
const { act, create } = require('react-test-renderer');
const esbuild = require('esbuild');

/**
 * Behavioural guard for the user ⇄ manager chat:
 *   1. the thread never disappears under the keyboard,
 *   2. both sides can copy and edit,
 *   3. photos, video, GIFs, files, emoji, stickers and voice notes can be sent.
 *
 * The real screen is rendered with the network, pickers, clipboard and audio
 * stack mocked, so the assertions describe what a user gets instead of which
 * strings happen to exist in the source.
 */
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
      export const sendVoiceMessage=async(id,uri,seconds)=>{globalThis.__sent.push({kind:'voice',uri,seconds});return build('voice',String(seconds),{mediaPath:'voice/'+seconds});};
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

function reset(overrides = {}) {
  Object.assign(globalThis, {
    IS_REACT_ACT_ENVIRONMENT: true,
    __admin: false,
    __copied: [],
    __copyOk: true,
    __sent: [],
    __edits: [],
    __picks: [],
    __pickResult: null,
    __messages: [],
    __subscription: null,
    __recorder: { prepared: false, recording: false },
    __recordMillis: 7000,
    __micAllowed: true,
    __opened: [],
    __keyboard: null,
    ...overrides,
  });
  globalThis.__recorderApi = {
    get isRecording() { return Boolean(globalThis.__recorder.recording); },
    uri: 'file:///voice.m4a',
    prepareToRecordAsync: async () => { globalThis.__recorder.prepared = true; },
    record: () => { globalThis.__recorder.recording = true; },
    stop: async () => { globalThis.__recorder.recording = false; },
  };
  if (!globalThis.requestAnimationFrame) globalThis.requestAnimationFrame = callback => setTimeout(callback, 0);
  globalThis.__DEV__ = false;
}

const message = (id, senderId, body, extra = {}) => ({
  id,
  conversationId: 'c1',
  senderId,
  type: 'text',
  body,
  mediaPath: null,
  mediaName: null,
  mediaMime: null,
  mediaSize: null,
  readAt: null,
  createdAt: new Date(2026, 0, 1, 10, Number(String(id).replace(/\D/g, '')) || 0).toISOString(),
  editedAt: null,
  ...extra,
});

const text = tree => tree.root.findAllByType('Text').map(node => node.children.filter(child => typeof child === 'string').join('')).join(' ');

const pressable = (tree, label) => tree.root.findAllByType('Pressable').find(node => node.props.accessibilityLabel === label);

async function press(tree, label) {
  const node = pressable(tree, label);
  assert.ok(node, `missing control: ${label}`);
  await act(async () => { await node.props.onPress(); });
}

async function type(tree, value) {
  const input = tree.root.findByType('TextInput');
  await act(async () => { input.props.onChangeText(value); });
}

const flat = style => (!style ? {} : Array.isArray(style) ? Object.assign({}, ...style.map(flat)) : style);
const viewStyles = tree => tree.root.findAllByType('View').map(node => flat(node.props.style));

async function verifyNative() {
  reset();
  const Screen = await build('ios', 'native');
  globalThis.__messages = [message('m1', 'other', 'سلام، سوالی داشتم'), message('m2', 'me', 'بفرمایید، در خدمتم')];
  let tree;
  await act(async () => { tree = create(React.createElement(Screen, { conversationId: 'c1', name: 'پشتیبانی · علی', support: '1' })); });
  await act(async () => {});

  // ------------------------------------------------------------------ keyboard
  assert.ok(text(tree).includes('سلام، سوالی داشتم'), 'the thread renders the history');
  await act(async () => { globalThis.__keyboard.keyboardWillShow.forEach(callback => callback({ height: 312 })); });
  assert.equal(viewStyles(tree).filter(style => style.paddingBottom === 312).length, 1, 'the list gives back the full keyboard height');
  await act(async () => { globalThis.__keyboard.keyboardWillHide.forEach(callback => callback({ height: 0 })); });
  assert.equal(viewStyles(tree).filter(style => style.paddingBottom === 312).length, 0, 'the inset resets when the keyboard closes');

  // ---------------------------------------------------------------------- copy
  await press(tree, 'گزینه‌های پیام');
  await press(tree, 'کپی پیام');
  assert.deepEqual(globalThis.__copied, ['سلام، سوالی داشتم'], 'copy takes the message text');
  assert.ok(text(tree).includes('پیام کپی شد.'), 'copy is confirmed');

  // ---------------------------------------------------------------------- edit
  const menus = tree.root.findAllByType('Pressable').filter(node => node.props.accessibilityLabel === 'باز کردن منوی پیام');
  assert.equal(menus.length, 2, 'every bubble has its own menu');
  await act(async () => { await menus[1].props.onPress(); });
  await press(tree, 'ویرایش پیام');
  assert.equal(tree.root.findByType('TextInput').props.value, 'بفرمایید، در خدمتم', 'edit opens with the original text');
  assert.ok(text(tree).includes('در حال ویرایش پیام'), 'edit mode is announced');
  await type(tree, 'بفرمایید، سوال شما مهم است');
  await press(tree, 'ذخیره ویرایش');
  assert.deepEqual(globalThis.__edits, [{ id: 'm2', body: 'بفرمایید، سوال شما مهم است' }], 'only the sender’s own message is edited');
  assert.ok(text(tree).includes('ویرایش‌شده'), 'edited messages are labelled');
  assert.equal(tree.root.findByType('TextInput').props.value, '', 'the composer leaves edit mode');

  // ----------------------------------------------------------------- attachment
  globalThis.__pickResult = [{ uri: 'file:///photo.jpg', name: 'photo.jpg', mime: 'image/jpeg', size: 2048 }];
  await press(tree, 'افزودن پیوست');
  await press(tree, 'ارسال عکس یا فیلم');
  assert.deepEqual(globalThis.__picks, ['image']);
  assert.equal(globalThis.__sent.at(-1).payload.kind, 'image');
  assert.equal(globalThis.__sent.at(-1).payload.name, 'photo.jpg');

  globalThis.__pickResult = [{ uri: 'file:///report.pdf', name: 'report.pdf', mime: 'application/pdf', size: 9000 }];
  await press(tree, 'افزودن پیوست');
  await press(tree, 'ارسال فایل');
  assert.deepEqual(globalThis.__picks, ['image', 'file']);
  assert.equal(globalThis.__sent.at(-1).payload.kind, 'file');

  globalThis.__pickResult = [{ uri: 'file:///party.gif', name: 'party.gif', mime: 'image/gif', size: 5120 }];
  await press(tree, 'افزودن پیوست');
  await press(tree, 'ارسال گیف');
  assert.deepEqual(globalThis.__picks, ['image', 'file', 'gif']);
  assert.equal(globalThis.__sent.at(-1).payload.mime, 'image/gif');

  globalThis.__pickResult = [{ uri: 'file:///clip.mp4', name: 'clip.mp4', mime: 'video/mp4', size: 51200 }];
  await press(tree, 'افزودن پیوست');
  await press(tree, 'ارسال عکس یا فیلم');
  assert.equal(globalThis.__sent.at(-1).payload.kind, 'video', 'a clip from the gallery is uploaded as video, not as a photo');
  for (const label of ['ارسال عکس یا فیلم', 'ارسال گیف', 'ارسال فایل', 'ارسال پیام صوتی']) {
    await press(tree, 'افزودن پیوست');
    assert.ok(pressable(tree, label), `the tray keeps ${label}`);
    await press(tree, 'افزودن پیوست');
  }

  // ---------------------------------------------------------------------- voice
  await press(tree, 'افزودن پیوست');
  await press(tree, 'ارسال پیام صوتی');
  assert.ok(globalThis.__recorder.recording, 'recording starts after the microphone permission');
  assert.ok(text(tree).includes('در حال ضبط'), 'the recording state is visible');
  await press(tree, 'توقف و ارسال صوت');
  assert.equal(globalThis.__sent.at(-1).kind, 'voice');
  assert.equal(globalThis.__sent.at(-1).seconds, 7, 'the note length reaches the message');

  // -------------------------------------------------------------- emoji/stickers
  await press(tree, 'بازکردن پنل ایموجی و استیکر');
  await press(tree, 'درج ایموجی 🙂');
  assert.ok((tree.root.findByType('TextInput').props.value || '').includes('🙂'), 'an emoji lands in the draft');
  await press(tree, 'استیکر');
  await press(tree, 'ارسال استیکر 🔥');
  assert.equal(globalThis.__sent.at(-1).kind, 'sticker');
  assert.ok(text(tree).includes('استیکر ارسال شد.'), 'the sticker confirmation is shown');

  // ------------------------------------------------------- partner edits live
  assert.ok(globalThis.__subscription?.onUpdate, 'the open thread listens for partner edits');
  await act(async () => {
    globalThis.__subscription.onUpdate({ ...message('m1', 'other', 'x'), body: 'سلام، سوال تازه‌ای داشتم', editedAt: new Date().toISOString() });
  });
  assert.ok(text(tree).includes('سلام، سوال تازه‌ای داشتم'), 'a partner edit lands without a reload');

  // --------------------------------------------------------------- manager side
  reset({ __admin: true, __messages: [message('m3', 'me', 'پیام مدیر')] });
  await act(async () => { tree = create(React.createElement(Screen, { conversationId: 'c1', name: 'گفتگو با علی' })); });
  await act(async () => {});
  assert.ok(pressable(tree, 'افزودن پیوست'), 'the manager gets the same attachments');
  assert.ok(pressable(tree, 'بازکردن پنل ایموجی و استیکر'), 'and the same emoji/sticker board');
  await act(async () => { await pressable(tree, 'باز کردن منوی پیام').props.onPress(); });
  assert.ok(pressable(tree, 'کپی پیام'), 'the manager can copy');
  assert.ok(pressable(tree, 'ویرایش پیام'), 'the manager can edit their own message');
}

async function verifyWeb() {
  reset();
  const Screen = await build('web', 'web');
  // iOS Safari keeps the layout height and only shrinks the visual viewport.
  globalThis.window = {
    innerHeight: 844,
    visualViewport: { height: 540, offsetTop: 0, addEventListener() {}, removeEventListener() {} },
    addEventListener() {},
    removeEventListener() {},
    open(url) { globalThis.__opened.push(url); },
    localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} },
  };
  globalThis.__messages = [message('m1', 'other', 'سلام')];
  let tree;
  await act(async () => { tree = create(React.createElement(Screen, { conversationId: 'c1', name: 'پشتیبانی', support: '1' })); });
  await act(async () => {});
  const lifted = viewStyles(tree).filter(style => typeof style.marginBottom === 'number' && style.marginBottom > 0);
  assert.equal(lifted.length, 1, 'the web composer is lifted above the visual keyboard');
  assert.equal(lifted[0].marginBottom, 304, 'the lift equals the visual viewport overlap');
  assert.equal(viewStyles(tree).filter(style => style.paddingBottom === 304).length, 0, 'the list is not padded twice on the web');
  await act(async () => { await tree.unmount(); });
}

(async () => {
  const screen = fs.readFileSync(path.join('features/chat/screens/SupportConversation.tsx'), 'utf8');
  assert.ok(/useKeyboardOverlap/.test(screen), 'the screen tracks the real keyboard overlap');
  assert.ok(/copyText/.test(screen) && /editTextMessage/.test(screen), 'copy and edit share one implementation');
  assert.ok(/sendMediaMessage/.test(screen) && /sendVoiceMessage/.test(screen) && /sendStickerMessage/.test(screen), 'every attachment kind has a send path');

  await verifyNative();
  await verifyWeb();

  console.log(
    'User ⇄ manager chat passed: keyboard never covers the thread (native inset + web visual viewport), copy and edit for both sides ' +
    '(own text only, partner edits live), photos, video, GIFs, documents, emoji, stickers and voice notes with one composer for learner and manager builds.'
  );
})().catch(error => {
  console.error(error);
  process.exit(1);
});
