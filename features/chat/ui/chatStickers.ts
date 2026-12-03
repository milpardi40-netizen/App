/**
 * Emoji keyboard and sticker board for the user ⇄ manager thread.
 *
 * Everything here is text, so a sticker needs no upload, no bucket and no extra
 * bandwidth: it is a message of type `sticker` whose body is the glyph. The
 * bubble renders those bodies at 52px so a sticker reads as a sticker and not
 * as a stray emoji inside a paragraph.
 */
export const CHAT_EMOJI_GROUPS: ReadonlyArray<{ id: string; label: string; emoji: readonly string[] }> = [
  {
    id: 'faces',
    label: 'چهره‌ها',
    emoji: ['😀', '😁', '😂', '🤣', '😊', '😍', '😘', '😎', '🤩', '🥳', '😇', '🙂', '😉', '😌', '😔', '😢', '😭', '😤', '😡', '🤯', '😴', '🤔', '🤨', '😅'],
  },
  {
    id: 'hands',
    label: 'دست‌ها',
    emoji: ['👍', '👎', '👏', '🙏', '🤝', '💪', '✌️', '🤞', '👌', '🫶', '👋', '🙌', '🤙', '☝️', '👉', '👈'],
  },
  {
    id: 'hearts',
    label: 'دل‌ها',
    emoji: ['❤️', '🧡', '💛', '💚', '💙', '💜', '🤍', '💔', '💯', '✨', '⭐', '🌟', '🔥', '🎉', '🎊', '💫'],
  },
  {
    id: 'life',
    label: 'زندگی',
    emoji: ['📚', '✏️', '📝', '💡', '🎯', '🏆', '⏰', '📅', '☕', '🍵', '🍎', '🌿', '🌸', '☀️', '🌙', '☔'],
  },
];

export const CHAT_STICKERS: readonly string[] = [
  '😍', '🥳', '😂', '🙏', '👍', '💪', '🔥', '🎉',
  '🫶', '🤝', '😎', '🤩', '😴', '🤔', '😭', '😡',
  '💯', '⭐', '❤️', '💛', '🌹', '☕', '📚', '🏆',
];

/** Emoji are inserted into the draft; stickers are sent immediately. */
export function appendEmoji(draft: string, emoji: string): string {
  const base = draft.replace(/\s+$/g, '');
  if (!base) return emoji;
  const needsSpace = !/\s$/.test(draft);
  return `${base}${needsSpace ? ' ' : ''}${emoji}`;
}

/** A single glyph (or glyph run with a joiner) is a sticker, not a sentence. */
export function isStickerGlyph(value: string): boolean {
  const clean = value.trim();
  if (!clean) return false;
  if (clean.length > 8) return false;
  return /^[\p{Extended_Pictographic}\u200d\ufe0f\s]+$/u.test(clean);
}
