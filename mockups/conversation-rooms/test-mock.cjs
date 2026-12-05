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

ok(api.SCENES.length === 13, 'thirteen scenarios are previewed');
for (const scene of api.SCENES) {
  api.reset(scene.id);
  const out = api.screen();
  ok(out.length > 400, `${scene.id}: renders a full screen`);
  ok(!/undefined|NaN|\[object Object\]/.test(out), `${scene.id}: no placeholder leakage`);
  ok(api.notes().includes('محلی روی دستگاه'), `${scene.id}: the local-engine honesty note is present`);
  ok(api.rail().includes(scene.id), `${scene.id}: reachable from the rail`);
}

// ---- the three-layer chrome is on every conversation scene ----------------
for (const id of ['guided', 'advance', 'free', 'conference', 'queue', 'long']) {
  api.reset(id);
  ok(/class="roomrail"/.test(api.screen()), `${id}: one sticky room rail replaces the stacked cards`);
  ok(/class="ring/.test(api.screen()), `${id}: seats are drawn as turn rings`);
  ok(/class="composer"/.test(api.screen()), `${id}: the dock is always at the bottom`);
}
api.reset('guided');
ok(!/class="card mission"/.test(api.screen()), 'the mission card is collapsed by default');
ok(/class="ribbon"/.test(api.screen()), 'the mission lives in a one-line ribbon');
api.act('ribbon');
ok(api.screen().includes('مأموریت این نوبت'), 'the ribbon expands to the full shipped mission card');
api.act('ribbon');
ok(!api.screen().includes('مأموریت این نوبت'), 'and collapses again');

// ---- the room sheet keeps every capability, in four tabs ------------------
api.reset('guided');
api.act('openSheet');
for (const label of ['اتاق', 'سطح', 'درس‌ها', 'گزارش']) {
  ok(api.screen().includes(`data-tab="${{ 'اتاق':'room', 'سطح':'level', 'درس‌ها':'lessons', 'گزارش':'report' }[label]}"`), `the sheet has a ${label} tab`);
}
ok(api.screen().includes('این اتاق ۴ نفر جا دارد'), 'the room tab keeps the seats card');
ok(api.screen().includes('درس ۱ از ۲۹'), 'the room tab keeps the lesson cursor');
api.act('tab', 'level');
ok(api.screen().includes('با چه سطحی گفت‌وگو کنیم؟'), 'the level tab keeps negotiation');
api.act('tab', 'lessons');
ok(api.screen().includes('سطح مشترک شما'), 'the lesson tab keeps the shared-level card');
api.act('closeSheet');
ok(!/class="bsheet"/.test(api.screen()), 'the sheet closes back to the conversation');

// ---- the shipped entry flow ----------------------------------------------
api.reset('shared');
ok(api.screen().includes('سطح مشترک شما'), 'the shipped shared-level card is preserved');
ok(!/B1|B2|C1/.test(api.screen().replace(/#[0-9A-Fa-f]{6}/g, '').replace(/B1 تا C1/g, '')), 'no dialogue level above A2 is offered');
api.act('tab', 'room');
ok(api.screen().includes('درس ۱ از ۲۹'), 'the lesson counter is shown');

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
ok(!/class="bsheet"/.test(api.screen()), 'accepting closes the sheet and starts the lesson');
api.act('ribbon');
ok(api.screen().includes('مأموریت این نوبت'), 'accepting opens the guided lesson');

// ---- corrections moved into the feedback drawer --------------------------
api.reset('guided');
ok(/class="err"/.test(api.screen()), 'a wrong word is still red inside the transcript');
ok(api.screen().includes('بررسی محلی'), 'the bubble carries the local label');
ok(!api.screen().includes('بررسی پاسخ شما'), 'the correction card no longer sits between the messages');
api.act('feedback');
ok(api.screen().includes('بررسی پاسخ شما'), 'the drawer holds the correction card');
ok(api.screen().includes('اصلاح و ارسال دوباره'), 'the drawer offers a corrected resend');
ok(api.screen().includes('I agree with you.'), 'only the definite error is rewritten');
api.act('word', 'am');
ok(api.screen().includes('I agree'), 'tapping the red word shows the fix');
api.act('resend');
ok(!/class="bsheet"/.test(api.screen()), 'resending closes the drawer');

// ---- the live check ------------------------------------------------------
api.reset('guided');
ok(/class="livebar"/.test(api.screen()), 'a thin live-check bar sits under the composer');
ok(api.screen().includes('واژهٔ مشکوک'), 'the live bar counts suspicious words');
ok(/۵\/۴ واژه/.test(api.screen()), 'the live bar shows progress toward the level minimum');
ok(api.screen().includes('data-act="send"'), 'a red draft is still sendable');
api.reset('free');
ok(api.screen().includes('بدون خطای قطعی'), 'a clean free draft says so');

// ---- countdown, free mode, conference ------------------------------------
api.reset('advance');
ok(api.screen().includes('ثانیهٔ دیگر'), 'the five-second countdown is shown in the rail');
api.act('pause');
ok(api.screen().includes('ادامه'), 'the countdown can be paused');

api.reset('free');
ok(api.screen().includes('مکالمهٔ آزاد'), 'a B1 partner makes the room free');
ok(!api.screen().includes('مأموریت این نوبت'), 'free rooms have no lesson mission');
ok(/class="warn"/.test(api.screen()), 'an out-of-level word is amber, not red');
api.act('feedback');
ok(api.screen().includes('امتیاز این پاسخ آزاد'), 'the free answer is scored');

api.reset('conference');
ok(api.screen().includes('نوبت:'), 'the rail names the current speaker');
api.act('openSheet');
ok(api.screen().includes('این اتاق ۴ نفر جا دارد'), 'four seats');
ok(api.screen().includes('بعد:'), 'the next seat is announced');
const before = api.screen();
api.act('skip');
ok(api.screen() !== before, 'skipping moves the turn');
api.act('invite');
ok(api.screen().includes('کد دعوت این اتاق'), 'inviting shows a room code');

// ---- one report, three tabs ---------------------------------------------
api.reset('report');
ok(api.screen().includes('امتیاز هر نفر'), 'the report scores each member');
ok(api.screen().includes('میانگین امتیاز اتاق'), 'the room average is shown');
api.act('reportTab', 'lesson');
ok(api.screen().includes('گزارش پایان مکالمه'), 'the shipped lesson report is a tab of the same sheet');
ok(api.screen().includes('شباهت به درس') && api.screen().includes('تلفظ') && api.screen().includes('تعامل'), 'its three honest metrics are intact');
api.act('reportTab', 'ledger');
ok(api.screen().includes('دفتر خطای این نشست'), 'the mistake ledger is the third tab');

// ---- the mistake ledger --------------------------------------------------
api.reset('ledger');
ok(api.screen().includes('فعل اضافه'), 'the ledger names the rule');
ok(api.screen().includes('۲×'), 'repetitions of one rule are counted, not listed twice');
ok(api.screen().includes('تمرین پیشنهادی'), 'the ledger ends in one concrete practice');
ok(api.screen().includes('هیچ متنی به سرویس هوش مصنوعی فرستاده نمی‌شود'), 'the ledger stays on the device');

// ---- draft + offline queue ----------------------------------------------
api.reset('queue');
ok(api.screen().includes('I am from Iran and I'), 'the unfinished answer is still in the composer');
ok(api.screen().includes('در صف ارسال'), 'the rail reports the queued send');
ok(api.screen().includes('تلاش دوباره'), 'a queued bubble can be retried by tap');
api.act('retry');
ok(!api.screen().includes('در صف ارسال'), 'a delivered answer leaves the queue');

// ---- a long room stays windowed -----------------------------------------
api.reset('long');
const count = () => (api.screen().match(/class="bub/g) || []).length;
ok(count() === 40, 'a 500-message room mounts only forty bubbles');
ok(api.screen().includes('I drink tea number 499.'), 'the newest message is on screen');
ok(!api.screen().includes('I drink tea number 0.'), 'the oldest is not mounted');
ok(api.screen().includes('نمایش ۴۶۰ پیام قدیمی‌تر'), 'the hidden history is one tap away');
api.act('older');
ok(count() === 80, 'the window grows one page at a time');

// ---- exactly three content kinds ----------------------------------------
for (const kind of ['text', 'speech', 'voice']) {
  api.reset('guided');
  api.act('mode', kind);
  ok(api.screen().includes('نوشتاری') && api.screen().includes('گفتاری → متن') && api.screen().includes('پیام صوتی'), `${kind}: exactly the three content kinds`);
}
ok(!/تصویر|ویدیو|استیکر/.test(api.screen()), 'no extra attachment kinds in the room');

console.log(`PASS conversation-room preview: ${checks} checks across ${api.SCENES.length} scenarios.`);
