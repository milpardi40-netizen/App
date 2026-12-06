import type { CorrectionIssue, CorrectionResult } from './conversationCorrections';
import { toPersianDigits } from './format';

/**
 * «دفتر خطا» — the same mistake, counted once per rule.
 *
 * The local engine already names every rule it fires. Grouping those names over
 * a whole session turns scattered red words into a short, honest study list:
 * «سه بار agree را با am آوردی». No AI, no new data — only what was already
 * computed on the device.
 */

export interface LedgerEntry {
  ruleId: string;
  titleFa: string;
  detailFa: string;
  severity: 'error' | 'warn';
  count: number;
  /** Distinct words the rule fired on, most recent first, capped for display. */
  words: string[];
  suggestions: string[];
  /** Ids of the messages this rule appeared in, so the room can jump back. */
  messageIds: string[];
}

export interface MistakeLedger {
  entries: LedgerEntry[];
  errors: number;
  warnings: number;
  rules: number;
  /** Share of answers that produced at least one definite error (0–100). */
  affectedAnswers: number;
  answers: number;
  practiceFa: string;
}

const RULE_PRACTICE_FA: Record<string, string> = {
  'en-agree': 'در درس «معرفی خود» جمله‌های I agree / I think را بلند بگو.',
  'en-third-s': 'پنج جمله با he/she/it بساز و فعل را با s تمام کن.',
  'en-a-an': 'ده اسم را با a/an بگو و بلند تکرار کن.',
  'spelling': 'واژه‌های قرمز را از درس همان سطح یک بار بنویس و بلند بخوان.',
  'script': 'پاسخ را با الفبای همان زبان بنویس؛ حروف فارسی را حذف کن.',
  'repeat': 'جمله را آرام بخوان و واژهٔ تکراری را حذف کن.',
  'punctuation': 'پایان هر جمله نقطه یا علامت سؤال بگذار.',
  'outside-level': 'واژه‌های کهربایی را با واژه‌های سادهٔ همان درس عوض کن.',
  'iq-persian-ye': 'در عراقی «ی» را «ي» و «ک» را «ك» بنویس.',
};

export const practiceHintFor = (ruleId: string): string =>
  RULE_PRACTICE_FA[ruleId] ?? 'یک بار دیگر همان جمله را با اصلاح پیشنهادی بنویس و بلند بخوان.';

export function buildMistakeLedger(
  answers: readonly { id: string; result: CorrectionResult }[],
): MistakeLedger {
  const byRule = new Map<string, LedgerEntry>();
  let errors = 0;
  let warnings = 0;
  let affected = 0;
  for (const answer of answers) {
    const issues: CorrectionIssue[] = answer.result.issues;
    if (issues.some(issue => issue.severity === 'error')) affected += 1;
    for (const issue of issues) {
      if (issue.severity === 'error') errors += 1;
      else warnings += 1;
      const existing = byRule.get(issue.ruleId);
      if (!existing) {
        byRule.set(issue.ruleId, {
          ruleId: issue.ruleId,
          titleFa: issue.titleFa,
          detailFa: issue.detailFa,
          severity: issue.severity,
          count: 1,
          words: issue.word ? [issue.word] : [],
          suggestions: issue.suggestion ? [issue.suggestion] : [],
          messageIds: [answer.id],
        });
        continue;
      }
      existing.count += 1;
      // A rule that ever produced a definite error stays an error in the ledger.
      if (issue.severity === 'error') existing.severity = 'error';
      if (issue.word && !existing.words.includes(issue.word)) existing.words.unshift(issue.word);
      if (issue.suggestion && !existing.suggestions.includes(issue.suggestion)) existing.suggestions.unshift(issue.suggestion);
      if (!existing.messageIds.includes(answer.id)) existing.messageIds.push(answer.id);
    }
  }
  const entries = [...byRule.values()]
    .map(entry => ({ ...entry, words: entry.words.slice(0, 4), suggestions: entry.suggestions.slice(0, 3) }))
    .sort((a, b) => (a.severity === b.severity ? b.count - a.count : a.severity === 'error' ? -1 : 1));
  const top = entries[0];
  const practiceFa = !answers.length
    ? 'هنوز پاسخی ثبت نشده است.'
    : !top
      ? 'در این نشست خطای قطعی پیدا نشد؛ همین روند را ادامه بده.'
      : practiceHintFor(top.ruleId);
  return {
    entries,
    errors,
    warnings,
    rules: entries.length,
    affectedAnswers: answers.length ? Math.round((affected / answers.length) * 100) : 0,
    answers: answers.length,
    practiceFa,
  };
}

/** One-line summary for the rail badge. */
export const ledgerBadgeFa = (ledger: MistakeLedger): string =>
  ledger.errors
    ? `${toPersianDigits(ledger.errors)} خطا`
    : ledger.warnings ? `${toPersianDigits(ledger.warnings)} نکته` : 'بی‌خطا';
