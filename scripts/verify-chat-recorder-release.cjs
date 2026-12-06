const assert = require('node:assert/strict');
const React = require('react');
const { act, create } = require('react-test-renderer');
const { buildScreen } = require('./helpers/chat-screen-mocks.cjs');

/**
 * Regression guard for the Android support-chat crash:
 *
 *   Error: The 1st argument cannot be cast to type expo.modules.audio.AudioRecorder
 *   (received class java.lang.Integer)
 *   Caused by: Cannot use shared object that was already released
 *     at isRecording (native) … commitHookEffectListUnmount
 *
 * expo-audio's `useAudioRecorder` releases the native recorder in its own effect
 * cleanup, which React runs BEFORE the composer's cleanup. Any native read after
 * that point (`isRecording`, `getStatus`, `uri`, `stop`) throws and took the whole
 * support screen down. This guard reproduces the exact release order with a mock
 * recorder that throws once released, and asserts:
 *
 *   1. leaving the screen mid-recording never throws,
 *   2. the audio session is handed back to playback mode,
 *   3. status polling stops after unmount (no timer keeps touching the recorder),
 *   4. a microphone permission that resolves after unmount never starts recording,
 *   5. an upload that finishes after unmount never crashes,
 *   6. text sending still works and repeated mount/unmount cycles stay clean.
 */

const RELEASED = 'Cannot use shared object that was already released';

// Faithful stand-in for useReleasingSharedObject + useAudioRecorderState: the
// release cleanup is registered inside the hook (before the composer's own
// effects), and every native access after release throws, exactly like Android.
const EXPO_AUDIO_MOCK = `
  import { useEffect, useState } from 'react';
  export const RecordingPresets={HIGH_QUALITY:{}};
  export const requestRecordingPermissionsAsync=()=>globalThis.__micPromise
    ? globalThis.__micPromise
    : Promise.resolve({granted:globalThis.__micAllowed!==false});
  export const setAudioModeAsync=async mode=>{globalThis.__audioModes.push(mode);};
  export const useAudioRecorder=()=>{
    const api=globalThis.__recorderApi;
    useEffect(()=>()=>{
      // Native release also stops the microphone (AudioRecorder.reset()).
      globalThis.__recorder.released=true;
      globalThis.__recorder.recording=false;
    },[]);
    return api;
  };
  export const useAudioRecorderState=(recorder,interval)=>{
    const [state,setState]=useState(()=>recorder.getStatus());
    useEffect(()=>{
      const timer=setInterval(()=>setState(recorder.getStatus()),interval);
      return ()=>clearInterval(timer);
    },[recorder,interval]);
    return state;
  };
  export const useAudioPlayer=()=>({play(){},pause(){},replace(){}});
  export const useAudioPlayerStatus=()=>({playing:false,currentTime:0,duration:0});
`;

function reset(overrides = {}) {
  Object.assign(globalThis, {
    IS_REACT_ACT_ENVIRONMENT: true,
    __DEV__: false,
    __admin: false,
    __copied: [],
    __sent: [],
    __edits: [],
    __picks: [],
    __pickResult: null,
    __messages: [],
    __subscription: null,
    __recordMillis: 7000,
    __micAllowed: true,
    __micPromise: null,
    __audioModes: [],
    __opened: [],
    __keyboard: null,
    __voiceSendGate: null,
    __recorder: { prepared: false, recording: false, released: false, statusCalls: 0, stopCalls: 0 },
    ...overrides,
  });
  const guard = () => {
    if (globalThis.__recorder.released) throw new Error(RELEASED);
  };
  globalThis.__recorderApi = {
    get isRecording() { guard(); return Boolean(globalThis.__recorder.recording); },
    get uri() { guard(); return 'file:///voice.m4a'; },
    getStatus() {
      guard();
      globalThis.__recorder.statusCalls += 1;
      return { isRecording: Boolean(globalThis.__recorder.recording), durationMillis: globalThis.__recordMillis || 0 };
    },
    prepareToRecordAsync: async () => { guard(); globalThis.__recorder.prepared = true; },
    record: () => { guard(); globalThis.__recorder.recording = true; },
    stop: async () => { guard(); globalThis.__recorder.stopCalls += 1; globalThis.__recorder.recording = false; },
  };
  if (!globalThis.requestAnimationFrame) globalThis.requestAnimationFrame = callback => setTimeout(callback, 0);
}

const pressable = (tree, label) => tree.root.findAllByType('Pressable').find(node => node.props.accessibilityLabel === label);

async function press(tree, label) {
  const node = pressable(tree, label);
  assert.ok(node, `missing control: ${label}`);
  await act(async () => { await node.props.onPress(); });
}

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

async function mount(Screen, tag) {
  let tree;
  await act(async () => {
    tree = create(React.createElement(Screen, { conversationId: 'c1', name: 'پشتیبانی', support: '1' }));
  });
  await act(async () => {});
  assert.ok(pressable(tree, 'افزودن پیوست'), `${tag}: the composer rendered`);
  return tree;
}

async function startVoice(tree) {
  await press(tree, 'افزودن پیوست');
  await press(tree, 'ارسال پیام صوتی');
  assert.ok(globalThis.__recorder.recording, 'recording started before the unmount scenario');
}

(async () => {
  const Screen = await buildScreen('android', 'chat-recorder-release', { 'expo-audio': EXPO_AUDIO_MOCK });

  // ------------------------------------------- 1+2+3: leave mid-recording (the screenshot crash)
  reset();
  let tree = await mount(Screen, 'mid-recording');
  await startVoice(tree);
  await act(async () => { await sleep(300); }); // let the duration poll run at least once
  assert.ok(globalThis.__recorder.statusCalls > 0, 'the composer polls the recording length while recording');
  await act(async () => { await tree.unmount(); }); // must not throw «shared object … already released»
  assert.ok(globalThis.__recorder.released, 'the native recorder was released on unmount');
  assert.ok(
    globalThis.__audioModes.some(mode => mode && mode.allowsRecording === false),
    'the audio session returns to playback mode after leaving mid-recording'
  );
  const callsAfterUnmount = globalThis.__recorder.statusCalls;
  await act(async () => { await sleep(350); });
  assert.equal(globalThis.__recorder.statusCalls, callsAfterUnmount, 'no status poll survives the unmount');

  // ------------------------------------------------ 4: permission resolves after the screen is gone
  reset();
  let resolveMic;
  globalThis.__micPromise = new Promise(resolve => { resolveMic = resolve; });
  tree = await mount(Screen, 'late-permission');
  await press(tree, 'افزودن پیوست');
  await press(tree, 'ارسال پیام صوتی'); // suspends on the permission prompt
  await act(async () => { await tree.unmount(); });
  await act(async () => { resolveMic({ granted: true }); await sleep(20); });
  assert.equal(globalThis.__recorder.prepared, false, 'a late permission never prepares a released recorder');
  assert.equal(globalThis.__recorder.recording, false, 'a late permission never starts the microphone');

  // ------------------------------------------------------- 5: upload finishes after unmount
  reset();
  let releaseUpload;
  globalThis.__voiceSendGate = new Promise(resolve => { releaseUpload = resolve; });
  tree = await mount(Screen, 'late-upload');
  await startVoice(tree);
  await press(tree, 'توقف و ارسال صوت'); // stop() resolves, upload hangs on the gate
  await act(async () => { await tree.unmount(); });
  await act(async () => { releaseUpload(); await sleep(20); });
  assert.equal(globalThis.__sent.filter(item => item.kind === 'voice').length, 1, 'the voice note is still delivered once');

  // ---------------------------------------------------- 6: plain text send + repeated cycles
  reset();
  tree = await mount(Screen, 'text');
  const input = tree.root.findByType('TextInput');
  await act(async () => { input.props.onChangeText('سلام، پیام آزمایشی'); });
  await press(tree, 'ارسال پیام');
  assert.equal(globalThis.__sent.at(-1).body, 'سلام، پیام آزمایشی', 'text sending works with the guarded recorder');
  await act(async () => { await tree.unmount(); });
  for (let cycle = 0; cycle < 3; cycle += 1) {
    reset();
    tree = await mount(Screen, `cycle-${cycle}`);
    await act(async () => { await tree.unmount(); });
  }

  console.log(
    'Support chat recorder release passed: leaving mid-recording never touches the released native recorder, ' +
    'the audio session is restored, polling stops, late permissions/uploads stay inert, and text sending keeps working.'
  );
})().catch(error => {
  console.error(error);
  process.exit(1);
});
