/**
 * A long conversation must stay smooth.
 *
 * Only a window of the transcript is rendered. The newest page is always shown;
 * «پیام‌های قدیمی‌تر» grows the window one page at a time, so a 500-message room
 * never mounts 500 bubbles at once.
 */

export const TRANSCRIPT_PAGE = 40;

export interface TranscriptWindow {
  start: number;
  end: number;
  hiddenBefore: number;
  hasOlder: boolean;
}

export function transcriptWindow(total: number, pages = 1, pageSize = TRANSCRIPT_PAGE): TranscriptWindow {
  const size = Math.max(1, pageSize);
  const count = Math.max(0, total);
  const visible = Math.min(count, Math.max(1, pages) * size);
  const start = Math.max(0, count - visible);
  return { start, end: count, hiddenBefore: start, hasOlder: start > 0 };
}

export const growWindow = (pages: number): number => Math.max(1, pages) + 1;

/**
 * Mission dividers must survive windowing: the first rendered row of a page may
 * sit in the middle of a mission, so its divider is still drawn.
 */
export function showsDivider(index: number, groupSize: number): boolean {
  const size = Math.max(1, groupSize);
  return index % size === 0;
}
