# گیت‌های عربی در CI — اماراتی و عراقی

نسخهٔ سند: `ar-ci-v1` · تاریخ: ۲۰۲۶-۱۲-۰۲ · گیت: `validate:arabic-ci`

پیش‌تر هیچ‌یک از گیت‌های عربی در CI اجرا نمی‌شد؛ محتوای شکسته می‌توانست بدون هیچ مانعی بسته‌بندی و منتشر شود (مورد ۶ حسابرسی). اکنون کل مجموعه یک فرمان دارد، یک ورک‌فلوی اختصاصی روی pull request دارد، و سه خط لولهٔ انتشار پیش از بسته‌بندی همان را اجرا می‌کنند. خودِ فهرست گیت‌ها هم گیت دارد تا بی‌صدا کوتاه نشود.

## ۱. یک فرمان، همهٔ گیت‌ها

```
npm run validate:arabic      # ۱۵ گیت، هر دو گویش، Pre-A1 تا C1
npm run validate:arabic-ci   # خودِ همین سیم‌کشی را می‌سنجد
```

| گیت | چه چیزی را قفل می‌کند |
|---|---|
| `validate:arabic-prea1-cefr` | ماتریس Pre-A1 هر دو گویش |
| `validate:iq-prea1` | استاندارد ساختاری Pre-A1 عراقی |
| `validate:arabic-a1` | A1 اماراتی + یکپارچگی صفحهٔ درس (رندر واقعی، تولید، اتاق دیالوگ، A2–C1) |
| `validate:arabic-a1-cefr` | ماتریس A1 |
| `validate:arabic-a2` / `-a2-cefr` | A2 هر دو گویش + ماتریس |
| `validate:arabic-b1` / `-b1-cefr` | B1 هر دو گویش + ماتریس |
| `validate:arabic-b2` / `-b2-cefr` | B2 هر دو گویش + ماتریس |
| `validate:arabic-c1` / `-c1-cefr` | C1 هر دو گویش + ماتریس |
| `validate:arabic-structure` | ۸ جمله در هر درس A1–C1، حجم مستند Pre-A1، مدل `pattern` |
| `validate:arabic-volume` | حجم ورودی هر سطح: واژهٔ تجمعی، هدف‌ها، رشد پله‌ای — `docs/ARABIC-VOLUME-FA.md` |
| `validate:arabic-speech` | صدا فقط TTS، متن ایمن برای موتور، اعلام صادقانه در UI |

`validate:arabic-ci` سه چیز را شرط می‌کند:

1. **هیچ گیتی از زنجیره نیفتد:** هر اسکریپت `validate:arabic*` یا `validate:iq-prea1` در `package.json` باید در زنجیرهٔ `validate:arabic` باشد و برعکس، زنجیره چیز اضافه‌ای نداشته باشد.
2. **هر گیت به یک فایل واقعی وصل باشد:** دستور هر گیت باید فایلی را صدا بزند که در مخزن هست.
3. **سیم‌کشی CI سر جایش باشد:** `.github/workflows/arabic-gates.yml` روی `pull_request`، `push` و اجرای دستی، با `npm ci --ignore-scripts` و Node ۲۲، همین دو فرمان را اجرا کند؛ و `android-build.yml` و `apk-learner.yml` پیش از بسته‌بندی `npm run validate:arabic` را اجرا کنند (سه خط لوله شامل `apk-requested.yml`).

نتیجه: افزودن گیت تازه فقط یک کار دارد — اضافه‌کردنش به زنجیره در `package.json`. اگر کسی فراموش کند یا گیتی را از زنجیره بردارد، `validate:arabic-ci` قرمز می‌شود.

## ۲. ورک‌فلو

`.github/workflows/arabic-gates.yml` با نام «Arabic course gates»:

| رویداد | شرط |
|---|---|
| `pull_request` | هر تغییر در `scripts/**`، `lib/arabic/**`، `lib/iraqi/**`، `lib/languages/preA1Practical/**`، `lib/content/**`، `components/arabic|iraqi/**`، `app/learn/ar/**`، `docs/arabic-*/**`، `docs/iraqi-*/**`، `docs/ARABIC-*.md`، `docs/AR-*.md`، `package.json` |
| `push` | شاخهٔ `main` با همان مسیرها |
| `workflow_dispatch` | اجرای دستی |

مراحل: checkout → Node ۲۲ + cache → `npm ci --ignore-scripts` → `npm run validate:arabic` → `npm run validate:arabic-ci` → `npm run typecheck`. زمان‌سنج ۳۰ دقیقه و `concurrency` با `cancel-in-progress` تا اجرای تکراری روی یک شاخه هدر نرود.

## ۳. در مسیر انتشار

| ورک‌فلو | مرحله | جای اجرا |
|---|---|---|
| `android-build.yml` | «Verify the Arabic courses (Pre-A1 to C1, both varieties)» | پیش از `Set up Java` و پیش از هر بسته‌بندی |
| `apk-learner.yml` | همان مرحله | پیش از `Set up Java` و ساخت APK |
| `apk-requested.yml` | گام مشترک `&validate` (همهٔ APKهای درخواستی) | پیش از ساخت APK |

`deploy.yml` (انتشار وب) عمداً دست‌نخورده مانده است: آن ورک‌فلو فقط خروجی وب Pages را می‌سازد و ورک‌فلوی اختصاصی عربی روی همان تغییرات در pull request اجرا می‌شود.

## ۴. محدودهٔ صداقت

- این گیت‌ها محتوا و سیم کشی را می‌سنجند، **نه کیفیت آموزشی**؛ گواهی CEFR ادعا نمی‌شود.
- گیت‌های از پیش قرمزی که به عربی مربوط نیستند (`validate:hygiene`، موتور انگلیسی، ساختار ترکی، مسیر روسی) در زنجیرهٔ عربی نیستند و همچنان وضعیت خودشان را دارند.

## ۵. بازتولید

```
npm run validate:arabic
npm run validate:arabic-ci
npx tsc --noEmit
```
