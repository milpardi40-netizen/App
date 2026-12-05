/**
 * Local progress for the unified «واژه‌های شاخص» page.
 *
 * This is the piece that makes the learner's marks REAL. In the old split, «بلدم / نیاز به مرور»
 * lived in a private store that nothing else read, so marking a word changed nothing. Here the mark
 * directly drives the practice queue:
 *   • «بلدم»      → status `known`  → the word leaves the practice queue.
 *   • «نیاز به مرور» → status `review` → the word stays and is pulled to the front of the next session.
 *   • (no mark)   → the word is new and stays in the queue.
 *
 * Everything stays on the device (AsyncStorage on native, localStorage on web). One document per
 * language, keyed by the stable word id from `keyWordsUnified`. No Supabase, no token.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import { notifyLearningChange } from './learningChanges';
import type { LanguageId } from './languages/registry';
import type { UnifiedKeyWord } from './keyWordsUnified';

export type KeyWordStatus = 'known' | 'review';

/**
 * One practice round is a short, focused session — not the whole course. The queue is review-first,
 * then new words in teaching order, sliced to this many cards. Finishing a round and tapping
 * «مرور دوباره» starts the next round, so a course with thousands of words stays approachable.
 */
export const KEY_WORDS_SESSION_SIZE = 12;

export interface KeyWordsProgress {
  version: 1;
  words: Record<string, { status: KeyWordStatus; updatedAt: string }>;
}

export const EMPTY_KEY_WORDS_PROGRESS: KeyWordsProgress = { version: 1, words: {} };

export function keyWordsStorageKey(language: LanguageId): string {
  return `milo.keywords.v1.${language}`;
}

function parse(raw: string | null): KeyWordsProgress {
  if (!raw) return EMPTY_KEY_WORDS_PROGRESS;
  try {
    const value = JSON.parse(raw) as Partial<KeyWordsProgress>;
    const words: KeyWordsProgress['words'] = {};
    for (const [id, entry] of Object.entries(value.words ?? {})) {
      if (entry && (entry.status === 'known' || entry.status === 'review') && typeof entry.updatedAt === 'string') {
        words[id] = { status: entry.status, updatedAt: entry.updatedAt };
      }
    }
    return { version: 1, words };
  } catch {
    return EMPTY_KEY_WORDS_PROGRESS;
  }
}

async function readRaw(key: string): Promise<string | null> {
  return Platform.OS === 'web' ? window.localStorage.getItem(key) : AsyncStorage.getItem(key);
}

export async function loadKeyWordsProgress(language: LanguageId): Promise<KeyWordsProgress> {
  try {
    return parse(await readRaw(keyWordsStorageKey(language)));
  } catch {
    return EMPTY_KEY_WORDS_PROGRESS;
  }
}

export async function saveKeyWordsProgress(language: LanguageId, progress: KeyWordsProgress): Promise<void> {
  try {
    const raw = JSON.stringify(progress);
    if (Platform.OS === 'web') window.localStorage.setItem(keyWordsStorageKey(language), raw);
    else await AsyncStorage.setItem(keyWordsStorageKey(language), raw);
    notifyLearningChange();
  } catch {
    /* Local-only progress; a storage failure must never block the page. */
  }
}

export function statusOf(progress: KeyWordsProgress, id: string): KeyWordStatus | 'new' {
  return progress.words[id]?.status ?? 'new';
}

export function knownCount(progress: KeyWordsProgress): number {
  return Object.values(progress.words).filter(entry => entry.status === 'known').length;
}

/**
 * The practice queue: every word the learner does not yet know. Words flagged «نیاز به مرور» come
 * first (they asked to see them again), then new words in teaching order. `known` words are excluded,
 * so the queue is never padded with things the learner already marked as learned.
 */
export function buildKeyWordsQueue(words: readonly UnifiedKeyWord[], progress: KeyWordsProgress): UnifiedKeyWord[] {
  const review: UnifiedKeyWord[] = [];
  const fresh: UnifiedKeyWord[] = [];
  for (const word of words) {
    const status = statusOf(progress, word.id);
    if (status === 'known') continue;
    if (status === 'review') review.push(word);
    else fresh.push(word);
  }
  return [...review, ...fresh];
}

export interface UseKeyWordsProgressResult {
  progress: KeyWordsProgress;
  ready: boolean;
  /** Set a word's mark. The mark is the source of truth for the practice queue. */
  mark: (id: string, status: KeyWordStatus) => void;
}

export function useKeyWordsProgress(language: LanguageId): UseKeyWordsProgressResult {
  const [progress, setProgress] = useState<KeyWordsProgress>(EMPTY_KEY_WORDS_PROGRESS);
  const [ready, setReady] = useState(false);
  const latest = useRef(progress);
  latest.current = progress;

  useEffect(() => {
    let alive = true;
    setReady(false);
    void loadKeyWordsProgress(language).then(value => {
      if (!alive) return;
      setProgress(value);
      setReady(true);
    });
    return () => { alive = false; };
  }, [language]);

  const mark = useCallback((id: string, status: KeyWordStatus) => {
    const current = latest.current;
    if (current.words[id]?.status === status) return;
    const next: KeyWordsProgress = {
      version: 1,
      words: { ...current.words, [id]: { status, updatedAt: new Date().toISOString() } },
    };
    latest.current = next;
    setProgress(next);
    void saveKeyWordsProgress(language, next);
  }, [language]);

  return { progress, ready, mark };
}
