import type { LearningSentence } from '@/lib/languages/types';
import { TRAVEL_LESSONS, type TravelPhrase } from './content';

export type PilotTask = { kind: 'listen' | 'build' | 'choice'; prompt: string; audio?: string; choices: string[]; correct: number };
export type TravelPilot = {
  id: string; number: number; title: string; goal: string; note: string;
  words: TravelPhrase[]; sentences: LearningSentence[];
  wordCheck: { prompt: string; choices: string[]; correct: number };
  tasks: [PilotTask, PilotTask, PilotTask];
};
const definitions = [
  {
    id: 'rt-alphabet', number: 1, title: 'مترو کجاست؟',
    goal: 'چهار تابلوی کاربردی را بشناس و جای مترو را بپرس.',
    note: 'Где یعنی «کجا»؛ Вот برای نشان‌دادن چیزی به کار می‌رود.',
    wordCheck: { prompt: 'کدام واژه یعنی «داروخانه»؟', choices: ['банк', 'аптека', 'метро'], correct: 1 },
    tasks: [
      { kind: 'listen', prompt: 'بشنو؛ معنی کدام است؟', audio: 'банк', choices: ['تاکسی', 'بانک', 'داروخانه'], correct: 1 },
      { kind: 'build', prompt: 'جملهٔ «مترو کجاست؟» را بساز.', choices: [], correct: 0 },
      { kind: 'choice', prompt: 'در پاسخ به «Где метро?» کدام جمله برای نشان‌دادن مترو مناسب است؟', choices: ['Где метро?', 'Вот метро.'], correct: 1 },
    ] as [PilotTask, PilotTask, PilotTask],
  },
  {
    id: 'rt-sounds', number: 2, title: 'بله، نه و تشکر',
    goal: 'پاسخ مثبت و منفی را بشناس و به تشکر پاسخ بده.',
    note: 'пожалуйста در درخواست یعنی «لطفاً» و در پاسخ به تشکر یعنی «خواهش می‌کنم».',
    wordCheck: { prompt: 'کدام واژه یعنی «نه»؟', choices: ['да', 'спасибо', 'нет'], correct: 2 },
    tasks: [
      { kind: 'listen', prompt: 'بشنو؛ معنی کدام است؟', audio: 'нет', choices: ['بله', 'نه', 'متشکرم'], correct: 1 },
      { kind: 'choice', prompt: 'کسی به تو می‌گوید «Спасибо!»؛ کدام پاسخ مناسب است؟', choices: ['Спасибо!', 'Пожалуйста!'], correct: 1 },
      { kind: 'choice', prompt: 'با پیشنهاد موافقی؛ پاسخ مثبت کدام است؟', choices: ['нет', 'да', 'спасибо'], correct: 1 },
    ] as [PilotTask, PilotTask, PilotTask],
  },
];
// Use exactly the original four entries and two dialogue lines. No alphabet,
// mission role turns, expanded corpus, or change to the canonical 63 lesson IDs.
export const TRAVEL_PILOTS: TravelPilot[] = definitions.map(d => {
  const original = TRAVEL_LESSONS.find(l => l.id === d.id)!;
  return { ...d, words: original.phrases, sentences: original.dialogue.map((p, i) => ({ id: `${d.id}:page-sentence:${i}`, text: p.ru, fa: p.fa, pronunciation: '', vocabulary: [] })) };
});
export const travelPilotFor = (id: string) => TRAVEL_PILOTS.find(p => p.id === id);
/** Legacy three-page preview state: kept readable, never used by the active UI. */
export type PilotSession = {
  version: 1; page: number; sentence: number; task: number;
  wordAnswer: number | null; answers: [number | null, number | null, number | null];
  listeningMode: 'audio' | 'text'; completedAt?: number;
};
export const newPilotSession = (): PilotSession => ({ version: 1, page: 0, sentence: 0, task: 0, wordAnswer: null, answers: [null, null, null], listeningMode: 'audio' });
export function pilotCanFinish(id: string, s: PilotSession): boolean {
  const p = travelPilotFor(id);
  return !!p && s.page === 2 && s.wordAnswer === p.wordCheck.correct && s.answers.every((v, i) => v === p.tasks[i].correct);
}
export function validatePilotSession(id: string, s: PilotSession): void {
  const p = travelPilotFor(id);
  const index = (v: unknown, length: number): v is number => Number.isSafeInteger(v) && (v as number) >= 0 && (v as number) < length;
  if (!p || !s || s.version !== 1 || !index(s.page, 3) || !index(s.sentence, p.sentences.length) || !index(s.task, 3) ||
    !(s.wordAnswer === null || index(s.wordAnswer, p.wordCheck.choices.length)) || !Array.isArray(s.answers) || s.answers.length !== 3 ||
    !s.answers.every((v, i) => v === null || index(v, Math.max(1, p.tasks[i].choices.length))) || !['audio', 'text'].includes(s.listeningMode) ||
    (s.completedAt !== undefined && (!Number.isSafeInteger(s.completedAt) || s.completedAt <= 0 || !pilotCanFinish(id, { ...s, page: 2 })))) throw new Error('Invalid travel pilot session');
}
