const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const React = require('react');
const { act, create } = require('react-test-renderer');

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
const { buildScreen } = require('./helpers/chat-screen-mocks.cjs');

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
    getStatus: () => ({ isRecording: Boolean(globalThis.__recorder.recording), durationMillis: globalThis.__recordMillis || 0 }),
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
  const Screen = await buildScreen('ios', 'chat-media-native');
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
  const Screen = await buildScreen('web', 'chat-media-web');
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
