const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const esbuild = require('esbuild');

/**
 * Behaviour contract for «مکالمه با زبان‌آموز دیگر».
 *
 * The screen layout is deliberately unchanged; these checks pin the behaviour
 * that was approved in mockups/peer-conversation-behavior:
 *   1. the two sides of a turn carry different roles and different sentences,
 *   2. the mission gate is enforced before sending and explains itself,
 *   3. scoring separates coverage / pronunciation / interaction and does not
 *      reward copying the mission,
 *   4. Iraqi practice uses the real Iraqi course at every level,
 *   5. a silent partner offers the solo room instead of a dead end.
 */

const stubNative = {
  name: 'stub-native',
  setup(build) {
    build.onResolve({ filter: /^react-native$/ }, () => ({ path: 'react-native', namespace: 'stub' }));
    build.onResolve({ filter: /^@react-native-async-storage\/async-storage$/ }, () => ({ path: 'async-storage', namespace: 'stub' }));
    build.onResolve({ filter: /^expo$/ }, () => ({ path: 'expo', namespace: 'stub' }));
    build.onResolve({ filter: /milo-chat-foreground/ }, () => ({ path: 'milo-chat-foreground', namespace: 'stub' }));
    build.onResolve({ filter: /^@\// }, (args) => {
      const base = path.resolve(args.path.replace(/^@\//, ''));
      const candidates = [base, `${base}.ts`, `${base}.tsx`, `${base}.js`, path.join(base, 'index.ts'), path.join(base, 'index.tsx'), path.join(base, 'index.js')];
      const found = candidates.find(candidate => {
        try { return fs.statSync(candidate).isFile(); } catch { return false; }
      });
      return { path: found || base };
    });
    build.onLoad({ filter: /.*/, namespace: 'stub' }, (args) => {
      if (args.path === 'react-native') return { contents: 'module.exports = { Platform: { OS: "ios" } };', loader: 'js' };
      if (args.path === 'expo') return { contents: 'module.exports = { requireNativeModule: () => ({}) };', loader: 'js' };
      if (args.path === 'milo-chat-foreground') {
        return { contents: 'module.exports = { startChatForegroundService: () => {}, stopChatForegroundService: () => {} };', loader: 'js' };
      }
      return { contents: 'module.exports = { getItem: async () => null, setItem: async () => {}, removeItem: async () => {}, multiGet: async () => [] };', loader: 'js' };
    });
  },
};

let checks = 0;
const ok = (condition, label) => { assert.ok(condition, label); checks += 1; };

(async () => {
  const outfile = path.resolve('node_modules/.cache/conversation-behavior-test.cjs');
  await esbuild.build({
    stdin: {
      contents: "export * from './lib/sharedLevel'; export * from './lib/turnConversation';",
      resolveDir: '.',
    },
    bundle: true,
    platform: 'node',
    format: 'cjs',
    outfile,
    plugins: [stubNative],
  });
  const mod = { exports: {} };
  new Function('module', 'exports', 'require', fs.readFileSync(outfile, 'utf8'))(mod, mod.exports, require);
  const api = mod.exports;

  const message = (id, senderId, body, seconds = Number(id)) => ({
    id: String(id),
    conversationId: 'conversation',
    senderId,
    type: 'text',
    body,
    mediaPath: null,
    readAt: null,
    createdAt: new Date(2026, 0, 1, 0, 0, seconds).toISOString(),
  });

  // --- 1. Role-differentiated turns in every language and level -------------
  const languages = ['en', 'ru', 'tr', 'de', 'fr', 'es', 'iq'];
  let distinctTurns = 0;
  for (const language of languages) {
    for (const levelId of [0, 1, 2, 3, 4, 5]) {
      const lessons = api.lessonsOfLevel(levelId, language);
      ok(lessons.length > 0, `${language} L${levelId} has conversation lessons`);
      const plan = api.buildLessonTurnPlan(lessons[0], language);
      ok(plan.language === language, `${language} L${levelId} plan keeps its language`);
      for (const turn of plan.turns) {
        ok(turn.first.text !== turn.second.text, `${language} L${levelId} ${turn.id}: the two sides are not the same sentence`);
        ok(Boolean(turn.first.roleFa) && Boolean(turn.second.roleFa), `${language} L${levelId} ${turn.id}: both sides have a role`);
        ok(turn.second.roleFa === 'پاسخ‌دهنده', `${language} L${levelId} ${turn.id}: the second side answers`);
        ok(turn.second.askBack === true, `${language} L${levelId} ${turn.id}: the answering side hands the turn back`);
        ok(Boolean(turn.first.sample) && Boolean(turn.second.sample), `${language} L${levelId} ${turn.id}: a lesson scaffold exists`);
        distinctTurns += 1;
      }
    }
  }

  // --- 2. The mission gate explains itself instead of silently accepting ----
  const enPlan = api.buildLessonTurnPlan(api.lessonsOfLevel(2, 'en')[0], 'en');
  const answerPrompt = enPlan.turns[0].second;
  ok(api.isAnswerOnMission('hello', answerPrompt) === false, 'a bare greeting cannot carry a turn');
  ok(typeof api.missionGateReason('hello', answerPrompt) === 'string', 'the gate returns a Persian reason');
  ok(api.missionGateReason('hello', answerPrompt).length > 10, 'the reason is a full sentence, not a code');
  ok(api.isAnswerOnMission('random weather banana', answerPrompt) === false, 'off-topic text is blocked');
  ok(api.missionGateReason(answerPrompt.text, answerPrompt) === null, 'the mission sentence itself passes the gate');
  ok(api.isAnswerOnMission('', answerPrompt) === false, 'an empty answer is blocked');

  // --- 3. Honest, separated scoring ----------------------------------------
  const model = answerPrompt.text;
  const original = `${model.replace(/[.?!]$/, '')} because I really enjoy it with my family. What about you?`;
  const copyFeedback = api.feedbackForTurnAnswer(model, answerPrompt, { channel: 'text' });
  const ownFeedback = api.feedbackForTurnAnswer(original, answerPrompt, { channel: 'text', partnerText: enPlan.turns[0].first.text });

  ok(copyFeedback.copied === true, 'a verbatim copy is detected');
  ok(ownFeedback.copied === false, 'an original answer is not flagged as a copy');
  ok(copyFeedback.score < ownFeedback.score, `copying scores lower than an own answer (${copyFeedback.score} < ${ownFeedback.score})`);
  ok(copyFeedback.ownWords === 0, 'a copy owns none of its content words');
  ok(ownFeedback.ownWords > 0, 'an original answer owns some of its words');
  ok(copyFeedback.pronunciation === null, 'a typed answer never invents a pronunciation score');
  ok(ownFeedback.pronunciation === null, 'a typed original answer has no pronunciation score either');
  ok(typeof copyFeedback.similarity === 'number' && typeof copyFeedback.interaction === 'number', 'coverage and interaction are reported separately');
  ok(copyFeedback.similarity > ownFeedback.similarity - 1, 'a copy covers the mission sentence fully');
  ok(/رونویسی|خودت/.test(copyFeedback.correction), 'the copy correction tells the learner to build their own sentence');

  const spoken = api.feedbackForTurnAnswer(model, answerPrompt, { channel: 'voice' });
  ok(typeof spoken.pronunciation === 'number', 'a spoken rendition of the model sentence is scored for pronunciation');
  const spokenFree = api.feedbackForTurnAnswer('Totally unrelated spoken sentence about something else entirely.', answerPrompt, { channel: 'voice' });
  ok(spokenFree.pronunciation === null, 'a free spoken answer with no reference is not given a fake accent score');

  const askedBack = api.feedbackForTurnAnswer(`${model.replace(/[.?!]$/, '')} and I like it a lot. And you?`, answerPrompt, { partnerText: enPlan.turns[0].first.text });
  const noQuestion = api.feedbackForTurnAnswer(`${model.replace(/[.?!]$/, '')} and I like it a lot.`, answerPrompt, { partnerText: enPlan.turns[0].first.text });
  ok(askedBack.interaction > noQuestion.interaction, 'asking back raises interaction, message count does not');

  // --- 4. Report: no reward for copying, no count-driven interaction --------
  const buildSession = (plan, bodyOf) => {
    const rows = [];
    for (let index = 0; index < plan.turns.length * 2; index += 1) {
      const turn = plan.turns[Math.floor(index / 2)];
      const prompt = index % 2 === 0 ? turn.first : turn.second;
      rows.push(message(index + 1, index % 2 === 0 ? 'partner' : 'me', bodyOf(prompt, index)));
    }
    return api.turnStateFromMessages(rows, plan, 'me');
  };
  const copyState = buildSession(enPlan, prompt => prompt.text);
  const ownState = buildSession(enPlan, (prompt, index) => (
    index % 2 === 0 ? prompt.text : `${prompt.text.replace(/[.?!]$/, '')} because it matters to me every single day. What about you?`
  ));
  const copyReport = api.evaluateTurnConversation(enPlan, copyState, 'me');
  const ownReport = api.evaluateTurnConversation(enPlan, ownState, 'me');
  ok(copyState.finished && ownState.finished, 'both sessions complete');
  ok(copyReport.overall < ownReport.overall, `a copied session scores below an original one (${copyReport.overall} < ${ownReport.overall})`);
  ok(copyReport.pronunciation === null, 'a fully typed report shows no pronunciation number');
  ok(copyReport.spokenAnswers === 0, 'no spoken answers were counted');
  ok(copyReport.errors.some(error => error.title === 'رونویسی از مأموریت'), 'the report names copying as an improvement point');
  ok(ownReport.interaction > copyReport.interaction, 'interaction follows real ask-backs');
  for (const key of ['overall', 'fluency', 'vocabulary', 'interaction', 'similarity']) {
    ok(copyReport[key] >= 0 && copyReport[key] <= 100, `${key} stays 0-100`);
  }

  // Spoken answers are only credited when the screen marked them as spoken.
  const spokenIds = new Set(ownState.sessionAnswers.filter(item => item.senderId === 'me').map(item => item.id));
  const spokenReport = api.evaluateTurnConversation(enPlan, ownState, 'me', { spokenMessageIds: spokenIds });
  ok(spokenReport.spokenAnswers > 0, 'marked spoken answers are analysed');

  // --- 5. Iraqi: real course, Arabic missions, every level ------------------
  const iqCounts = [0, 1, 2, 3, 4, 5].map(levelId => api.lessonsOfLevel(levelId, 'iq').length);
  ok(iqCounts.every(count => count > 0), `Iraqi has lessons at every level: ${iqCounts.join('/')}`);
  const iqPlan = api.buildLessonTurnPlan(api.lessonsOfLevel(2, 'iq')[0], 'iq');
  ok(iqPlan.language === 'iq', 'the Iraqi plan never falls back to English');
  ok(iqPlan.turns.every(turn => /[\u0600-\u06FF]/.test(turn.first.text) && /[\u0600-\u06FF]/.test(turn.second.text)), 'Iraqi missions are written in Arabic script');
  ok(api.hasTargetLanguageText('هلا بيك', 'iq') === true, 'an Iraqi answer is accepted');
  ok(api.hasTargetLanguageText('hello', 'iq') === false, 'an English answer is not accepted as Iraqi');
  const iqPrompt = iqPlan.turns[0].second;
  ok(api.isAnswerOnMission(iqPrompt.text, iqPrompt) === true, 'the Iraqi model sentence passes its own gate');
  const iqLesson = api.lessonsOfLevel(0, 'iq')[0];
  ok(api.findSharedLesson(iqLesson.id)?.language === 'iq', 'an Iraqi lesson id resolves back to Iraqi');

  // --- 6. Screen wiring (the layout is unchanged, the behaviour is wired) ---
  const screen = fs.readFileSync('features/chat/screens/HumanConversation.tsx', 'utf8');
  // The conversation screen was split into room components; the same cards and
  // the same wording must still exist, wherever they now live.
  const roomCards = ['TurnReportCard', 'LessonStage', 'RoomLessonList', 'SharedLevelCard']
    .map(name => fs.readFileSync(`features/chat/rooms/${name}.tsx`, 'utf8'))
    .join('\n');
  const screenAndCards = `${screen}\n${roomCards}`;
  ok(/const gateReason = missionGateReason\(clean, state\.currentPrompt\)/.test(screen), 'the send path enforces the mission gate');
  ok(/if \(gateReason\) \{[\s\S]{0,400}setScaffoldOpen\(true\)/.test(screen), 'a missed mission opens the lesson scaffold');
  ok(/sendAnswer\(text, 'voice'\)/.test(screen), 'spoken answers are marked as spoken');
  ok(/PARTNER_WAIT_MS/.test(screen) && /openSoloRoom/.test(screen), 'a silent partner offers the solo room');
  ok(/dialogue-room\/\[language\]/.test(screen), 'the solo escape routes to the dialogue room');
  ok(/CONVERSATION_LANGUAGES/.test(screen) && /toConversationLanguage\(language\)/.test(screen), 'unsupported conversation languages are guarded');
  ok(screenAndCards.includes('نکته‌های قابل بهبود'), 'the report heading is honest');
  ok(!screenAndCards.includes('خطاهای مهم'), 'the old error heading is gone');
  ok(/metric\('شباهت به درس', report\.similarity\)/.test(screenAndCards), 'the report shows coverage');
  ok(/metric\('تلفظ', report\.pronunciation\)/.test(screenAndCards), 'the report shows pronunciation');
  ok(/styles\.missionCard/.test(screenAndCards) && /styles\.statusCard/.test(screenAndCards) && /styles\.answerCard/.test(screenAndCards), 'the existing card structure is intact');

  console.log(`Conversation behaviour checks passed: ${checks} assertions, ${distinctTurns} role-split turns across 7 languages × 6 levels`);
  console.log(`  copy session ${copyReport.overall}% vs original session ${ownReport.overall}% · Iraqi lessons per level ${iqCounts.join('/')}`);
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
