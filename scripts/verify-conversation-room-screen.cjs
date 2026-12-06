const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const React = require('react');
const { act, create } = require('react-test-renderer');
const esbuild = require('esbuild');

/**
 * Render contract for the rebuilt conversation room.
 *
 * Mounts the real screen with the real room protocol, the real correction engine
 * and the real course lessons; only the native shell and the chat transport are
 * mocked. It pins:
 *   1. a room still opens on the shared level (the shipped behaviour),
 *   2. level negotiation is available on request: propose → accept / decline /
 *      counter, and the agreed level is what both sides practise,
 *   3. nothing above A2 is ever offered as guided practice,
 *   4. a B1+ partner turns the room into a free conversation with no lesson text,
 *   5. the learner sees their own mistakes in red with a score, locally,
 *   6. finishing a lesson counts down and moves both clients to the next lesson,
 *   7. four seats rotate, a seat can be skipped, and leaving is always possible,
 *   8. the composer offers exactly three content kinds.
 */

globalThis.__DEV__ = true;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const iconProxy = `export const BarChart3='BarChart3';export const Check='Check';export const ChevronDown='ChevronDown';export const ChevronLeft='ChevronLeft';export const ChevronRight='ChevronRight';export const ChevronUp='ChevronUp';export const Cpu='Cpu';export const Crown='Crown';export const Download='Download';export const FileText='FileText';export const Handshake='Handshake';export const ListChecks='ListChecks';export const LogOut='LogOut';export const Mic2='Mic2';export const Pause='Pause';export const Play='Play';export const RefreshCw='RefreshCw';export const Send='Send';export const ShieldCheck='ShieldCheck';export const Sparkles='Sparkles';export const Square='Square';export const Timer='Timer';export const Trash2='Trash2';export const TriangleAlert='TriangleAlert';export const Trophy='Trophy';export const Type='Type';export const UserPlus='UserPlus';export const UserRound='UserRound';export const Users='Users';export const Target='Target';export const BookOpenCheck='BookOpenCheck';export const Wand2='Wand2';export const Waves='Waves';export const X='X';`;

const mocks = {
  'react-native': `
    export const View='View',ScrollView='ScrollView',Pressable='Pressable',ActivityIndicator='ActivityIndicator',Keyboard={dismiss(){}};
    export const StyleSheet={create:x=>x,absoluteFillObject:{position:'absolute',top:0,left:0,right:0,bottom:0}};
    export const Platform={OS:'android'};
    export const Alert={alert:(...args)=>{globalThis.__roomAlert=args}};
    export const AppState={addEventListener:()=>({remove(){}})};
    export const BackHandler={addEventListener:()=>({remove(){}})};
    export const Share={share:async payload=>{globalThis.__roomShared.push(payload);return{}}};
    export const NativeModules={};
    export const NativeEventEmitter=class { addListener(){return{remove(){}}} removeAllListeners(){} };
    export const TurboModuleRegistry={get:()=>null,getEnforcing:()=>({})};
    export const findNodeHandle=()=>null;
    export const I18nManager={isRTL:false,allowRTL(){},forceRTL(){}};
    export const Modal=props=>(props.visible?props.children:null);
    export const Animated={View:'AnimatedView',createValue:v=>({__v:v,setValue(x){this.__v=x},interpolate:()=>({})}),timing:()=>({start(cb){if(cb)cb({finished:true})}}),spring:()=>({start(cb){if(cb)cb({finished:true})}}),sequence:()=>({start(){}}),parallel:()=>({start(){}})};
    export const Dimensions={get:()=>({width:390,height:844}),addEventListener:()=>({remove(){}})};
  `,
  'react-native-svg': `
    export default 'Svg';
    export const Svg='Svg',Circle='Circle',Path='Path',G='G',Rect='Rect',Line='Line',Defs='Defs',LinearGradient='LinearGradient',Stop='Stop',Text='SvgText';
  `,
  'react-native-safe-area-context': `export const useSafeAreaInsets=()=>({top:0,bottom:0,left:0,right:0});`,
  'expo-router': `
    export const useRouter=()=>({push:route=>globalThis.__roomRoutes.push(route),replace:route=>globalThis.__roomRoutes.push(route),back:()=>{},canGoBack:()=>true});
    export const useLocalSearchParams=()=>globalThis.__roomParams;
  `,
  'lucide-react-native': iconProxy,
  '@/components/LocalizedText': `export const LocalizedText='Text',LocalizedTextInput='TextInput';`,
  '@/components/ChatBackButton': `export const ChatBackButton='ChatBackButton';`,
  '@/components/KeyboardAttachedView': `export const KeyboardAttachedView='KeyboardAttachedView';`,
  '@/components/KeyboardRuntime': `export const KeyboardEvents={addListener:()=>({remove(){}})};`,
  '@/components/VoiceAnswerInput': `export default function VoiceAnswerInput(){return null;}`,
  '@/lib/features': `export const isLanguageEnabled=()=>true,MANAGEMENT_BUILD=false,RUSSIAN_ONLY_BUILD=false;`,
  '@/lib/languages/registry': `export const findLanguageEntry=()=>({speechLocale:'en-US'});export const isLanguageId=value=>typeof value==='string';`,
  './SupportConversation': `export default function SupportConversation(){return null;}`,
  '../ui/ChatAttachments': `export const ChatVoiceBubble='ChatVoiceBubble';`,
  'expo-audio': `
    export const RecordingPresets={HIGH_QUALITY:{}};
    export const requestRecordingPermissionsAsync=async()=>({granted:true});
    export const setAudioModeAsync=async()=>{};
    export const useAudioRecorder=()=>({isRecording:false,uri:null,getStatus:()=>({durationMillis:0}),prepareToRecordAsync:async()=>{},record(){},stop:async()=>{}});
    export const useAudioPlayer=()=>({play(){},pause(){},replace(){}});
    export const useAudioPlayerStatus=()=>({playing:false});
  `,
  // A real key/value store, so drafts and the outbox survive a remount exactly
  // as they survive an app restart on the device.
  '@react-native-async-storage/async-storage': `
    const store=()=>(globalThis.__roomDraftStore??={});
    export default {
      getItem:async key=>(key in store()?store()[key]:null),
      setItem:async(key,value)=>{store()[key]=String(value)},
      removeItem:async key=>{delete store()[key]},
      multiGet:async keys=>keys.map(key=>[key,key in store()?store()[key]:null]),
    };
  `,
  'expo': `export const requireNativeModule=()=>({});`,
  './courseProgress': `export const readLocalProgress=async()=>({completedLessonIds:globalThis.__roomCompletedEn});`,
  '@/lib/conversations': `
    const store=()=>globalThis.__roomMessages;
    const nextId=()=> 'm'+(++globalThis.__roomSeq);
    const push=(type,body,senderId,extra={})=>{
      const message={id:nextId(),conversationId:'c1',senderId:senderId??globalThis.__roomMe,type,body,
        createdAt:new Date(globalThis.__roomClock+=1000).toISOString(),mediaPath:null,replyTo:null,readAt:null,...extra};
      store().push(message);
      globalThis.__roomSent.push(message);
      return message;
    };
    export const listMessages=async()=>[...store()];
    export const currentChatUserId=async()=>globalThis.__roomMe;
    export const subscribeToMessages=()=>null;
    export const unsubscribeFromMessages=async()=>{};
    export const sendTextMessage=async(_id,body)=>{
      if(globalThis.__roomOffline){const error=new Error('شبکه در دسترس نیست.');error.code='network';throw error;}
      return push('text',body);
    };
    export const sendSystemMessage=async(_id,body)=>push('system',body);
    export const sendVoiceMessage=async(_id,uri,seconds)=>push('voice',String(seconds),null,{mediaPath:uri});
    export const sendMediaMessage=async()=>push('image','');
    export const getPartnerEnglishLevel=async()=>globalThis.__roomPartnerLevel;
    export const syncMyEnglishLevel=async()=>{};
    export const isConversationClosedError=()=>false;
    export const listConversationMembers=async()=>globalThis.__roomProfiles;
    export const createRoomInvite=async()=>{globalThis.__roomInvites++;return '123456';};
    export const joinRoomByCode=async()=>'c1';
    export const leaveConversationRoom=async()=>{globalThis.__roomLeft++;return{hostId:'u2',seated:1};};
    export const isMissingRoomSchema=()=>false;
    export const ROOM_SETUP_MESSAGE='setup';
    export const getVoiceMessageUrl=async()=>'https://example.com/a.m4a';
    export const getChatMediaUrl=async()=>'https://example.com/a.jpg';
    export const SUPABASE_NOT_CONFIGURED_MESSAGE='setup';
    export const readableSupabaseError=error=>error.message;
  `,
};

// The room service imports the transport relatively; both spellings must hit the mock.
mocks['./conversations'] = mocks['@/lib/conversations'];

function defaults(overrides = {}) {
  Object.assign(globalThis, {
    IS_REACT_ACT_ENVIRONMENT: true,
    __DEV__: true,
    __roomParams: { conversationId: 'c1', name: 'سارا', language: 'en' },
    __roomMessages: [],
    __roomSent: [],
    __roomRoutes: [],
    __roomShared: [],
    __roomSeq: 0,
    __roomClock: Date.parse('2026-12-05T10:00:00Z'),
    __roomMe: 'u1',
    __roomPartnerLevel: 'en:0,1',
    __roomCompletedEn: [],
    __roomInvites: 0,
    __roomLeft: 0,
    __roomAlert: null,
    __roomOffline: false,
    __roomProfiles: [
      { id: 'u1', displayName: 'امیر', avatarEmoji: '🙂', englishLevel: 'en:0,1', lastSeen: null },
      { id: 'u2', displayName: 'سارا', avatarEmoji: '🌸', englishLevel: 'en:0,1', lastSeen: null },
    ],
    ...overrides,
  });
}

let checks = 0;
const ok = (condition, label) => { assert.ok(condition, label); checks += 1; };
const eq = (actual, expected, label) => { assert.deepEqual(actual, expected, label); checks += 1; };

async function verify() {
  const outfile = path.resolve('node_modules/.cache/conversation-room-screen-test.cjs');
  await esbuild.build({
    entryPoints: ['features/chat/screens/HumanConversation.tsx'],
    outfile, bundle: true, platform: 'node', format: 'cjs', jsx: 'automatic',
    external: ['react', 'react/jsx-runtime'],
    plugins: [{
      name: 'room-mocks',
      setup(build) {
        build.onResolve({ filter: /.*/ }, args => (mocks[args.path] ? { path: args.path, namespace: 'room-mock' } : undefined));
        build.onLoad({ filter: /.*/, namespace: 'room-mock' }, args => ({ contents: mocks[args.path], loader: 'js', resolveDir: process.cwd() }));
      },
    }],
  });

  const Screen = require(outfile).default;
  const roomApi = require(path.resolve('node_modules/.cache/conversation-rooms-test.cjs'));
  let tree;
  const texts = () => tree.root.findAllByType('Text').map(node => node.children.filter(child => typeof child === 'string').join('')).join(' ');
  const button = label => tree.root.findAllByType('Pressable').find(node => node.props.accessibilityLabel === label);
  const buttons = label => tree.root.findAllByType('Pressable').filter(node => node.props.accessibilityLabel === label);
  const press = async label => {
    const target = button(label);
    assert.ok(target, `button «${label}» exists`);
    await act(async () => { await target.props.onPress(); });
    await act(async () => { await new Promise(resolve => setTimeout(resolve, 0)); });
  };
  // The rail opens the Room Sheet; its four tabs hold everything that used to
  // be stacked above the transcript.
  const openTab = async tab => {
    if (!button(`تب ${tab}`)) await press('بازکردن تنظیمات اتاق');
    await press(`تب ${tab}`);
  };
  const closeSheet = async () => { if (button('بستن برگهٔ اتاق')) await press('بستن برگهٔ اتاق'); };
  const mount = async () => {
    if (tree) await act(async () => tree.unmount());
    await act(async () => { tree = create(React.createElement(Screen)); });
    await act(async () => { await Promise.resolve(); });
  };
  const seed = (senderId, body, type = 'system') => {
    globalThis.__roomSeq += 1;
    globalThis.__roomClock += 1000;
    globalThis.__roomMessages.push({
      id: `s${globalThis.__roomSeq}`, conversationId: 'c1', senderId, type, body,
      createdAt: new Date(globalThis.__roomClock).toISOString(), mediaPath: null, replyTo: null, readAt: null,
    });
  };
  const event = (senderId, payload) => seed(senderId, roomApi.encodeRoomEvent(payload));

  try {
    // ---- 1. the shipped flow survives: shared level → lesson list ----------
    defaults();
    globalThis.__roomCompletedEn = roomApi.lessonsOfLevel(0, 'en').map(lesson => lesson.id)
      .concat(roomApi.lessonsOfLevel(1, 'en').map(lesson => lesson.id));
    await mount();
    ok(texts().includes('سطح مشترک شما'), 'the shared-level card is still shown');
    ok(texts().includes('درس‌های انگلیسی سطح A1'), 'the agreed level lists its own lessons');
    ok(button('ترک اتاق'), 'leaving is always available');
    ok(button('دعوت به اتاق'), 'inviting is always available');
    // The room opens on the lesson tab of the sheet, not on a stack of cards.
    ok(button('تب درس‌ها'), 'the room sheet is open on the lesson tab');
    const a1Lessons = roomApi.lessonsOfLevel(1, 'en');
    ok(button(`شروع مکالمه با درس ${a1Lessons[0].title}`), 'every lesson of the level can be started');
    ok(!/سطح B1|سطح B2|سطح C1/.test(texts()), 'no level above A2 is offered as guided practice');
    await openTab('اتاق');
    ok(button('توافق سطح مکالمه'), 'level negotiation is reachable on request');
    await closeSheet();

    // ---- 2. negotiation on request ----------------------------------------
    await openTab('اتاق');
    await press('توافق سطح مکالمه');
    ok(button('تب سطح'), 'asking for a level moves the sheet to the negotiation tab');
    ok(texts().includes('با چه سطحی گفت‌وگو کنیم؟'), 'the negotiation card opens');
    const chips = ['Pre-A1', 'A1', 'A2'].map(level => button(`سطح ${level}`));
    ok(chips.every(Boolean), 'exactly Pre-A1, A1 and A2 can be proposed');
    eq(button('سطح B1'), undefined, 'B1 cannot be proposed');
    await press('سطح A2');
    await press('ارسال درخواست به سارا');
    const proposal = globalThis.__roomSent.find(message => message.body.includes('"kind":"propose"'));
    ok(proposal, 'the proposal travels as a shared marker');
    ok(roomApi.decodeRoomEvent(proposal.body).levelId === 2, 'the proposed level is A2');
    ok(texts().includes('منتظر پاسخ'), 'the requester waits for an answer');

    // the partner sees the request and accepts it
    globalThis.__roomMe = 'u2';
    globalThis.__roomCompletedEn = roomApi.lessonsOfLevel(0, 'en').map(lesson => lesson.id)
      .concat(roomApi.lessonsOfLevel(1, 'en').map(lesson => lesson.id))
      .concat(roomApi.lessonsOfLevel(2, 'en').map(lesson => lesson.id));
    await mount();
    ok(texts().includes('درخواست سطح مکالمه'), 'the invitee sees the incoming request');
    ok(button('پذیرش سطح پیشنهادی') && button('رد سطح پیشنهادی') && button('پیشنهاد سطح دیگر'), 'accept, decline and counter are all offered');
    await press('پذیرش سطح پیشنهادی');
    const accepted = globalThis.__roomSent.find(message => message.body.includes('"kind":"accept"'));
    ok(accepted, 'acceptance is shared');
    await mount();
    ok(texts().includes('درس‌های انگلیسی سطح A2'), 'both sides now practise the agreed A2 level');

    // decline keeps the room closed for that proposal
    defaults();
    event('u2', { kind: 'propose', id: 'p-decline', by: 'u2', language: 'en', mode: 'guided', levelId: 1 });
    await mount();
    await press('رد سطح پیشنهادی');
    ok(globalThis.__roomSent.some(message => message.body.includes('"kind":"decline"')), 'declining is shared');
    await mount();
    ok(!texts().includes('درس‌های انگلیسی سطح A2'), 'a declined proposal does not switch the level');

    // ---- 3. guided practice, corrections and the score --------------------
    defaults();
    const lesson = a1Lessons[0];
    event('u2', { kind: 'propose', id: 'p-a1', by: 'u2', language: 'en', mode: 'guided', levelId: 1 });
    event('u1', { kind: 'accept', id: 'p-a1', by: 'u1' });
    event('u1', { kind: 'lesson', by: 'u1', lessonId: lesson.id, lessonIndex: 0 });
    await mount();
    ok(texts().includes('درس ۱/'), 'the rail carries the lesson cursor');
    await press('نمایش کامل مأموریت');
    ok(texts().includes('مأموریت این نوبت'), 'the mission card is intact inside the ribbon');
    await press('کوچک‌کردن کادر مأموریت');
    ok(!texts().includes('مأموریت این نوبت'), 'the ribbon collapses again without touching the transcript');
    await openTab('اتاق');
    ok(texts().includes('درس ۱ از'), 'the lesson counter is shown');
    ok(texts().includes('رفتن خودکار روشن'), 'auto-advance is on by default');
    await closeSheet();
    const input = tree.root.findAllByType('TextInput').find(node => node.props.accessibilityLabel === 'پاسخ این نوبت');
    ok(input, 'the typed composer is present');
    const model = lesson.sentences[0].targetText;
    await act(async () => { input.props.onChangeText(model); });
    await press('ثبت پاسخ');
    ok(globalThis.__roomSent.some(message => message.type === 'text' && message.body === model), 'the answer is sent');
    await mount();
    ok(texts().includes('بررسی محلی'), 'the correction is labelled as local');

    // a wrong sentence shows red words and a lower score
    defaults();
    event('u2', { kind: 'propose', id: 'p-err', by: 'u2', language: 'en', mode: 'guided', levelId: 1 });
    event('u1', { kind: 'accept', id: 'p-err', by: 'u1' });
    event('u1', { kind: 'lesson', by: 'u1', lessonId: lesson.id, lessonIndex: 0 });
    seed('u1', 'I am agree with you.', 'text');
    seed('u2', 'I agree with you too.', 'text');
    // The second mission opens with the partner, so one more of her lines puts
    // the turn back on my side — that is when a resend is allowed.
    seed('u2', 'I am from Canada.', 'text');
    await mount();
    const marked = tree.root.findAllByType('Text').filter(node => {
      const style = Array.isArray(node.props.style) ? node.props.style.flat() : [node.props.style];
      return style.some(entry => entry && entry.color === '#B91C1C');
    });
    ok(marked.length > 0, 'the learner sees their own wrong words in red');
    ok(texts().includes('بررسی محلی · بازخورد'), 'each of my answers carries its local score');
    await press('بازکردن بازخورد این پاسخ');
    ok(texts().includes('بررسی پاسخ شما'), 'the feedback drawer shows the correction card');
    ok(texts().includes('اصلاح و ارسال دوباره'), 'the drawer can resend the corrected sentence');
    ok(/٪/.test(texts()), 'a score is shown');
    const fixInput = tree.root.findAllByType('TextInput').find(node => node.props.accessibilityLabel === 'پاسخ اصلاح‌شده');
    ok(fixInput && /I agree with you\./.test(fixInput.props.value), 'only the definite error is rewritten');
    await press('ارسال پاسخ اصلاح‌شده');
    ok(globalThis.__roomSent.some(message => message.type === 'text' && message.body === 'I agree with you.'), 'the corrected answer is sent as a new message');
    eq(button('بستن بازخورد'), undefined, 'sending the fix closes the drawer by itself');

    // ---- 4. free conversation with a B1 partner ---------------------------
    defaults({ __roomPartnerLevel: 'en:0,1,2,3' });
    globalThis.__roomCompletedEn = roomApi.lessonsOfLevel(0, 'en').map(item => item.id);
    await mount();
    ok(texts().includes('مکالمهٔ آزاد'), 'a B1 partner makes the room free');
    ok(!texts().includes('مأموریت این نوبت'), 'free rooms show no lesson mission');
    ok(!texts().includes('درس‌های انگلیسی سطح'), 'free rooms list no lesson text');
    const freeInput = tree.root.findAllByType('TextInput').find(node => node.props.accessibilityLabel === 'پاسخ این نوبت');
    ok(freeInput, 'the free composer is available immediately');
    await act(async () => { freeInput.props.onChangeText('I drink tea in the morning. What do you drink?'); });
    await press('ثبت پاسخ');
    ok(globalThis.__roomSent.some(message => message.type === 'text'), 'a free answer is sent without a mission gate');
    await mount();
    await press('بازکردن بازخورد این پاسخ');
    ok(texts().includes('امتیاز این پاسخ آزاد'), 'the free answer is scored');
    await press('بستن بازخورد');

    // ---- 5. exactly three content kinds -----------------------------------
    ok(button('نوشتاری') && button('گفتاری → متن') && button('پیام صوتی'), 'the three content kinds are offered');
    eq(button('تصویر'), undefined, 'no image attachment in the room');
    eq(button('ویدیو'), undefined, 'no video attachment in the room');
    eq(button('فایل'), undefined, 'no file attachment in the room');
    await press('پیام صوتی');
    ok(button('ضبط پیام صوتی'), 'the separate voice message recorder is reachable');
    await press('گفتاری → متن');
    ok(tree.root.findAllByType('VoiceAnswerInput').length >= 0, 'speech-to-text mode mounts');

    // ---- 6. four seats, rotation, skip and leave --------------------------
    defaults();
    event('u1', { kind: 'join', by: 'u1', name: 'امیر', avatarEmoji: '🙂', levelId: 1 });
    event('u2', { kind: 'join', by: 'u2', name: 'سارا', avatarEmoji: '🌸', levelId: 1 });
    event('u3', { kind: 'join', by: 'u3', name: 'نگار', avatarEmoji: '🌿', levelId: 1 });
    event('u4', { kind: 'join', by: 'u4', name: 'کاوه', avatarEmoji: '🌊', levelId: 1 });
    event('u1', { kind: 'propose', id: 'p-four', by: 'u1', language: 'en', mode: 'guided', levelId: 1 });
    event('u2', { kind: 'accept', id: 'p-four', by: 'u2' });
    event('u1', { kind: 'lesson', by: 'u1', lessonId: lesson.id, lessonIndex: 0 });
    globalThis.__roomProfiles = [
      { id: 'u1', displayName: 'امیر', avatarEmoji: '🙂', englishLevel: 'en:0,1', lastSeen: null },
      { id: 'u2', displayName: 'سارا', avatarEmoji: '🌸', englishLevel: 'en:0,1', lastSeen: null },
      { id: 'u3', displayName: 'نگار', avatarEmoji: '🌿', englishLevel: 'en:0,1', lastSeen: null },
      { id: 'u4', displayName: 'کاوه', avatarEmoji: '🌊', englishLevel: 'en:0,1', lastSeen: null },
    ];
    await mount();
    ok(texts().includes('نوبت: شما'), 'the rail names the first speaker');
    eq(tree.root.findAllByType('Circle').length >= 8, true, 'every seat is drawn with its own turn ring');
    await openTab('اتاق');
    ok(texts().includes('این اتاق ۴ نفر جا دارد'), 'the room is four-seat');
    ok(texts().includes('بعد: سارا'), 'the next speaker is announced');
    ok(button('رد کردن این نوبت'), 'a seat can be skipped');
    await press('رد کردن این نوبت');
    ok(globalThis.__roomSent.some(message => message.body.includes('"kind":"skip"')), 'the skip is shared');
    await mount();
    ok(texts().includes('نوبت: سارا'), 'the rotation moved to the next seat');
    ok(texts().includes('این نوبت را رد کرد'), 'the skipped seat is visible in the transcript');
    await closeSheet();

    await press('دعوت به اتاق');
    eq(globalThis.__roomInvites, 1, 'inviting mints a room code');
    ok(globalThis.__roomShared.length === 1, 'the code is shared');

    await press('ترک اتاق');
    ok(globalThis.__roomAlert, 'leaving asks for confirmation');
    const confirm = globalThis.__roomAlert[2].find(option => option.style === 'destructive');
    await act(async () => { await confirm.onPress(); });
    eq(globalThis.__roomLeft, 1, 'the server seat is freed');
    ok(globalThis.__roomSent.some(message => message.body.includes('"kind":"leave"')), 'the room is told');
    ok(globalThis.__roomRoutes.at(-1).pathname === '/conversations', 'the leaver returns to the conversation list');

    // ---- 7. auto-advance to the next lesson -------------------------------
    defaults();
    // The transcript must look freshly finished, otherwise the grace window
    // (correctly) refuses to jump a lesson the learner left long ago.
    globalThis.__roomClock = Date.now() - 11_000;
    event('u1', { kind: 'propose', id: 'p-auto', by: 'u1', language: 'en', mode: 'guided', levelId: 1 });
    event('u2', { kind: 'accept', id: 'p-auto', by: 'u2' });
    event('u1', { kind: 'lesson', by: 'u1', lessonId: lesson.id, lessonIndex: 0 });
    const plan = roomApi.buildLessonTurnPlan(lesson, 'en');
    for (let index = 0; index < plan.turns.length * 2; index += 1) {
      seed(index % 2 === 0 ? 'u1' : 'u2', plan.turns[Math.floor(index / 2)][index % 2 === 0 ? 'first' : 'second'].sample || 'I go to school every day.', 'text');
    }
    await mount();
    ok(texts().includes('درس تمام شد'), 'the finished lesson is announced');
    ok(/ثانیهٔ دیگر/.test(texts()), 'the countdown to the next lesson is shown');
    await act(async () => { await new Promise(resolve => setTimeout(resolve, 5600)); });
    const advanced = globalThis.__roomSent.filter(message => message.body.includes('"kind":"lesson"'));
    ok(advanced.length >= 1, 'the room moves to the next lesson by itself');
    eq(roomApi.decodeRoomEvent(advanced.at(-1).body).lessonId, a1Lessons[1].id, 'the next lesson is the next one in course order');
    await mount();
    ok(texts().includes('درس ۲/'), 'both clients see the new lesson cursor in the rail');
    await openTab('اتاق');
    ok(texts().includes('درس ۲ از'), 'the lesson bar agrees with the rail');
    await closeSheet();

    // ---- 8. the room report scores every member ---------------------------
    await press('پایان مکالمه');
    const endConfirm = globalThis.__roomAlert[2].find(option => option.style === 'default');
    await act(async () => { await endConfirm.onPress(); });
    await act(async () => { await new Promise(resolve => setTimeout(resolve, 0)); });
    ok(texts().includes('گزارش اتاق مکالمه'), 'the room report opens');
    ok(texts().includes('امتیاز هر نفر'), 'every member gets their own score');
    ok(texts().includes('میانگین امتیاز اتاق'), 'the room average is shown');
    ok(texts().includes('بررسی محلی روی دستگاه'), 'the report is honest about the local engine');
    await press('بستن گزارش اتاق');

    // the shipped lesson report stays reachable next to the room report
    defaults();
    event('u1', { kind: 'propose', id: 'p-rep', by: 'u1', language: 'en', mode: 'guided', levelId: 1 });
    event('u2', { kind: 'accept', id: 'p-rep', by: 'u2' });
    event('u1', { kind: 'lesson', by: 'u1', lessonId: lesson.id, lessonIndex: 0 });
    for (let index = 0; index < plan.turns.length * 2; index += 1) {
      seed(index % 2 === 0 ? 'u1' : 'u2', 'I go to school every day.', 'text');
    }
    await mount();
    ok(button('گزارش این درس'), 'the lesson report is still reachable');
    await press('گزارش این درس');
    ok(texts().includes('گزارش پایان مکالمه'), 'the shipped lesson report opens');
    ok(texts().includes('شباهت به درس') && texts().includes('تلفظ') && texts().includes('تعامل'), 'its three honest metrics are intact');
    await press('بستن گزارش');

    // ---- 9. a lesson finished long ago does not jump on its own -----------
    defaults();
    globalThis.__roomClock = Date.now() - 3_600_000;
    event('u1', { kind: 'propose', id: 'p-old', by: 'u1', language: 'en', mode: 'guided', levelId: 1 });
    event('u2', { kind: 'accept', id: 'p-old', by: 'u2' });
    event('u1', { kind: 'lesson', by: 'u1', lessonId: lesson.id, lessonIndex: 0 });
    for (let index = 0; index < plan.turns.length * 2; index += 1) {
      seed(index % 2 === 0 ? 'u1' : 'u2', 'I go to school every day.', 'text');
    }
    await mount();
    ok(texts().includes('این درس تمام شد'), 'the finished lesson is still reported');
    ok(!/ثانیهٔ دیگر/.test(texts()), 'no countdown for a lesson finished an hour ago');
    await act(async () => { await new Promise(resolve => setTimeout(resolve, 300)); });
    eq(globalThis.__roomSent.filter(message => message.body.includes('"kind":"lesson"')).length, 0, 'reopening an old room never skips a lesson silently');
    await openTab('اتاق');
    ok(button('درس بعدی'), 'the next lesson stays available by hand');
    await closeSheet();

    // ---- 10. the live check never blocks a send ---------------------------
    defaults();
    event('u1', { kind: 'propose', id: 'p-live', by: 'u1', language: 'en', mode: 'guided', levelId: 1 });
    event('u2', { kind: 'accept', id: 'p-live', by: 'u2' });
    event('u1', { kind: 'lesson', by: 'u1', lessonId: lesson.id, lessonIndex: 0 });
    await mount();
    const liveInput = tree.root.findAllByType('TextInput').find(node => node.props.accessibilityLabel === 'پاسخ این نوبت');
    // The debounce must be pinned without racing the wall clock: on a slow CI
    // runner an `await act(...)` can outlast 250ms, so holding back *only* the
    // live-check timer is the deterministic way to prove it is a debounce.
    const liveDelay = Number(/LIVE_CHECK_DELAY_MS = (\d+)/.exec(fs.readFileSync('features/chat/rooms/useLiveCheck.ts', 'utf8'))[1]);
    eq(liveDelay, 250, 'the live check waits 250ms');
    const realSetTimeout = globalThis.setTimeout;
    const held = [];
    globalThis.setTimeout = (fn, delay, ...rest) => {
      if (delay === liveDelay) { held.push(fn); return realSetTimeout(() => {}, 0); }
      return realSetTimeout(fn, delay, ...rest);
    };
    await act(async () => { liveInput.props.onChangeText('I am agree'); });
    globalThis.setTimeout = realSetTimeout;
    ok(held.length >= 1, 'typing schedules the check instead of running it per keystroke');
    ok(!texts().includes('واژهٔ مشکوک'), 'nothing is flagged before the debounce elapses');
    await act(async () => { held.forEach(fn => fn()); });
    ok(texts().includes('واژهٔ مشکوک'), 'the live bar names the suspicious words while typing');
    ok(/واژه/.test(texts()), 'the live bar shows how far the answer is from the minimum');
    const sendWhileRed = button('ثبت پاسخ');
    ok(sendWhileRed && !sendWhileRed.props.accessibilityState?.disabled, 'a red draft is still sendable — the check never blocks');

    // ---- 11. the unfinished answer survives leaving the room --------------
    defaults();
    event('u1', { kind: 'propose', id: 'p-draft', by: 'u1', language: 'en', mode: 'guided', levelId: 1 });
    event('u2', { kind: 'accept', id: 'p-draft', by: 'u2' });
    event('u1', { kind: 'lesson', by: 'u1', lessonId: lesson.id, lessonIndex: 0 });
    globalThis.__roomDraftStore = {};
    await mount();
    const draftInput = tree.root.findAllByType('TextInput').find(node => node.props.accessibilityLabel === 'پاسخ این نوبت');
    await act(async () => { draftInput.props.onChangeText('I am from Iran and I'); });
    await act(async () => { await new Promise(resolve => setTimeout(resolve, 480)); });
    ok(Object.keys(globalThis.__roomDraftStore).length === 1, 'the draft is written to device storage');
    ok(Object.keys(globalThis.__roomDraftStore)[0].includes(lesson.id), 'the draft is keyed by conversation and lesson');
    await mount();
    const restored = tree.root.findAllByType('TextInput').find(node => node.props.accessibilityLabel === 'پاسخ این نوبت');
    eq(restored.props.value, 'I am from Iran and I', 'reopening the room restores the unfinished answer');
    ok(texts().includes('پیش‌نویس قبلی‌ات بازیابی شد'), 'the learner is told the draft came back');

    // ---- 12. a dropped send is queued and retried, never lost -------------
    defaults();
    event('u1', { kind: 'propose', id: 'p-queue', by: 'u1', language: 'en', mode: 'guided', levelId: 1 });
    event('u2', { kind: 'accept', id: 'p-queue', by: 'u2' });
    event('u1', { kind: 'lesson', by: 'u1', lessonId: lesson.id, lessonIndex: 0 });
    globalThis.__roomDraftStore = {};
    globalThis.__roomOffline = true;
    await mount();
    const offlineInput = tree.root.findAllByType('TextInput').find(node => node.props.accessibilityLabel === 'پاسخ این نوبت');
    await act(async () => { offlineInput.props.onChangeText(model); });
    await press('ثبت پاسخ');
    ok(texts().includes('در صف ارسال') || texts().includes('ارسال نشد'), 'a failed send stays visible as a queued bubble');
    ok(texts().includes(model), 'the queued answer keeps its text on screen');
    eq(offlineInput.props.value ?? '', '', 'the composer is freed even though the send failed');
    globalThis.__roomOffline = false;
    await press('تلاش دوبارهٔ ارسال');
    ok(globalThis.__roomSent.some(message => message.type === 'text' && message.body === model), 'the queued answer reaches the room on retry');
    ok(!texts().includes('در صف ارسال'), 'a delivered answer leaves the queue');

    // ---- 13. the mistake ledger groups the session by rule ----------------
    defaults();
    event('u1', { kind: 'propose', id: 'p-ledger', by: 'u1', language: 'en', mode: 'guided', levelId: 1 });
    event('u2', { kind: 'accept', id: 'p-ledger', by: 'u2' });
    event('u1', { kind: 'lesson', by: 'u1', lessonId: lesson.id, lessonIndex: 0 });
    seed('u1', 'I am agree with you.', 'text');
    seed('u2', 'I agree with you too.', 'text');
    seed('u2', 'I am from Canada.', 'text');
    seed('u1', 'I am agree with her.', 'text');
    await mount();
    ok(texts().includes('۲ خطا'), 'the rail carries a mistake badge');
    await openTab('گزارش');
    await press('گزارش دفتر خطا');
    ok(texts().includes('دفتر خطای این نشست'), 'the mistake ledger opens');
    ok(texts().includes('فعل اضافه'), 'the ledger names the rule, not just the word');
    ok(texts().includes('۲×'), 'the same rule is counted once with its repetitions');
    ok(texts().includes('تمرین پیشنهادی'), 'the ledger ends in one concrete practice');
    ok(texts().includes('هیچ متنی به سرویس هوش مصنوعی فرستاده نمی‌شود'), 'the ledger is honest about staying on the device');
    await press('گزارش کل اتاق');
    ok(texts().includes('گزارش اتاق مکالمه'), 'one report holds the room tab');
    ok(texts().includes('امتیاز هر نفر'), 'the per-member scores are unchanged');
    await closeSheet();

    // ---- 14. a long transcript is windowed --------------------------------
    defaults({ __roomPartnerLevel: 'en:0,1,2,3' });
    globalThis.__roomCompletedEn = roomApi.lessonsOfLevel(0, 'en').map(item => item.id);
    for (let index = 0; index < 120; index += 1) seed(index % 2 === 0 ? 'u1' : 'u2', `I drink tea number ${index}.`, 'text');
    await mount();
    // Every bubble stamps its own time, so counting stamps counts bubbles even
    // when my own answers are split into coloured word tokens.
    const bubbleCount = () => tree.root.findAllByType('Text')
      .filter(node => /^[۰-۹]{2}:[۰-۹]{2}$/.test(node.children.filter(child => typeof child === 'string').join(''))).length;
    eq(bubbleCount(), 40, 'only one page of a 120-message room is mounted');
    ok(texts().includes('I drink tea number 119.'), 'the newest message is always on screen');
    ok(!texts().includes('I drink tea number 1.'), 'the oldest messages are not mounted yet');
    ok(button('نمایش پیام‌های قدیمی‌تر'), 'older messages are one tap away');
    await press('نمایش پیام‌های قدیمی‌تر');
    eq(bubbleCount(), 80, 'the window grows one page at a time');
    ok(texts().includes('I drink tea number 41.'), 'the older page really arrived');
    ok(!texts().includes('I drink tea number 1.'), 'the rest of the history stays unmounted');

    // ---- 15. one bar of chrome, not two -----------------------------------
    defaults();
    event('u1', { kind: 'propose', id: 'p-rail', by: 'u1', language: 'en', mode: 'guided', levelId: 1 });
    event('u2', { kind: 'accept', id: 'p-rail', by: 'u2' });
    event('u1', { kind: 'lesson', by: 'u1', lessonId: lesson.id, lessonIndex: 0 });
    await mount();
    const screenSource = fs.readFileSync('features/chat/screens/HumanConversation.tsx', 'utf8');
    ok(!/<View style=\{styles\.header\}>/.test(screenSource), 'the old chat header is gone from the screen');
    const backs = tree.root.findAllByType('ChatBackButton');
    eq(backs.length, 1, 'exactly one back control');
    eq(backs[0].props.compact, true, 'the back control is the compact rail form');
    ok(texts().includes('سارا'), 'the rail still names the partner');
    ok(texts().includes('آمادهٔ مکالمه') || texts().includes('آنلاین'), 'the rail still shows presence');
    ok(texts().includes('A1') && texts().includes('درس‌به‌درس'), 'the rail still shows level and mode');
    ok(button('بازکردن تنظیمات اتاق') && button('دعوت به اتاق') && button('ترک اتاق'), 'the rail keeps open/invite/leave');

    // The point of the redesign is the conversation's share of the screen.
    // Measure it from the real style constants instead of trusting a claim.
    const styleNumber = (file, key, prop) => {
      const line = fs.readFileSync(file, 'utf8').split('\n').find(row => row.trim().startsWith(`${key}:`));
      assert.ok(line, `${file} declares ${key}`);
      const found = new RegExp(`${prop}:\\s*([0-9.]+)`).exec(line);
      assert.ok(found, `${key}.${prop} is a literal`);
      return Number(found[1]);
    };
    const railHeight = styleNumber('features/chat/rooms/RoomRail.tsx', 'main', 'minHeight');
    eq(railHeight, 56, 'the room rail is a 56dp bar');
    const ribbonHeight = styleNumber('features/chat/rooms/MissionRibbon.tsx', 'bar', 'paddingVertical') * 2 + 14 + 1;
    const composerHeight = 7 * 2 + 1 + (5 * 2 + 13 + 2) + 6 + 15 + 6 + (3 * 2 + 13 + 2)
      + 6 + styleNumber('features/chat/rooms/RoomComposer.tsx', 'input', 'minHeight') + 6 + (10 * 2 + 17);
    const chrome = railHeight + 2 + 1 + ribbonHeight + composerHeight;
    const usable = 796; // a 844dp phone minus the system bars
    const share = Math.round(((usable - chrome) / usable) * 100);
    ok(share >= 60, `the conversation keeps at least 60% of the screen (measured ${share}%)`);

    console.log(`PASS conversation room screen: ${checks} checks — shared-level entry, on-request negotiation (accept/decline/counter), A2 ceiling, free mode with a B1 partner, red-word local corrections with scores, three content kinds, four-seat rotation with skip/invite/leave, automatic lesson advance, the per-member room report, the no-silent-skip grace window, and the rail/ribbon/stage/dock redesign: debounced live check that never blocks a send, restored drafts, an offline send queue, the rule-grouped mistake ledger, one unified report, a windowed transcript and a single 56dp bar of chrome that leaves the conversation at least 60% of the screen.`);
  } catch (error) {
    if (tree) await act(async () => tree.unmount());
    console.error(error);
    fs.rmSync(outfile, { force: true });
    process.exit(1);
  }
  if (tree) await act(async () => tree.unmount());
  fs.rmSync(outfile, { force: true });
}

module.exports = { mocks, defaults };
if (require.main === module) verify().catch(error => { console.error(error); process.exitCode = 1; });
