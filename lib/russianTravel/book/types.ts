import type { LinearTravelItem, LinearTravelLesson } from '../linear';
import { toPersianDigits } from '../../format';
import { bookPdfPage, bookSectionForPage, BOOK_SECTIONS } from './manifest';
export type BookRow = {
  anchor: string;
  /** Transcribed Russian label/frame, before a disclosed correction or expansion. */
  sourceRu: string;
  fa: string;
  variants?: readonly (readonly [ru: string, fa: string])[];
  practice?: 'speak' | 'listen' | 'read';
  note?: string;
  /** Used for letter NAMES only, never represented as an isolated phoneme. */
  speechText?: string;
  correction?: string;
};
export type BookPage = { printedPage: number; title: string; rows: readonly BookRow[] };
export type BookItem = LinearTravelItem & {
  book: { printedPage: number; pdfPage: number; row: number; variant: number; anchor: string; sourceRu: string; decision: 'retained' | 'split' | 'corrected' };
};
export type BookLesson = Omit<LinearTravelLesson, 'items'> & { printedPage: number; pdfPage: number; items: BookItem[] };
export function buildBookLessons(pages: readonly BookPage[]): BookLesson[] {
  return pages.map((page, index) => {
    const section = bookSectionForPage(page.printedPage);
    const pdfPage = bookPdfPage(page.printedPage);
    if (!section || !pdfPage || !page.rows.length) throw Error('Invalid book page');
    const id = `rtb-p${page.printedPage}-v1`;
    const items = page.rows.flatMap((row, rowIndex): BookItem[] => {
      const variants = row.variants ?? [[row.sourceRu, row.fa]];
      return variants.map(([ru, fa], variant) => ({
        id: `${id}:${row.anchor}:${variant + 1}`,
        kind: row.practice === 'read' ? 'usage' : /\s/.test(ru) ? /[.!?]$/.test(ru) ? 'sentence' : 'phrase' : 'word',
        ru: row.practice === 'read' ? '' : ru, fa,
        parts: [], sourceRefs: [`book:pdf:${pdfPage}:${row.anchor}:${variant + 1}`],
        speechText: row.speechText,
        listenOnly: row.practice === 'listen' || /…|\.\.\./.test(ru),
        annotation: [row.note, row.correction ? `اصلاح آموزشی: ${row.correction}` : ''].filter(Boolean).join('\n') || undefined,
        sourceLabel: `کتاب · صفحهٔ چاپی ${toPersianDigits(page.printedPage)} · فایل ${toPersianDigits(pdfPage)}`,
        originalText: row.correction && (row.practice === 'read' || row.sourceRu !== ru) ? row.sourceRu : undefined,
        book: { printedPage: page.printedPage, pdfPage, row: rowIndex + 1, variant: variant + 1, anchor: row.anchor, sourceRu: row.sourceRu,
          decision: row.correction ? 'corrected' : row.variants ? 'split' : 'retained' },
      }));
    });
    return { id, number: index + 1, title: page.title, section: BOOK_SECTIONS.indexOf(section), chapter: section.title,
      situation: `به ترتیب صفحهٔ چاپی ${toPersianDigits(page.printedPage)}. ترجمه‌ها و توضیح‌های اصلاحی اپ از متن اصلی مشخص شده‌اند؛ صدا تولیدشده است، نه صوت ناشر.`,
      printedPage: page.printedPage, pdfPage, items };
  });
}
