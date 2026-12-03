/**
 * Text preparation for device speech synthesis (TTS) in the Arabic courses.
 *
 * The Arabic lessons are meant to be written, reviewed and heard exactly as authored, so this
 * helper deliberately changes almost nothing: it only removes characters that a speech engine
 * turns into noise or silence, and it normalises whitespace so a sentence is read as one breath.
 *
 * Kept there (never stripped):
 *   • harakat / tashkeel — the engine needs them to pick the right vowels in Gulf and Iraqi words;
 *   • the hamza and madda carriers — they change the pronunciation;
 *   • «» and other punctuation — engines treat them as a short pause.
 *
 * Removed:
 *   • kashida / tatweel *inside a word* (`بَيــض`), a purely typographic elongation that some
 *     engines try to read as an extra long vowel. A tatweel used as a connector before a quote
 *     (`بـ«غير`) is left alone because it sits at a word edge;
 *   • zero-width and bidi control characters, which make the engine skip or reorder letters;
 *   • repeated spaces, tabs and newlines.
 */

const ELONGATION_TATWEEL = /([\u0621-\u064A])[\u0640]+([\u0621-\u064A])/g;
const CONTROL_CHARS = /[\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g;

export function ttsSafeText(text: string): string {
  let out = String(text ?? '').replace(CONTROL_CHARS, '');
  // Loop because removing one kashida can expose the next one ("بَيـــض").
  let previous = '';
  while (previous !== out) {
    previous = out;
    out = out.replace(ELONGATION_TATWEEL, '$1$2');
  }
  return out.replace(/[\s\u00A0]+/g, ' ').trim();
}
