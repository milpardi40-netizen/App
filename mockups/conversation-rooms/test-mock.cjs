const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

/** The room preview must render every scenario, with no undefined/NaN leakage. */
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const script = /<script>([\s\S]*?)<\/script>/.exec(html)[1];

const elements = new Map();
const make = id => {
  const el = { id, innerHTML: '', dataset: {}, classList: { toggle() {}, add() {}, remove() {} }, closest: () => null };
  elements.set(id, el);
  return el;
};
['rail', 'screen', 'notes'].forEach(make);
const document = { getElementById: id => elements.get(id), querySelectorAll: () => [], addEventListener: () => {} };

let checks = 0;
const ok = (condition, label) => { assert.ok(condition, label); checks += 1; };
const run = new Function('document', 'window', `${script};return {SCENES,act,reset,screen:()=>document.getElementById('screen').innerHTML,notes:()=>document.getElementById('notes').innerHTML,rail:()=>document.getElementById('rail').innerHTML};`);
const api = run(document, {});

ok(api.SCENES.length === 8, 'eight scenarios are previewed');
for (const scene of api.SCENES) {
  api.reset(scene.id);
  const out = api.screen();
  ok(out.length > 400, `${scene.id}: renders a full screen`);
  ok(!/undefined|NaN|\[object Object\]/.test(out), `${scene.id}: no placeholder leakage`);
  ok(api.notes().includes('محلی روی دستگاه'), `${scene.id}: the local-engine honesty note is present`);
  ok(api.rail().includes(scene.id), `${scene.id}: reachable from the rail`);
}

api.reset('shared');
ok(api.screen().includes('سطح مشترک شما'), 'the shipped shared-level card is preserved');
ok(api.screen().includes('درس ۱ از ۲۹'), 'the lesson counter is shown');
ok(!/B1|B2|C1/.test(api.screen().replace(/B1 تا C1/g, '')), 'no dialogue level above A2 is offered');

api.reset('ask');
ok(api.screen().includes('منتظر پاسخ سارا'), 'the requester waits for an answer');
api.act('negotiate');
ok(api.screen().includes('Pre-A1') && api.screen().includes('A2'), 'only Pre-A1…A2 can be proposed');
ok(!/data-level="3"/.test(api.screen()), 'B1 cannot be proposed');
api.act('propose');
ok(api.screen().includes('منتظر پاسخ سارا'), 'sending returns to the waiting card');

api.reset('incoming');
for (const label of ['پذیرش', 'رد', 'پیشنهاد سطح دیگر']) {
  ok(api.screen().includes(label), `the invitee can ${label}`);
}
api.act('accept');
ok(api.screen().includes('مأموریت این نوبت'), 'accepting opens the guided lesson');

api.reset('guided');
ok(/class="err"/.test(api.screen()), 'a wrong word is red');
ok(api.screen().includes('بررسی محلی'), 'the bubble carries the local label');
api.act('word', 'am');
ok(api.screen().includes('I agree'), 'tapping the red word shows the fix');

api.reset('advance');
ok(api.screen().includes('ثانیهٔ دیگر'), 'the five-second countdown is shown');
api.act('pause');
ok(api.screen().includes('ادامه'), 'the countdown can be paused');

api.reset('free');
ok(api.screen().includes('مکالمهٔ آزاد'), 'a B1 partner makes the room free');
ok(!api.screen().includes('مأموریت این نوبت'), 'free rooms have no lesson mission');
ok(/class="warn"/.test(api.screen()), 'an out-of-level word is amber, not red');
ok(api.screen().includes('امتیاز این پاسخ آزاد'), 'the free answer is scored');

api.reset('conference');
ok(api.screen().includes('این اتاق ۴ نفر جا دارد'), 'four seats');
ok(api.screen().includes('نوبت:') && api.screen().includes('بعد:'), 'the rotation is announced');
const before = api.screen();
api.act('skip');
ok(api.screen() !== before, 'skipping moves the turn');
api.act('invite');
ok(api.screen().includes('کد دعوت این اتاق'), 'inviting shows a room code');

api.reset('report');
ok(api.screen().includes('امتیاز هر نفر'), 'the report scores each member');
ok(api.screen().includes('میانگین امتیاز اتاق'), 'the room average is shown');

for (const kind of ['text', 'speech', 'voice']) {
  api.reset('guided');
  api.act('mode', kind);
  ok(api.screen().includes('نوشتاری') && api.screen().includes('گفتاری → متن') && api.screen().includes('پیام صوتی'), `${kind}: exactly the three content kinds`);
}
ok(!/تصویر|ویدیو|استیکر/.test(api.screen()), 'no extra attachment kinds in the room');

console.log(`PASS conversation-room preview: ${checks} checks across ${api.SCENES.length} scenarios.`);
