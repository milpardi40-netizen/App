// Shared CEFR A1 metrics for the Arabic (Emirati) and Iraqi A1 tracks.
const strip = (s) => (s || '').replace(/[\u064b-\u065f\u0670ـ]/g, '');
const tokens = (s) => strip(s).split(/[^\p{L}]+/u).filter(Boolean);
const PROCLITICS = ['وال', 'بال', 'كال', 'فال', 'لل', 'ال', 'و', 'ف', 'ب', 'ل', 'ك'];
function variants(w) {
  const base = strip(w);
  const out = new Set([base]);
  for (const p of PROCLITICS) {
    if (base.startsWith(p)) {
      const rest = base.slice(p.length);
      if (rest.length >= 3) out.add(rest);
    }
  }
  return out;
}
const norm = (w) => {
  const t = strip(w);
  if (t.startsWith('و') && t.length > 3) return t.slice(1);
  return t;
};

function countTarget(target, corpusTokens, corpusPlain) {
  if (/\s/.test(strip(target))) {
    // multi-word target: count occurrences as a plain-text phrase
    const phrase = strip(target).replace(/\s+/g, ' ');
    let n = 0;
    let i = corpusPlain.indexOf(phrase);
    while (i !== -1) { n += 1; i = corpusPlain.indexOf(phrase, i + phrase.length); }
    return n;
  }
  const keys = variants(target);
  return corpusTokens.filter((w) => {
    const ws = variants(w);
    for (const k of keys) if (ws.has(k)) return true;
    return false;
  }).length;
}

function computeTrackMetrics(lessons) {
  const ordered = [...lessons].sort((a, b) => a.order - b.order);
  const checksBySkill = {};
  const targetList = new Map();
  let dialogueTurns = 0;
  let checks = 0;
  let minutes = 0;
  const sentenceTokens = [];
  const inputParts = [];
  for (const l of ordered) {
    dialogueTurns += (l.dialogue || []).length;
    checks += (l.checks || []).length;
    minutes += l.durationMinutes || 0;
    for (const c of l.checks || []) checksBySkill[c.skill] = (checksBySkill[c.skill] || 0) + 1;
    for (const s of l.sentences) {
      const ws = tokens(s.ar);
      sentenceTokens.push(ws.length);
      inputParts.push(s.ar);
      for (const v of s.vocabulary || []) if (v && v.word) targetList.set(strip(v.word), v.word);
    }
    for (const d of l.dialogue || []) inputParts.push(d.ar);
    for (const c of l.checks || []) {
      if (c.audio) inputParts.push(c.audio);
      if (c.source) inputParts.push(c.source);
    }
    
  }
  const sentenceCorpus = ordered.flatMap((l) => l.sentences.map((s) => s.ar)).join(' ');
  const inputCorpus = inputParts.join(' ');
  const sTokens = tokens(sentenceCorpus);
  const iTokens = tokens(inputCorpus);
  const sPlain = strip(sentenceCorpus);
  const iPlain = strip(inputCorpus);
  const exposuresSentence = [];
  const exposuresInput = [];
  for (const [target] of targetList) {
    exposuresSentence.push(countTarget(target, sTokens, sPlain));
    exposuresInput.push(countTarget(target, iTokens, iPlain));
  }
  const mean = (xs) => Math.round((xs.reduce((a, b) => a + b, 0) / xs.length) * 100) / 100;
  return {
    lessons: ordered.length,
    sentences: sentenceTokens.length,
    dialogueTurns,
    checks,
    checksBySkill,
    targets: targetList.size,
    avgSentenceTokens: Math.round((sentenceTokens.reduce((a, b) => a + b, 0) / sentenceTokens.length) * 100) / 100,
    maxSentenceTokens: Math.max(...sentenceTokens),
    targetExposureInSentences: mean(exposuresSentence),
    targetExposureInInput: mean(exposuresInput),
    targetsSingleExposureInSentences: exposuresSentence.filter((n) => n === 1).length,
    targetsNeverInSentences: exposuresSentence.filter((n) => n === 0).length,
    totalMinutes: minutes,
    lessonIds: ordered.map((l) => l.id),
    lessonTitlesFa: ordered.map((l) => l.title),
  };
}

module.exports = { computeTrackMetrics, strip, tokens, norm, variants };
