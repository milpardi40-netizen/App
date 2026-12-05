// «اتاق مکالمه» — level agreement, the A2 ceiling, the local correction engine,
// lesson auto-advance and four-seat conference rotation, against the real libs.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const esbuild = require('esbuild');

let checks = 0;
const ok = (condition, label) => { assert.ok(condition, label); checks += 1; };
const eq = (actual, expected, label) => { assert.deepEqual(actual, expected, label); checks += 1; };

(async () => {
  const outfile = path.resolve('node_modules/.cache/conversation-rooms-test.cjs');
  const stubNative = {
    name: 'stub-native',
    setup(build) {
      build.onResolve({ filter: /^react-native$/ }, () => ({ path: 'react-native', namespace: 'stub' }));
      build.onResolve({ filter: /^@react-native-async-storage\/async-storage$/ }, () => ({ path: 'async-storage', namespace: 'stub' }));
      build.onResolve({ filter: /^expo$/ }, () => ({ path: 'expo', namespace: 'stub' }));
      build.onResolve({ filter: /milo-chat-foreground/ }, () => ({ path: 'milo-chat-foreground', namespace: 'stub' }));
      build.onResolve({ filter: /^@\// }, (args) => {
        const base = path.resolve(args.path.replace(/^@\//, ''));
        const candidates = [base, `${base}.ts`, `${base}.tsx`, `${base}.js`, path.join(base, 'index.ts'), path.join(base, 'index.tsx')];
        const found = candidates.find(candidate => { try { return fs.statSync(candidate).isFile(); } catch { return false; } });
        return { path: found || base };
      });
      build.onLoad({ filter: /.*/, namespace: 'stub' }, (args) => {
        if (args.path === 'react-native') return { contents: 'module.exports = { Platform: { OS: "ios" } };', loader: 'js' };
        if (args.path === 'expo') return { contents: 'module.exports = { requireNativeModule: () => ({}) };', loader: 'js' };
        if (args.path === 'milo-chat-foreground') return { contents: 'module.exports = { startChatForegroundService: () => {}, stopChatForegroundService: () => {} };', loader: 'js' };
        return { contents: 'module.exports = { getItem: async () => null, setItem: async () => {}, removeItem: async () => {}, multiGet: async () => [] };', loader: 'js' };
      });
    },
  };
  await esbuild.build({
    stdin: {
      contents: "export * from './lib/conversationRoom'; export * from './lib/conversationCorrections'; export * from './lib/roomVocabulary'; export * from './lib/sharedLevel'; export * from './lib/turnConversation'; export * from './lib/mistakeLedger'; export * from './lib/transcriptWindow'; export * from './lib/roomOutbox'; export * from './lib/roomDraft';",
      resolveDir: '.',
    },
    bundle: true, platform: 'node', format: 'cjs', outfile, plugins: [stubNative],
  });
  const mod = { exports: {} };
  new Function('module', 'exports', 'require', fs.readFileSync(outfile, 'utf8'))(mod, mod.exports, require);
  const api = mod.exports;

  // ---------- the A2 ceiling and the two modes ----------
  eq(api.GUIDED_MAX_LEVEL, 2, 'guided practice stops at A2');
  eq(api.ROOM_MAX_MEMBERS, 4, 'conference rooms are four-seat');
  eq([...api.GUIDED_LEVELS], [0, 1, 2], 'only Pre-A1, A1 and A2 can be proposed');
  ok(api.guidedAllowed([0, 1, 2]), 'three lower bands may run guided');
  ok(!api.guidedAllowed([1, 3]), 'a B1 partner blocks guided mode');
  ok(!api.guidedAllowed([2, null]), 'an unknown level never silently unlocks guided');
  eq(api.suggestedMode([0, 4]), 'free', 'Pre-A1 → B2 is a free conversation');
  eq(api.suggestedMode([2, 2]), 'guided', 'A2 → A2 is guided');
  eq(api.suggestedMode([1, 5]), 'free', 'A1 → C1 is free');

  // ---------- event codec ----------
  const proposal = { kind: 'propose', id: 'p1', by: 'u1', language: 'en', mode: 'guided', levelId: 1, note: 'سلام' };
  eq(api.decodeRoomEvent(api.encodeRoomEvent(proposal)), proposal, 'a proposal survives the wire');
  eq(api.decodeRoomEvent('lesson:en-a1-greetings'), { kind: 'lesson', by: '', lessonId: 'en-a1-greetings', lessonIndex: -1 }, 'the shipped lesson marker still works');
  eq(api.decodeRoomEvent('room:v1:{"kind":"propose","id":"p2","by":"u1","language":"en","mode":"guided","levelId":4}'), null, 'a B2 guided proposal is rejected by the codec');
  eq(api.decodeRoomEvent('room:v1:{not json'), null, 'a broken marker never throws');
  eq(api.decodeRoomEvent('just a normal answer'), null, 'plain text is not a room event');
  eq(api.decodeRoomEvent(api.encodeRoomEvent({ kind: 'settings', by: 'u1', maxMembers: 9 })).maxMembers, 4, 'the seat cap cannot be exceeded from a client');

  // ---------- the room reducer ----------
  let clock = Date.parse('2026-12-05T10:00:00Z');
  const message = (id, senderId, body, type = 'system') => {
    clock += 1000;
    return { id, conversationId: 'c1', senderId, type, body, createdAt: new Date(clock).toISOString(), mediaPath: null, replyTo: null, readAt: null };
  };
  const log = [
    message('m1', 'u1', api.encodeRoomEvent(proposal)),
    message('m2', 'u2', api.encodeRoomEvent({ kind: 'accept', id: 'p1', by: 'u2' })),
    message('m3', 'u2', api.encodeRoomEvent({ kind: 'lesson', by: 'u2', lessonId: 'en-a1-greetings', lessonIndex: 0 })),
    message('m4', 'u1', 'Hello, how are you?', 'text'),
  ];
  let state = api.roomStateFromMessages(log, 'u1', { partnerId: 'u2', language: 'en', myLevelId: 1, partnerLevelId: 1 });
  ok(api.roomAgreed(state), 'an accepted proposal opens the room');
  eq(state.settings.mode, 'guided');
  eq(state.settings.levelId, 1);
  eq(state.settings.lessonId, 'en-a1-greetings');
  eq(state.settings.autoAdvance, true, 'auto-advance is on by default');
  eq(state.members.map(member => member.id), ['u1', 'u2'], 'both seats are known');
  eq(api.pendingProposalFor(state, 'u1'), null, 'nothing is waiting after acceptance');
  eq(state.lessonStartedAt, log[2].createdAt, 'the lesson marker is the session boundary');

  const pendingLog = [message('n1', 'u2', api.encodeRoomEvent({ ...proposal, id: 'p9', by: 'u2' }))];
  const pendingState = api.roomStateFromMessages(pendingLog, 'u1', { partnerId: 'u2' });
  eq(api.pendingProposalFor(pendingState, 'u1').id, 'p9', 'the invitee sees the pending request');
  eq(api.pendingProposalFor(pendingState, 'u2'), null, 'the proposer never sees their own request as incoming');
  ok(api.myPendingProposal(pendingState, 'u2'), 'the proposer sees their own waiting request');
  ok(!api.roomAgreed(pendingState), 'a pending request does not open the room');

  const declined = api.roomStateFromMessages([
    ...pendingLog,
    message('n2', 'u1', api.encodeRoomEvent({ kind: 'decline', id: 'p9', by: 'u1' })),
  ], 'u1', { partnerId: 'u2' });
  eq(declined.proposals[0].status, 'declined');
  ok(!api.roomAgreed(declined), 'a declined request leaves the room closed');

  // ---------- conference seats, leaving and host handover ----------
  const joinLog = [
    message('j1', 'u1', api.encodeRoomEvent({ kind: 'join', by: 'u1', name: 'سارا', avatarEmoji: '🌸', levelId: 1 })),
    message('j2', 'u2', api.encodeRoomEvent({ kind: 'join', by: 'u2', name: 'امیر', levelId: 2 })),
    message('j3', 'u3', api.encodeRoomEvent({ kind: 'join', by: 'u3', name: 'نگار', levelId: 0 })),
    message('j4', 'u4', api.encodeRoomEvent({ kind: 'join', by: 'u4', name: 'کاوه', levelId: 2 })),
  ];
  let conference = api.roomStateFromMessages(joinLog, 'u1');
  eq(api.activeMembers(conference).map(member => member.id), ['u1', 'u2', 'u3', 'u4'], 'four seats in join order');
  eq(conference.hostId, 'u1', 'the first member hosts');
  conference = api.roomStateFromMessages([...joinLog, message('j5', 'u1', api.encodeRoomEvent({ kind: 'leave', by: 'u1' }))], 'u2');
  eq(api.activeMembers(conference).map(member => member.id), ['u2', 'u3', 'u4'], 'leaving frees the seat');
  eq(conference.hostId, 'u2', 'the host hands over to the longest-present member');
  ok(api.hasLeft(conference, 'u1'), 'the leaver is remembered');
  eq(api.activeMembers(api.roomStateFromMessages([...joinLog, ...joinLog.map((entry, index) => message(`x${index}`, entry.senderId, api.encodeRoomEvent({ kind: 'leave', by: entry.senderId })))] , 'u1')).length, 0, 'an empty room has no seats');

  // ---------- rotation for three and four seats ----------
  const answer = (id, senderId) => message(id, senderId, 'A answer.', 'text');
  const four = ['u1', 'u2', 'u3', 'u4'];
  let rotation = api.conferenceTurnState([], four, 5, 'u1');
  eq(rotation.speakerId, 'u1', 'the first seat opens the first mission');
  ok(rotation.myTurn);
  eq(api.nextSpeaker(rotation), 'u2', 'the next seat is announced');
  rotation = api.conferenceTurnState([answer('a1', 'u1')], four, 5, 'u2');
  eq(rotation.speakerId, 'u2');
  ok(rotation.myTurn);
  rotation = api.conferenceTurnState([answer('a1', 'u1'), answer('a2', 'u2'), answer('a3', 'u3'), answer('a4', 'u4')], four, 5, 'u2');
  eq(rotation.missionIndex, 1, 'the mission advances after every seat spoke');
  eq(rotation.speakerId, 'u2', 'the starter rotates so nobody always opens');
  eq(rotation.order, ['u2', 'u3', 'u4', 'u1']);
  const three = api.conferenceTurnState([answer('a1', 'u1'), answer('a2', 'u2'), answer('a3', 'u3')], ['u1', 'u2', 'u3'], 3, 'u3');
  eq(three.missionIndex, 1, 'three seats also complete a mission');
  eq(three.speakerId, 'u2');
  const finished = api.conferenceTurnState(Array.from({ length: 20 }, (_, index) => answer(`f${index}`, four[index % 4])), four, 5, 'u1');
  ok(finished.finished, 'the lesson finishes after every mission');
  eq(finished.progress, 100);
  eq(api.nextSpeaker(finished), null);

  // ---------- lesson cursor ----------
  eq(api.nextLessonIndex(0, 9), { index: 1, total: 9, finishedLevel: false }, 'lesson 1 → lesson 2');
  eq(api.nextLessonIndex(8, 9), { index: 8, total: 9, finishedLevel: true }, 'the last lesson ends the level');
  eq(api.previousLessonIndex(0, 9), 0, 'there is no lesson before the first');
  eq(api.previousLessonIndex(4, 9), 3);

  // ---------- the local correction engine ----------
  const enVocab = api.vocabularyUpToLevel('en', 2);
  ok(enVocab.size > 400, `English A2 vocabulary is real (${enVocab.size} words)`);
  for (const language of ['en', 'ru', 'tr', 'de', 'fr', 'es', 'iq']) {
    ok(api.vocabularySize(language, 2) > 100, `${language}: level vocabulary is built from the real course`);
  }
  ok(api.vocabularyUpToLevel('en', 2).size > api.vocabularyUpToLevel('en', 0).size, 'a higher level knows more words');

  const check = (text, extra = {}) => api.checkAnswer(text, { language: 'en', vocabulary: enVocab, ...extra });
  const clean = check('I go to school every day.');
  eq(clean.errorCount, 0, 'a correct sentence is not punished');
  eq(clean.tokens.map(token => token.text).join(''), 'I go to school every day.', 'the sentence is rebuilt exactly');

  const agree = check('I am agree with you.');
  ok(agree.errorCount > 0, '«I am agree» is an error');
  ok(agree.issues.some(issue => issue.ruleId === 'en-agree'), 'the rule is named');
  ok(agree.tokens.some(token => token.state === 'error' && token.suggestion), 'the red word carries a fix');

  const third = check("He don't like coffee.");
  ok(third.issues.some(issue => issue.ruleId === 'en-third-s'), 'third person is caught');

  const typo = check('I go to scool every day.');
  const spelling = typo.issues.find(issue => issue.ruleId === 'spelling');
  ok(spelling, 'a one-edit typo is red');
  eq(spelling.suggestion, 'school', 'and the taught word is suggested');

  const unknown = check('I like quantum physics.');
  ok(unknown.issues.some(issue => issue.ruleId === 'outside-level'), 'an unknown word is only amber');
  ok(!unknown.issues.some(issue => issue.ruleId === 'outside-level' && issue.severity === 'error'), 'never call an unknown word an error');

  const persian = check('I go to school سلام.');
  ok(persian.issues.some(issue => issue.ruleId === 'script'), 'the wrong alphabet is red');

  const repeat = check('I go to to school.');
  ok(repeat.issues.some(issue => issue.ruleId === 'repeat'), 'a repeated word is red');

  const modelled = check('I would like a cup of tea.', { model: 'I would like a cup of tea.' });
  eq(modelled.errorCount, 0, 'the lesson model is always allowed');

  ok(check('Hello').issues.some(issue => issue.ruleId === 'punctuation'), 'missing end punctuation is a hint');
  ok(api.checkAnswer('Я иду в Москва.', { language: 'ru', vocabulary: api.vocabularyUpToLevel('ru', 2) }).issues.some(issue => issue.ruleId === 'ru-prep-case'), 'Russian case rule fires');
  ok(api.checkAnswer('Ben var ev.', { language: 'tr', vocabulary: api.vocabularyUpToLevel('tr', 2) }).issues.some(issue => issue.ruleId === 'tr-ben-var'), 'Turkish possession rule fires');
  ok(api.checkAnswer('Ich habe 20 Jahre.', { language: 'de', vocabulary: api.vocabularyUpToLevel('de', 2) }).issues.some(issue => issue.ruleId === 'de-age'), 'German age rule fires');
  ok(api.checkAnswer('Je suis 20 ans.', { language: 'fr', vocabulary: api.vocabularyUpToLevel('fr', 2) }).issues.some(issue => issue.ruleId === 'fr-age'), 'French age rule fires');
  ok(api.checkAnswer('Yo soy 20 años.', { language: 'es', vocabulary: api.vocabularyUpToLevel('es', 2) }).issues.some(issue => issue.ruleId === 'es-age'), 'Spanish age rule fires');
  ok(api.checkAnswer('انی ارید مای.', { language: 'iq', vocabulary: api.vocabularyUpToLevel('iq', 2) }).issues.some(issue => ['iq-script', 'iq-persian-ye', 'iq-persian-kaf'].includes(issue.ruleId)), 'Iraqi Persian letters are flagged');

  eq(api.editDistance('school', 'scool', 2), 1, 'one transposition is one edit');
  ok(api.editDistance('school', 'quantum', 2) > 2, 'unrelated words are far');

  // ---------- free-mode scoring ----------
  const freeText = 'I usually drink tea in the morning. What do you drink?';
  const freeCheck = check(freeText);
  const free = api.scoreFreeTurn(freeText, freeCheck, { partnerText: 'I drink coffee in the morning.', minWords: 6 });
  ok(free.score > 60, `a real free answer scores well (${free.score})`);
  ok(free.interaction >= 80, 'asking back and following the partner is rewarded');
  const weak = api.scoreFreeTurn('Yes.', api.checkAnswer('Yes.', { language: 'en', vocabulary: enVocab }), { partnerText: 'I drink coffee.', minWords: 6 });
  ok(weak.score < free.score, 'a one-word answer scores lower');
  ok(typeof free.positiveFa === 'string' && free.positiveFa.length > 0, 'feedback is written in Persian');

  // ---------- guided plans still come from the real lessons ----------
  const lessons = api.lessonsOfLevel(1, 'en');
  ok(lessons.length > 3, `A1 English has ${lessons.length} lessons to walk through`);
  const plan = api.buildLessonTurnPlan(lessons[0], 'en');
  eq(plan.levelLabel, 'A1');
  ok(plan.turns.length === 4, 'A1 keeps four missions per lesson');
  const report = api.buildRoomReport(state, [
    { id: 'u1', answers: 4, words: 30, score: 82, errors: 1, warnings: 2, spoken: 1, voiceNotes: 1 },
    { id: 'u2', answers: 4, words: 26, score: 74, errors: 3, warnings: 1, spoken: 0, voiceNotes: 0 },
  ], 1);
  eq(report.members.length, 2);
  eq(report.averageScore, 78);
  eq(report.answers, 8);
  eq(report.errors, 4);
  eq(report.levelLabel, 'A1');

  // ---------- the redesign primitives: fixes, ledger, window, queue --------
  // «اصلاح و ارسال دوباره» may only touch definite errors.
  const phrase = api.checkAnswer('I am agree with you.', { language: 'en', vocabulary: enVocab, minWords: 3 });
  eq(api.applySuggestions(phrase), 'I agree with you.', 'a replaced phrase loses its extra words, not just one');
  ok(api.hasApplicableFix(phrase), 'the fix is offered when it changes something');
  const repeated = api.checkAnswer('I go go to school.', { language: 'en', vocabulary: enVocab, minWords: 3 });
  eq(api.applySuggestions(repeated), 'I go to school.', 'a repeated word is removed with its space');
  const amberOnly = api.checkAnswer('I drink kombucha every morning.', { language: 'en', vocabulary: new Set(['i', 'drink', 'every', 'morning']), minWords: 3 });
  ok(amberOnly.warnCount > 0 && amberOnly.errorCount === 0, 'an unknown word is amber, not red');
  eq(api.applySuggestions(amberOnly), 'I drink kombucha every morning.', 'an amber word is never rewritten');
  ok(!api.hasApplicableFix(amberOnly), 'no fix is offered when nothing is definite');

  // The ledger groups by rule, keeps the worst severity and counts repetitions.
  const ledger = api.buildMistakeLedger([
    { id: 'm1', result: phrase },
    { id: 'm2', result: api.checkAnswer('I am agree with her.', { language: 'en', vocabulary: enVocab, minWords: 3 }) },
    { id: 'm3', result: amberOnly },
  ]);
  eq(ledger.answers, 3);
  eq(ledger.errors, 2);
  eq(ledger.entries[0].ruleId, 'en-agree', 'the most repeated definite rule comes first');
  eq(ledger.entries[0].count, 2, 'the same rule is counted, not listed twice');
  eq(ledger.entries[0].messageIds, ['m1', 'm2'], 'the ledger can jump back to each answer');
  ok(ledger.entries.every(entry => entry.severity === 'error' || entry.ruleId !== 'en-agree'), 'a rule that was ever red stays red');
  eq(ledger.affectedAnswers, 67, 'two of three answers had a definite error');
  ok(ledger.practiceFa.length > 10, 'the ledger ends in a concrete practice');
  eq(api.ledgerBadgeFa(ledger), '۲ خطا', 'the rail badge uses Persian digits');
  eq(api.ledgerBadgeFa(api.buildMistakeLedger([])), 'بی‌خطا');
  eq(api.buildMistakeLedger([{ id: 'm3', result: amberOnly }]).entries[0].severity, 'warn');

  // A long transcript renders one page at a time.
  eq(api.transcriptWindow(0, 1), { start: 0, end: 0, hiddenBefore: 0, hasOlder: false });
  eq(api.transcriptWindow(12, 1), { start: 0, end: 12, hiddenBefore: 0, hasOlder: false }, 'a short room is never windowed');
  eq(api.transcriptWindow(500, 1), { start: 460, end: 500, hiddenBefore: 460, hasOlder: true }, 'a 500-message room mounts 40 bubbles');
  eq(api.transcriptWindow(500, 3).start, 380, 'each page adds forty more');
  eq(api.transcriptWindow(500, 99).start, 0, 'the window never runs past the start');
  eq(api.growWindow(0), 2, 'the window always grows by one page');
  ok(api.showsDivider(40, 2) && !api.showsDivider(41, 2), 'mission dividers survive windowing');

  // The outbox keeps a failed send, in order, and never invents a status.
  const entry = (id, at, status = 'queued') => ({
    id, conversationId: 'c1', kind: 'text', body: `answer ${id}`, spoken: false, scope: 'free',
    createdAt: new Date(Date.parse('2026-12-05T10:00:00Z') + at * 1000).toISOString(),
    status, attempts: 0, error: null,
  });
  const queued = api.enqueue([entry('a', 0)], entry('b', 1));
  eq(api.pendingCount(queued, 'c1'), 2);
  eq(api.pendingCount(queued, 'c2'), 0, 'the queue is per conversation');
  eq(api.retryable(queued, 'c1').map(item => item.id), ['a', 'b'], 'the oldest queued answer is retried first');
  const sending = api.markSending(queued, 'a');
  eq(sending[0].attempts, 1);
  eq(api.retryable(sending, 'c1').map(item => item.id), ['b'], 'an in-flight answer is not sent twice');
  const failed = api.markFailed(sending, 'a', 'شبکه در دسترس نیست.');
  eq(failed[0].status, 'failed');
  eq(failed[0].error, 'شبکه در دسترس نیست.');
  eq(api.retryable(failed, 'c1').map(item => item.id), ['a', 'b'], 'a failed answer is retryable again');
  eq(api.dropEntry(failed, 'a').map(item => item.id), ['b'], 'a delivered answer leaves the queue');
  eq(api.OUTBOX_STATUS_FA.failed.includes('تلاش دوباره'), true, 'the failure text tells the learner what to do');
  // A restart mid-send must not leave a phantom «sending» entry forever.
  const parsed = api.parseOutbox(JSON.stringify([entry('a', 0, 'sending'), { junk: true }, null]));
  eq(parsed.length, 1);
  eq(parsed[0].status, 'queued', 'an interrupted send comes back as queued');
  eq(api.parseOutbox('not json'), []);
  eq(api.parseOutbox(null), []);
  eq(api.parseOutbox(JSON.stringify({ id: 'x' })), []);
  eq(api.enqueue(Array.from({ length: 80 }, (_, index) => entry(`e${index}`, index)), entry('last', 99)).length, 60, 'the queue is capped so storage cannot grow forever');

  // Drafts are keyed per conversation *and* lesson.
  eq(api.draftKey('c1', 'en-a1-1'), api.draftKey('c1', 'en-a1-1'));
  ok(api.draftKey('c1', 'en-a1-1') !== api.draftKey('c1', 'en-a1-2'), 'two lessons never share a draft');
  ok(api.draftKey('c1', 'free') !== api.draftKey('c2', 'free'), 'two rooms never share a draft');

  console.log(`Conversation rooms: ${checks} checks passed — level agreement, A2 ceiling, local corrections in 7 languages, auto-advance cursor, four-seat rotation, definite-only fixes, the rule-grouped mistake ledger, transcript windowing and the offline send queue.`);
})().catch(error => { console.error(error); process.exit(1); });
