import { useEffect, useMemo, useRef, useState } from 'react';
import { checkAnswer, type CorrectionResult } from '@/lib/conversationCorrections';
import type { SharedLanguage } from '@/lib/sharedLevel';

/**
 * The draft is checked while it is being typed — never as a gate.
 *
 * The check is debounced so a fast typist does not run the engine on every
 * keystroke, and it only reads the local rule packs. It reports counts for the
 * thin bar under the composer; sending is never blocked by it.
 */

export const LIVE_CHECK_DELAY_MS = 250;

export interface LiveCheck {
  result: CorrectionResult | null;
  /** Words still needed to reach the level's minimum, 0 when complete. */
  shortBy: number;
  words: number;
  minWords: number;
  errors: number;
  warnings: number;
  ready: boolean;
}

export function useLiveCheck(input: {
  text: string;
  language: SharedLanguage;
  vocabulary: ReadonlySet<string>;
  minWords: number;
  model?: string | null;
  enabled: boolean;
}): LiveCheck {
  const { text, language, vocabulary, minWords, model, enabled } = input;
  const [debounced, setDebounced] = useState(text);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (timer.current) clearTimeout(timer.current);
    if (!text.trim()) {
      setDebounced('');
      return;
    }
    timer.current = setTimeout(() => setDebounced(text), LIVE_CHECK_DELAY_MS);
    return () => { if (timer.current) clearTimeout(timer.current); };
  }, [text]);

  const result = useMemo(() => {
    if (!enabled || !debounced.trim()) return null;
    return checkAnswer(debounced, { language, vocabulary, minWords, model });
  }, [enabled, debounced, language, vocabulary, minWords, model]);

  const words = result?.words ?? 0;
  const errors = result?.errorCount ?? 0;
  const warnings = result?.warnCount ?? 0;
  return {
    result,
    words,
    minWords,
    shortBy: Math.max(0, minWords - words),
    errors,
    warnings,
    ready: words >= minWords && errors === 0,
  };
}
