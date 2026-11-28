import { travelPilotFor, type TravelPilot } from './pilot';
import type { Task } from '@/lib/englishSupplement/content';

export const usesEnglishTravelTemplate = (id: string) => !!travelPilotFor(id);
export type EnglishTravelSession = {
  version: 1; stage: number; sentenceIndex: number;
  checks: Record<string, boolean>; built: string[]; speakingAverage?: number; completedAt?: number;
};
export const newEnglishTravelSession = (): EnglishTravelSession => ({ version: 1, stage: 0, sentenceIndex: 0, checks: {}, built: [] });
export function travelEnglishChecks(lesson: TravelPilot): Task[] {
  return lesson.number === 1 ? [
    { id: `${lesson.id}:word`, skill: 'grammar', prompt: 'کدام واژه یعنی «داروخانه»؟', options: ['банк', 'аптека', 'метро'], answers: ['аптека'], explanation: 'аптека یعنی داروخانه.' },
    { id: `${lesson.id}:read`, skill: 'reading', prompt: 'کدام جمله جای مترو را می‌پرسد؟', options: ['Вот метро.', 'Где метро?'], answers: ['Где метро?'], explanation: 'Где یعنی کجا.' },
    { id: `${lesson.id}:write`, skill: 'writing', prompt: 'به روسی بنویس: این هم مترو.', answers: ['Вот метро.'], explanation: 'Вот метро. برای نشان‌دادن مترو است.' },
  ] : [
    { id: `${lesson.id}:word`, skill: 'grammar', prompt: 'پاسخ مثبت کدام است؟', options: ['нет', 'да', 'спасибо'], answers: ['да'], explanation: 'да یعنی بله.' },
    { id: `${lesson.id}:read`, skill: 'reading', prompt: 'پاسخ به «Спасибо!» کدام است؟', options: ['Спасибо!', 'Пожалуйста!'], answers: ['Пожалуйста!'], explanation: 'Пожалуйста! در پاسخ به تشکر یعنی خواهش می‌کنم.' },
    { id: `${lesson.id}:write`, skill: 'writing', prompt: 'به روسی بنویس: متشکرم!', answers: ['Спасибо!'], explanation: 'Спасибо! یعنی متشکرم.' },
  ];
}
export function travelSentencePattern(lesson: TravelPilot, i: number): string {
  return lesson.number === 1 ? i === 0 ? 'Где + مکان؟' : 'Вот + مکان.' : i === 0 ? 'تشکر: Спасибо!' : 'پاسخ به تشکر: Пожалуйста!';
}
export function validateEnglishTravelSession(id: string, s: EnglishTravelSession): void {
  const lesson = travelPilotFor(id);
  const natural = (n: unknown): n is number => typeof n === 'number' && Number.isSafeInteger(n) && n >= 0;
  if (!lesson || !s || s.version !== 1 || !natural(s.stage) || s.stage > 9 || !natural(s.sentenceIndex) || s.sentenceIndex >= lesson.sentences.length ||
    !s.checks || typeof s.checks !== 'object' || Array.isArray(s.checks) || !Object.entries(s.checks).every(([key, value]) => travelEnglishChecks(lesson).some(t => t.id === key) && typeof value === 'boolean') ||
    !Array.isArray(s.built) || new Set(s.built).size !== s.built.length || !s.built.every(key => lesson.sentences.some(t => t.id === key)) ||
    (s.speakingAverage !== undefined && (!Number.isFinite(s.speakingAverage) || s.speakingAverage < 0 || s.speakingAverage > 100)) ||
    (s.completedAt !== undefined && (!natural(s.completedAt) || !s.completedAt))) throw new Error('Invalid English-template travel session');
}
