/** Book order, not the authored mission/course order. Never infer missing pages. */
export const BOOK_SOURCE = {
  name: 'RUSSIAN-IN-TRAVEL.pdf',
  sha256: '63460b959f43041a689ec26d53f1c2fac61133cfd60fd09c1725621657eb9d4f',
  pdfPages: 236,
  missingPrintedPages: [9, 10, 224],
} as const;
export function bookPdfPage(printedPage: number): number | undefined {
  if (!Number.isInteger(printedPage)) return undefined;
  if (printedPage >= 3 && printedPage <= 8) return printedPage - 1;
  if (printedPage >= 11 && printedPage <= 223) return printedPage - 3;
  if (printedPage >= 225 && printedPage <= 240) return printedPage - 4;
  return undefined;
}
export const BOOK_SECTIONS = [
  { id: 'alphabet', title: 'الفبای روسی', start: 11, end: 12 },
  { id: 'basic-phrases', title: 'واژه‌های پایه‌ای و پرکاربرد', start: 13, end: 14 },
  { id: 'pronunciation', title: 'تلفظ در زبان روسی', start: 15, end: 18 },
  { id: 'chapter-01', title: 'فصل اول: بعضی از لغات و اصطلاحات مهم کاربردی', start: 19, end: 32 },
  { id: 'chapter-02', title: 'فصل دوم: ورود', start: 33, end: 50 },
  { id: 'chapter-03', title: 'فصل سوم: صرف غذا بیرون از منزل', start: 51, end: 70 },
  { id: 'chapter-04', title: 'فصل چهارم: گشت‌وگذار برون‌شهری', start: 71, end: 104 },
  { id: 'chapter-05', title: 'فصل پنجم: راهنمای خرید', start: 105, end: 142 },
  { id: 'chapter-06', title: 'فصل ششم: بانک و پول', start: 143, end: 152 },
  { id: 'chapter-07', title: 'فصل هفتم: پزشک', start: 153, end: 168 },
  { id: 'chapter-08', title: 'فصل هشتم: بخش مرجع', start: 169, end: 188 },
  { id: 'chapter-09', title: 'فصل نهم: دستور زبان روسی', start: 189, end: 196 },
  { id: 'chapter-10', title: 'فصل دهم: واژه‌نامهٔ روسی–فارسی', start: 197, end: 223 },
  { id: 'travel-guide', title: 'راهنمای سفر به کشور روسیه', start: 225, end: 240 },
] as const;
export type BookSectionId = typeof BOOK_SECTIONS[number]['id'];
export const bookSectionForPage = (page: number) => BOOK_SECTIONS.find(s => page >= s.start && page <= s.end);

/** Manual collation of the six contents images (PDF 2–7); no mission regrouping.
 * These are index anchors, NOT assertions that the teaching content is ready.
 * An anchor may start mid-page. Dictionary/picture supplements stay on their pages.
 */
export const BOOK_CONTENTS: readonly { page: number; title: string }[] = [
  {page:11,title:'الفبای روسی'}, {page:13,title:'واژه‌های پایه‌ای و پرکاربرد'}, {page:15,title:'تلفظ در زبان روسی'},
  {page:19,title:'بعضی از لغات و اصطلاحات مهم کاربردی'},
  {page:33,title:'ورود؛ کنترل پاسپورت'}, {page:34,title:'گمرک'}, {page:35,title:'بار و باربر'}, {page:36,title:'تبدیل پول و ارز'},
  {page:37,title:'کجاست؟؛ رزرو هتل'}, {page:39,title:'اجارهٔ اتومبیل'}, {page:40,title:'تاکسی'}, {page:41,title:'هتل و اردو؛ پذیرش هتل'},
  {page:44,title:'نیازهای عمومی'}, {page:45,title:'تلفن و پست'}, {page:46,title:'مشکلات؛ لباس‌شویی و خشک‌شویی'},
  {page:47,title:'آرایشگاه و سالن زیبایی'}, {page:48,title:'تسویه‌حساب و خروج'}, {page:49,title:'اردو'},
  {page:51,title:'صرف غذا بیرون از منزل؛ زمان وعده‌های غذا'}, {page:52,title:'درخواست و سفارش'}, {page:53,title:'رژیم غذایی'},
  {page:54,title:'صبحانه'}, {page:55,title:'در صورت غذا چیست؟'}, {page:56,title:'پیش‌غذاها'}, {page:57,title:'سوپ‌ها؛ گوشت'},
  {page:58,title:'سبزیجات؛ سیب‌زمینی و برنج'}, {page:59,title:'فروت و میوه‌ها'}, {page:60,title:'دسر'}, {page:61,title:'نوشیدنی‌های غیرالکلی'},
  {page:62,title:'زمان چای و قهوه'}, {page:63,title:'شکایت در رستوران'}, {page:64,title:'صورت‌حساب'}, {page:65,title:'غذاهای سفر؛ پیک‌نیک و ساندویچ'},
  {page:71,title:'گشت‌وگذار برون‌شهری'}, {page:72,title:'هواپیما'}, {page:73,title:'قطار'}, {page:74,title:'اطلاعات'},
  {page:78,title:'اتوبوس'}, {page:79,title:'مترو؛ قایق و کشتی'}, {page:80,title:'سایر وسایل نقلیه'}, {page:81,title:'اتومبیل'},
  {page:82,title:'پرسیدن راه'}, {page:83,title:'پارک اتومبیل'}, {page:84,title:'خرابی و امداد جاده‌ای'}, {page:85,title:'تعمیر'},
  {page:86,title:'تصادف و پلیس'}, {page:87,title:'علائم راهنمایی؛ تماشای دیدنی‌ها'}, {page:88,title:'کجاست؟ کجا هستند؟'},
  {page:89,title:'ورود؛ چه کسی؟ چه؟ چه وقت؟'}, {page:92,title:'استراحت و تفریح؛ سینما و تئاتر؛ باله و کنسرت و اپرا'},
  {page:94,title:'کلوپ‌های شبانه؛ ورزش'}, {page:96,title:'ساحل'}, {page:97,title:'دوستی‌ها؛ آشنایی و معرفی'}, {page:100,title:'هوا و وضع هوا'},
  {page:101,title:'دعوت‌ها'}, {page:102,title:'قرار ملاقات'},
  {page:105,title:'راهنمای خرید؛ مغازه‌ها و فروشگاه‌ها'}, {page:107,title:'خدمات مورد نیاز؛ عبارات عمومی'}, {page:112,title:'داروخانه'},
  {page:114,title:'کتاب‌فروشی و نوشت‌افزار'}, {page:116,title:'برای موها؛ برای بچه‌ها'}, {page:118,title:'دستگاه‌های برقی'},
  {page:120,title:'دوربین؛ فیلم عکاسی و فیلم‌برداری'}, {page:121,title:'تعمیرات'}, {page:122,title:'جواهرفروشی و ساعت‌سازی'},
  {page:123,title:'وسایل اردو؛ پوشاک'}, {page:125,title:'اندازه و سایز'}, {page:126,title:'رنگ‌ها'}, {page:128,title:'آیا اندازه مناسب است؟'},
  {page:129,title:'پوشاک و لوازم فرعی'}, {page:131,title:'کفش'}, {page:132,title:'خواربارفروشی'}, {page:133,title:'عینک‌سازی؛ سیگارفروشی'},
  {page:136,title:'صفحه و نوار و کاست؛ اسباب‌بازی'},
  {page:143,title:'بانک و پول'}, {page:145,title:'پرداخت و دریافت'}, {page:146,title:'پست، تلگراف و تلفن؛ در پستخانه'},
  {page:148,title:'تلگراف و تلکس'}, {page:149,title:'تلفن'}, {page:151,title:'الفبای تلفن'}, {page:152,title:'قیمت‌ها و هزینه‌ها'},
  {page:153,title:'پزشک و بیمار'}, {page:155,title:'اعضای بدن'}, {page:156,title:'تصادف و آسیب‌دیدگی'}, {page:158,title:'بیماری'},
  {page:161,title:'نسخه و دارو'}, {page:162,title:'ویزیت؛ بیمارستان'}, {page:163,title:'دندان‌پزشکی'},
  {page:169,title:'بخش مرجع؛ اهل کجا هستید؟'}, {page:171,title:'اعداد'}, {page:175,title:'سن‌وسال؛ فصل‌ها'}, {page:176,title:'ماه‌ها'},
  {page:177,title:'روزهای هفته و تاریخ'}, {page:178,title:'تبریکات و آرزوها'}, {page:179,title:'تعطیلات؛ ساعت چند است؟'},
  {page:181,title:'اختصارات'}, {page:182,title:'تابلوها و اعلانات'}, {page:184,title:'وضع اضطراری'}, {page:185,title:'اشیای گمشده و سرقت'},
  {page:189,title:'دستور زبان روسی'}, {page:197,title:'واژه‌نامهٔ روسی–فارسی'}, {page:225,title:'راهنمای سفر به کشور روسیه'},
];
// The printed contents lists the 116 headings before 114. Physical body-page order
// governs delivery, so 114 precedes 116 here. Keep that exception explicit.
export const BOOK_INDEX_ORDER_EXCEPTIONS = [{ contentsPdfPage: 5, printedSequence: [116, 116, 114], bodySequence: [114, 116, 116] }] as const;
