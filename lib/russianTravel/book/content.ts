import { BOOK_PRELIMINARY_PAGES } from './preliminary';
import { BOOK_CHAPTER01_PAGES } from './chapter01';
import { BOOK_CHAPTER02_PAGES } from './chapter02';
import { BOOK_CHAPTER02_CONTINUED } from './chapter02Continuation';
import { BOOK_REMAINING_CHAPTERS } from './remainingChapters';
import { BOOK_HISTORICAL_GUIDE } from './historicalGuide';
import { buildBookLessons } from './types';
import { BOOK_SECTIONS, bookPdfPage } from './manifest';

export const BOOK_PAGES = [...BOOK_PRELIMINARY_PAGES, ...BOOK_CHAPTER01_PAGES, ...BOOK_CHAPTER02_PAGES, ...BOOK_CHAPTER02_CONTINUED, ...BOOK_REMAINING_CHAPTERS, ...BOOK_HISTORICAL_GUIDE];
/** No sort, mission remap, dialogue-first insertion, deduplication or quiz filler. */
export const BOOK_LESSONS = buildBookLessons(BOOK_PAGES);
export const bookLessonFor = (id: string) => BOOK_LESSONS.find(l => l.id === id);
export const BOOK_PAGE_LEDGER = BOOK_SECTIONS.flatMap(section => Array.from({length:section.end-section.start+1}, (_,offset) => {
  const printedPage=section.start+offset;
  const lesson=BOOK_LESSONS.find(l=>l.printedPage===printedPage);
  return { printedPage, pdfPage:bookPdfPage(printedPage)!, section:section.id,
    status:lesson?'adapted' as const:'pending' as const,
    lessonId:lesson?.id, rows:lesson?new Set(lesson.items.map(i=>i.book.anchor)).size:0, items:lesson?.items.length??0 };
}));
// Full page/row coverage, including a separately labelled historical companion.
// This is an edited learning adaptation with linked original pages, not a verbatim edition
// or a certification of physical-device speech quality/current travel regulations.
export const BOOK_RELEASE_READY = BOOK_PAGE_LEDGER.length === 229 && BOOK_PAGE_LEDGER.every(p=>p.status==='adapted');
export const BOOK_COVERAGE = {
  sourceBodyPages: BOOK_PAGE_LEDGER.length,
  adaptedPreviewPages: BOOK_PAGE_LEDGER.filter(p=>p.status==='adapted').length,
  pendingPages: BOOK_PAGE_LEDGER.filter(p=>p.status==='pending').map(p=>p.printedPage),
  completeBook: BOOK_RELEASE_READY,
};
