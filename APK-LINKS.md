# Milo APKs — build #100 (versionCode 200 / 1.0.200)

Release page: https://github.com/milpardi40-netizen/App/releases/tag/milo-requested-100

این بیلد از شاخۀ `arena/2deba9fd-app` در کامیت `9ca39bb1c8a55fbc36013c9c824775e154865bbb` ساخته شده است (workflow_dispatch با `learner_login=true`، run 46397173956؛ اولین تلاش `verify-upgrades` روی یک خطای زیرساختی امولیتور/adb شکست خورد و بدون تغییر کد دوباره اجرا و سبز شد). محتوایش **«گفت‌وگوهای پایان درس» و «سنجش واقعی» را برای دورهٔ عربی** اضافه می‌کند: خانهٔ عربی دو کارت «گفت‌وگوهای پایان درس» و «سنجش واقعی» را (دقیقاً زیر هم) گرفت؛ سه صفحهٔ جدید (`/learn/ar/dialogues`، `/learn/ar/assessments`، `/learn/ar/assessment`) با همان قفل تکمیل درس ساخته شد؛ موتور سنجش برای عربی حرکات/تطویل و گونه‌های حرف‌ها را هنگام تصحیح نرمال می‌کند و پاسخ نگارش بدون حرکات (و arPlain) را می‌پذیرد؛ یک باگ گزینهٔ تکراریِ واژگان رفع شد؛ و تمام ۹۰ درس عربی به‌صورت خودکار ممیزی شدند. ارتقای درجا روی شبیه‌ساز API 30 از مبناهای ۱۹۶، ۱۹۸ و ۱۹۹ با حفظ امضاء و بدون حذف/downgrade پاس شد.

| فایل | زبان‌ها | ورود | حجم | لینک مستقیم |
|---|---|---|---|---|
| `MiloLang.3.apk` | en, ru | ندارد | ۴۱٫۰ MB | https://github.com/milpardi40-netizen/App/releases/download/milo-requested-100/MiloLang.3.apk |
| `login.MiloLang.3.apk` | en, ru | دارد | ۴۱٫۰ MB | https://github.com/milpardi40-netizen/App/releases/download/milo-requested-100/login.MiloLang.3.apk |
| `MiloLang.apk` | en, fr, tr, es, de, ar | ندارد | ۲۶٫۰ MB | https://github.com/milpardi40-netizen/App/releases/download/milo-requested-100/MiloLang.apk |
| `login.MiloLang.apk` | en, fr, tr, es, de, ar | دارد | ۲۶٫۰ MB | https://github.com/milpardi40-netizen/App/releases/download/milo-requested-100/login.MiloLang.apk |
| `english.apk` | en | ندارد | ۲۱٫۴ MB | https://github.com/milpardi40-netizen/App/releases/download/milo-requested-100/english.apk |
| `AdminApp.apk` | en, tr (پنل مدیریت) | — | ۱۹٫۵ MB | https://github.com/milpardi40-netizen/App/releases/download/milo-requested-100/AdminApp.apk |
| `AdminApp-web.zip` | پنل مدیریت وب | — | ۲٫۵ MB | https://github.com/milpardi40-netizen/App/releases/download/milo-requested-100/AdminApp-web.zip |

## SHA-256

مقادیر زیر digest متادیتای خودِ assetهای ریلیز هستند؛ assetها در این محیط بسته‌اند، پس فایل‌ها دانلود و محلی هاش نشدند (مثل بیلدهای ۹۶ تا ۹۹). فایل‌های `<name>.sha256` کنار هر asset هم روی همین ریلیز هستند.

```
AdminApp.apk          b7de9a1b21c87e9472cd01936068a806a29649d0a41e1e6b986989e8bd2df900
AdminApp-web.zip      b9df678f87fac646aaf0030d4ad3037468ad151757a4b63f43bbce68537eec91
english.apk           fe8e850563f6725562913071519427c20f4ee908f92706f84eae920c79d7e82e
login.MiloLang.3.apk  6c48c1953d131bf12f3d13737bc8fc94d0bc2b3d2753b5ac07b99d785503042a
login.MiloLang.apk    8b5327f6ba423e0b6e4edce8039144510f7491dac110bc2c913bd96e3f198c1d
MiloLang.3.apk        baaf9a14755ebc567465944c0303bf689054d295a27fa8d14684cc5eb2c42da6
MiloLang.apk          ded3646751eccb25d0e290ad81941d088c8e5e7139cf726ef5540f5460258127
```

## یادداشت

- `versionCode` در CI برابر `100 + شمارهٔ ریلیز` است، پس این بیلد **۲۰۰** است.
- **دورهٔ عربی در `MiloLang.apk` و `login.MiloLang.apk` (شش‌زبانه) است**؛ `MiloLang.3.apk` و `login.MiloLang.3.apk` فقط en/ru هستند و `english.apk` فقط en.
- **رکوردهای به‌روزرسانی درون‌اپ خودکار نوشته نشد** («In-app release records: not registered automatically» در متن ریلیز)؛ برای فعال‌شدن، URLِ هر APK و شمارهٔ ۲۰۰ را از پنل مدیریت ثبت کنید.
- هر شش APK دو ABI دارند (`arm64-v8a` و `armeabi-v7a`) و `minSdk` 24 است.
- Payload همهٔ بیلدها در خود CI گذشت (`verify-scoped-apk`)؛ `verify-upgrades` ارتقای درجا و حفظ marker داده را روی شبیه‌ساز API 30 تأیید کرد (از مبناهای ۱۹۷ و ۱۹۸). تست روی سخت‌افزار واقعی انجام نشده است.
- پیش از ریلیز: `tsc --noEmit` پاک؛ خروجی وب استاتیک با مسیرهای جدید عربی ساخته و با HTTP 200 سرو شد؛ ممیزی خودکار تمام ۹۰ درس عربی (یکتایی id سؤالات، گزینه‌های متمایز، index معتبر، پاسخ نگارشِ بدون حرک) پاس؛ `verify-real-assessment.cjs`، `verify-real-assessment-library.cjs`، `verify-real-assessment-ui.cjs`، `verify-dialogue-library.cjs` و `validate:russian` همه پاس. `validate:arabic-a1` همان‌طور قرمزِ قبل روی base ماند و دست‌نخورده است؛ خطاهای پیش‌موجود `validate:content`، `validate:logic` و `verify-russian-redesign.cjs` هم همان‌طور هستند.

بیلد قبلی: `milo-requested-99` (versionCode ۱۹۹) — https://github.com/milpardi40-netizen/App/releases/tag/milo-requested-99

---

# Milo APKs — build #99 (versionCode 199 / 1.0.199)

Release page: https://github.com/milpardi40-netizen/App/releases/tag/milo-requested-99

این بیلد از شاخۀ `arena/2deba9fd-app` در کامیت `bcc76b79cda394b5f2b2bb969b791974cb7326f4` ساخته شده است (workflow_dispatch با `learner_login=true`، run 46301045399). محتوایش «سنجش واقعی» را کامل می‌کند: خانۀ انگلیسی — که کارت ورودی نداشت — حالا کارت‌های «گفت‌وگوهای پایان درس» و «سنجش واقعی» را دارد (دومی درست زیر اولی)؛ خانۀ روسی هم کارت «سنجش واقعی» را دقیقاً زیر کارت گفت‌وگوها گرفت. دو صفحۀ فهرست جدید ساخته شد (`/lang/assessments` و `/learn/ru/assessments`): سنجش واقعی هر درس سطح‌به‌سطح و درس‌به‌درس فهرست می‌شود و فقط درس‌های تکمیل‌شده باز می‌شوند. شمارش تعداد تلاش‌ها به ذخیره‌سازی اضافه شد (تلاش‌های بدتر هم شمرده می‌شوند؛ رکوردهای قدیمی بدون شمارنده به‌حساب می‌آیند) و شمارۀ تلاش روی صفحۀ نتیجه و ردیف‌ها نمایش داده می‌شود. بهترین درصد هیچ‌وقت با تلاش بدتر بازنویسی نمی‌شود. هشت آزمون ارتقای نصب درجا (۱۹۶/۱۹۷/۱۹۸ ← ۱۹۹) روی شبیه‌ساز API 30 پاس شد؛ امضای هر شش APK همان گواهی `fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c` است.

| فایل | زبان‌ها | ورود | حجم | لینک مستقیم |
|---|---|---|---|---|
| `MiloLang.3.apk` | en, ru | ندارد | ۴۱٫۰ MB | https://github.com/milpardi40-netizen/App/releases/download/milo-requested-99/MiloLang.3.apk |
| `login.MiloLang.3.apk` | en, ru | دارد | ۴۱٫۰ MB | https://github.com/milpardi40-netizen/App/releases/download/milo-requested-99/login.MiloLang.3.apk |
| `MiloLang.apk` | en, fr, tr, es, de, ar | ندارد | ۲۶٫۰ MB | https://github.com/milpardi40-netizen/App/releases/download/milo-requested-99/MiloLang.apk |
| `login.MiloLang.apk` | en, fr, tr, es, de, ar | دارد | ۲۶٫۰ MB | https://github.com/milpardi40-netizen/App/releases/download/milo-requested-99/login.MiloLang.apk |
| `english.apk` | en | ندارد | ۲۱٫۴ MB | https://github.com/milpardi40-netizen/App/releases/download/milo-requested-99/english.apk |
| `AdminApp.apk` | en, tr (پنل مدیریت) | — | ۱۹٫۵ MB | https://github.com/milpardi40-netizen/App/releases/download/milo-requested-99/AdminApp.apk |
| `AdminApp-web.zip` | پنل مدیریت وب | — | ۲٫۵ MB | https://github.com/milpardi40-netizen/App/releases/download/milo-requested-99/AdminApp-web.zip |

## SHA-256

مقادیر زیر digest متادیتای خودِ assetهای ریلیز هستند؛ assetها در این محیط بسته‌اند، پس فایل‌ها دانلود و محلی هاش نشدند (مثل بیلدهای ۹۶ تا ۹۸). فایل‌های `<name>.sha256` کنار هر asset هم روی همین ریلیز هستند.

```
AdminApp.apk          a0030c4338b12e2d738d5bc106852bec68365547cbf77c762a17138f3c705fe2
AdminApp-web.zip      97d9d23def10dd1a3da5b546d581fab54c0f4eea7071a0302bf9ad623465e0b5
english.apk           b4cdceac4602eb05b59ad0b666adbcb3264d07ea922193063a877c36c6b47d56
login.MiloLang.3.apk  00cfc927c9a9aa60f5a563de7a73325e85cfb7b7c9a3da8f19e4ce950d5ffb3d
login.MiloLang.apk    1b96921ff694057569689dfe52f1f80ad41655a94a94b4128a7281f2d4418f68
MiloLang.3.apk        62129dedc8a443be3ab92a4d56421abab6fe3874e365d4c7ef829bcc0f6a7eab
MiloLang.apk          c946a49e9f8822755d7dda213d19bbc88efe5e19ed6aa3574ba2c0f3e59f006d
```

## یادداشت

- `versionCode` در CI برابر `100 + شمارهٔ ریلیز` است، پس این بیلد **۱۹۹** است.
- **رکوردهای به‌روزرسانی درون‌اپ خودکار نوشته نشد** («In-app release records: not registered automatically» در متن ریلیز)؛ برای فعال‌شدن، URLِ هر APK و شمارهٔ ۱۹۹ را از پنل مدیریت ثبت کنید.
- هر شش APK دو ABI دارند (`arm64-v8a` و `armeabi-v7a`) و `minSdk` 24 است.
- Payload همهٔ بیلدها در خود CI گذشت (`verify-scoped-apk`)؛ `verify-upgrades` ارتقای درجا و حفظ marker داده را روی شبیه‌ساز API 30 تأیید کرد (از مبناهای ۱۹۷ و ۱۹۸). تست روی سخت‌افزار واقعی انجام نشده است.
- پیش از ریلیز: `tsc --noEmit` پاک؛ خروجی وب استاتیک با مسیرهای جدید `/lang/assessments` و `/learn/ru/assessments` (و مسیرهای تکی سنجش) ساخته و با HTTP 200 سرو شد؛ `verify-real-assessment.cjs` (شامل شمارش تلاش)، `verify-real-assessment-library.cjs` (فهرست/قفل/باز شدن زنده/برچسب تلاش)، `verify-real-assessment-ui.cjs` (بازیابی کامل همهٔ سؤال‌ها تا صفحهٔ نتیجه)، `verify-dialogue-library.cjs` و `validate:russian` همه پاس. خطاهای پیش‌موجود `validate:content`، `validate:logic` و `verify-russian-redesign.cjs` همان‌طور قرمزِ قبل ماندند و تضعیف نشدند.

بیلد قبلی: `milo-requested-98` (versionCode ۱۹۸) — https://github.com/milpardi40-netizen/App/releases/tag/milo-requested-98

---

# Milo APKs — build #98 (versionCode 198 / 1.0.198)

Release page: https://github.com/milpardi40-netizen/App/releases/tag/milo-requested-98

این بیلد از شاخۀ `arena/2deba9fd-app` در کامیت `4a607fa71c4b01c1093a8a0d076f31ef3d33a217` ساخته شده است (workflow_dispatch با `learner_login=true`، run 46296706047). محتوایش بخش جدید **«سنجش واقعی»** است: روی همان صفحهٔ «گفت‌وگوهای پایان درس»، برای هر درس تکمیل‌شده تراشهٔ سنجش اضافه شد — ارزیابی واقعی هر درس (انگلیسی و روسی) با حدود ۲۰ تا ۲۴ سؤال ساخته‌شده از خود درس: درک معنی، بازیابی، ترتیب واژه‌ها، شنیدن با TTS، واژگان، درک گفت‌وگو و نگارش؛ با تفکیک نتیجهٔ هر بخش و ذخیرهٔ بهترین نتیجهٔ هر درس (پیشرفت درس دست نمی‌خورد). درس‌های تکمیل‌نشده تراشه ندارند و مسیر سنجش با بررسی مجدد تکمیل باز می‌شود. هشت آزمون ارتقای نصب درجا (۱۹۷←۱۹۸ و ۱۹۶←۱۹۸) روی شبیه‌ساز API 30 با حفظ marker دادهٔ خصوصی پاس شد؛ امضای هر شش APK همان گواهی `fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c` است.

| فایل | زبان‌ها | ورود | حجم | لینک مستقیم |
|---|---|---|---|---|
| `MiloLang.3.apk` | en, ru | ندارد | ۴۱٫۰ MB | https://github.com/milpardi40-netizen/App/releases/download/milo-requested-98/MiloLang.3.apk |
| `login.MiloLang.3.apk` | en, ru | دارد | ۴۱٫۰ MB | https://github.com/milpardi40-netizen/App/releases/download/milo-requested-98/login.MiloLang.3.apk |
| `MiloLang.apk` | en, fr, tr, es, de, ar | ندارد | ۲۶٫۰ MB | https://github.com/milpardi40-netizen/App/releases/download/milo-requested-98/MiloLang.apk |
| `login.MiloLang.apk` | en, fr, tr, es, de, ar | دارد | ۲۶٫۰ MB | https://github.com/milpardi40-netizen/App/releases/download/milo-requested-98/login.MiloLang.apk |
| `english.apk` | en | ندارد | ۲۱٫۴ MB | https://github.com/milpardi40-netizen/App/releases/download/milo-requested-98/english.apk |
| `AdminApp.apk` | en, tr (پنل مدیریت) | — | ۱۹٫۵ MB | https://github.com/milpardi40-netizen/App/releases/download/milo-requested-98/AdminApp.apk |
| `AdminApp-web.zip` | پنل مدیریت وب | — | ۲٫۵ MB | https://github.com/milpardi40-netizen/App/releases/download/milo-requested-98/AdminApp-web.zip |

## SHA-256

مقادیر زیر digest متادیتای خودِ assetهای ریلیز هستند؛ در این محیط assetها (`release-assets.githubusercontent.com`) بسته‌اند، پس فایل‌ها دانلود و محلی هاش نشدند (مثل بیلدهای #25، #96 و #97). فایل‌های `<name>.sha256` کنار هر asset هم روی همین ریلیز هستند و در CI هنگام ساخت حساب شده‌اند.

```
AdminApp.apk        6cc94122ad67d89f584aa070584c0d18cfe08b67c4bfe7e955c4939ec8554c09
AdminApp-web.zip    4b1d21c6a6ff54cb320a8dcd92ed571431f16f8cf28a5db059d7b36f68dfc0d8
english.apk         16b0ae1daf1414a39be8483248e4bac1674a55820c903b78aee5fa49d0204558
login.MiloLang.3.apk 0d4581142ead8f40675376ff8b1680f4abb65fc39b53c3db678c8a6ebfeeb253
login.MiloLang.apk  af9c65f28ffe6620c3dc9404269aeb00a3f11e169fe5b31958133911bbeac455
MiloLang.3.apk      d8404f2b972ee2578e2a7e110f3b7b086658f3efa602b7091d7238ac2f40b9c9
MiloLang.apk        dc2af8a5e89ba70a1e963b5736ed40001faa52ff1df3d4c777b51fd1c844b0e5
```

## یادداشت

- `versionCode` در CI برابر `100 + شمارهٔ ریلیز` است، پس این بیلد **۱۹۸** است؛ در پنل مدیریت (Admin App → به‌روزرسانی اپ‌ها) همان عدد را وارد کنید.
- **رکوردهای به‌روزرسانی درون‌اپ خودکار نوشته نشد** («In-app release records: not registered automatically» در متن ریلیز)؛ برای فعال‌شدن، URLِ همان APK و شمارهٔ ۱۹۸ را از پنل مدیریت منتشر کنید.
- هر شش APK دو ABI دارند (`arm64-v8a` و `armeabi-v7a`) و `minSdk` 24 است.
- Payload همهٔ بیلدها در خود CI گذشت (`verify-scoped-apk`)؛ `verify-upgrades` ارتقای درجا و حفظ marker داده را روی شبیه‌ساز API 30 تأیید کرد. تست روی سخت‌افزار واقعی (صدا/میکروفن) انجام نشده است.
- پیش از ریلیز: `tsc --noEmit` پاک؛ خروجی وب استاتیک با مسیرهای `/lang/assessment` و `/learn/ru/assessment` ساخته و با HTTP 200 سرو شد؛ `verify-real-assessment.cjs` (منطق/ماندگاری بهترین نتیجه)، `verify-real-assessment-ui.cjs` (بازیابی کامل همهٔ سؤال‌ها تا صفحهٔ نتیجه) و `verify-dialogue-library.cjs` (قفل/بازشدن و تراشهٔ سنجش) پاس؛ هر دو دوره درس‌به‌درس بررسی شدند (تست ۴۶۳ درس: EN ۲۶۶ درس با میانگین ۲۳٫۱ سؤال؛ RU ۱۹۷ درس با میانگین ۲۳٫۷؛ حداقل ۲۰ سؤال در هر درس). خطاهای پیش‌موجود `validate:content`، `validate:logic` و `verify-russian-redesign.cjs` همان‌طور قرمزِ قبل ماندند و تضعیف نشدند.
- پیش‌نمایش زندهٔ وب در همان نشست سرو می‌شود (پورت ۸۰۹۹).

بیلد قبلی: `milo-requested-97` (versionCode ۱۹۷) — https://github.com/milpardi40-netizen/App/releases/tag/milo-requested-97

---

# Milo APKs — build #97 (versionCode 197 / 1.0.197)

Release page: https://github.com/milpardi40-netizen/App/releases/tag/milo-requested-97

این بیلد از شاخۀ `arena/2deba9fd-app` در کامیت `43c75e501478fabcc603a35f8f17000e659fdb71` ساخته شده است (workflow_dispatch با `learner_login=true`، run 46271592898). محتوایش بخش جدید **«گفت‌وگوهای پایان درس»** است: صفحهٔ جداگانهٔ هر درس به‌تفکیک سطح برای **انگلیسی** (`/lang/dialogues`) و **روسی** (`/learn/ru/dialogues`) با باز شدن خودکار هر درس پس از تکمیل آن (قفل درس‌ها در فهرست همین صفحه اعمال می‌شود؛ مسیر direct `/dialogue-room` عمداً دست‌نخورده مانده). هشت آزمون ارتقای نصب درجا (۱۹۶←۱۹۷ و ۱۹۴←۱۹۷) روی شبیه‌ساز Android API 30 با حفظ marker دادهٔ خصوصی پاس شد؛ امضای هر شش APK همان گواهی `fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c` است.

| فایل | زبان‌ها | ورود | حجم | لینک مستقیم |
|---|---|---|---|---|
| `MiloLang.3.apk` | en, ru | ندارد | ۴۱٫۰ MB | https://github.com/milpardi40-netizen/App/releases/download/milo-requested-97/MiloLang.3.apk |
| `login.MiloLang.3.apk` | en, ru | دارد | ۴۱٫۰ MB | https://github.com/milpardi40-netizen/App/releases/download/milo-requested-97/login.MiloLang.3.apk |
| `MiloLang.apk` | en, fr, tr, es, de, ar | ندارد | ۲۶٫۰ MB | https://github.com/milpardi40-netizen/App/releases/download/milo-requested-97/MiloLang.apk |
| `login.MiloLang.apk` | en, fr, tr, es, de, ar | دارد | ۲۶٫۰ MB | https://github.com/milpardi40-netizen/App/releases/download/milo-requested-97/login.MiloLang.apk |
| `english.apk` | en | ندارد | ۲۱٫۴ MB | https://github.com/milpardi40-netizen/App/releases/download/milo-requested-97/english.apk |
| `AdminApp.apk` | en, tr (پنل مدیریت) | — | ۱۹٫۵ MB | https://github.com/milpardi40-netizen/App/releases/download/milo-requested-97/AdminApp.apk |
| `AdminApp-web.zip` | پنل مدیریت وب | — | ۲٫۵ MB | https://github.com/milpardi40-netizen/App/releases/download/milo-requested-97/AdminApp-web.zip |

## SHA-256

مقادیر زیر digest متادیتای خودِ assetهای ریلیز هستند؛ در این محیط assetها (`release-assets.githubusercontent.com`) بسته‌اند، پس فایل‌ها دانلود و محلی هاش نشدند (مثل بیلدهای #25 و #96). فایل‌های `<name>.sha256` کنار هر asset هم روی همین ریلیز هستند و در CI هنگام ساخت حساب شده‌اند.

```
AdminApp.apk        a8509aa756cbcda870763b7fad8063fadc6c5dd070c5e5fee20ff77cbed1efc0
AdminApp-web.zip    c77d454dadc10a5027ae6fcafaa696443fbb023d2fee9bb10d626636cd050d38
english.apk         9f7d10665b50b00c7095c3cdb86c7657be0ec9984508bfa5c9d63c5dda4d9980
login.MiloLang.3.apk 5ea1bc9e90bcdedb73ea9c1238db8d7e8fc53c4554583ee654de663ecd9c0256
login.MiloLang.apk  cfc46f66c4b7f01d02efb019a66faded540ad991b4a5d60b59ac06f47502e9d5
MiloLang.3.apk      dab08ea2c4ca5e92842051d7711b3efb051c1a288d768e01905429fc2bde4e6a
MiloLang.apk        8ff6be85301adfd86060f7502df79e88ca00d4be0daa54a9e9e8d92c7b9a8b02
```

## یادداشت

- `versionCode` در CI برابر `100 + شمارهٔ ریلیز` است، پس این بیلد **۱۹۷** است؛ در پنل مدیریت (Admin App → به‌روزرسانی اپ‌ها) همان عدد را وارد کنید.
- **رکوردهای به‌روزرسانی درون‌اپ خودکار نوشته نشد** («In-app release records: not registered automatically» در متن ریلیز)؛ گوشی‌ها خودکار این بیلد را پیشنهاد نمی‌گیرند — برای فعال‌شدن، URLِ همان APK و شمارهٔ ۱۹۷ را از پنل مدیریت منتشر کنید.
- هر شش APK دو ABI دارند (`arm64-v8a` و `armeabi-v7a`) و `minSdk` 24 است.
- Payload همهٔ بیلدها در خود CI گذشت (`verify-scoped-apk`)؛ `verify-upgrades` ارتقای درجا و حفظ marker داده را روی شبیه‌ساز API 30 تأیید کرد. تست روی سخت‌افزار واقعی (صدا/میکروفن) انجام نشده است.
- پیش از این بیلد: `tsc --noEmit` پاک، خروجی وب استاتیک ساخته شد و `/lang/dialogues` و `/learn/ru/dialogues` با HTTP 200 سرو شدند؛ آزمون جدید `verify-dialogue-library.cjs` (۱۲ چک: بخش‌بندی سطح‌ها، قفل/باز، رفع قفل خودکار روی focus، لینک عمیق هر درس) پاس شد. `validate:content` و `validate:logic` روی بیس هم دقیقاً همان خطاها را دارند و `verify-russian-redesign.cjs` همچنان قرمزِ پیش‌موجود است؛ هیچ‌کدام را تضعیف نکرده‌ام.
- پیش‌نمایش زندهٔ وب در همان نشست سرو می‌شود (پورت ۸۰۹۹).

بیلد قبلی: `milo-requested-96` (versionCode ۱۹۶) — https://github.com/milpardi40-netizen/App/releases/tag/milo-requested-96

---

# Milo APKs — build #96 (versionCode 196 / 1.0.196)

Release page: https://github.com/milpardi40-netizen/App/releases/tag/milo-requested-96

این بیلد از شاخۀ `arena/2deba9fd-app` در کامیت `496cae6f2d72bb6413cbab305cfd1da741d4a5d7` ساخته شده است (workflow_dispatch با `learner_login=true`). محتوایش همان «مرور کامل سطح» (مرور پایان هر سطح برای همۀ دوره‌ها) به‌علاوۀ اصلاح موک CI برای آیکون جدید است. هشت آزمون ارتقای نصب درجا (۱۹۴←۱۹۶ و ۱۹۲←۱۹۶) روی شبیه‌ساز Android API 30 با حفظ marker دادهٔ خصوصی پاس شد؛ امضای هر شش APK همان گواهی `fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c` است.

| فایل | زبان‌ها | ورود | حجم | لینک مستقیم |
|---|---|---|---|---|
| `MiloLang.3.apk` | en, ru | ندارد | ۴۱٫۰ MB | https://github.com/milpardi40-netizen/App/releases/download/milo-requested-96/MiloLang.3.apk |
| `login.MiloLang.3.apk` | en, ru | دارد | ۴۱٫۰ MB | https://github.com/milpardi40-netizen/App/releases/download/milo-requested-96/login.MiloLang.3.apk |
| `MiloLang.apk` | en, fr, tr, es, de, ar | ندارد | ۲۵٫۹ MB | https://github.com/milpardi40-netizen/App/releases/download/milo-requested-96/MiloLang.apk |
| `login.MiloLang.apk` | en, fr, tr, es, de, ar | دارد | ۲۵٫۹ MB | https://github.com/milpardi40-netizen/App/releases/download/milo-requested-96/login.MiloLang.apk |
| `english.apk` | en | ندارد | ۲۱٫۴ MB | https://github.com/milpardi40-netizen/App/releases/download/milo-requested-96/english.apk |
| `AdminApp.apk` | en, tr (پنل مدیریت) | — | ۱۹٫۵ MB | https://github.com/milpardi40-netizen/App/releases/download/milo-requested-96/AdminApp.apk |
| `AdminApp-web.zip` | پنل مدیریت وب | — | ۲٫۵ MB | https://github.com/milpardi40-netizen/App/releases/download/milo-requested-96/AdminApp-web.zip |

## SHA-256

مقادیر زیر digest متادیتای خودِ assetهای ریلیز هستند؛ در این محیط assetها (`release-assets.githubusercontent.com`) بسته‌اند، پس فایل‌ها دانلود و محلی هاش نشدند (مثل build #25). فایل‌های `<name>.sha256` کنار هر asset هم روی همین ریلیز هستند و در CI هنگام ساخت حساب شده‌اند.

```
AdminApp.apk        688a07da9a97f5cb8f735f13e8336818649986c819cd7e9b132f17ea93c4177a
AdminApp-web.zip    262767f8b45ad211000832f40d6a7787148dbd03213aea402f6f2291e3a6e20c
english.apk         c35d2fdf795f37fc0d78d94ad935236514b8a4bd3f4666cb6cf28d7eaeaf401d
login.MiloLang.3.apk 11266fbc0f08394fd417e57e5d1dfa6adb8fe5e507f380047ff47f1aaa3fa4f2
login.MiloLang.apk  322975e508362cf901604ca9419ae84b75203e076c51c6e75563389b399cb778
MiloLang.3.apk      81231c700e92fb1ea1de0f0f40fd7e477223a3c618095fc8d90183f359d107ab
MiloLang.apk        4b2422bfd772f1efc2f21969c57da3a693df17fd1de5c6cf9b07e8beed9712cb
```

## یادداشت

- `versionCode` در CI برابر `100 + شمارهٔ ریلیز` است، پس این بیلد **۱۹۶** است؛ در پنل مدیریت (Admin App → به‌روزرسانی اپ‌ها) همان عدد را وارد کنید. شمارهٔ ۹۵ مصرف‌نشد (نخستین dispatch این بیلد، run 46263770918، در مرحلهٔ «Verify the Firebase-free chat alert path» به‌خاطر موک lucide که هنوز `BookOpenCheck` را export نمی‌کرد شکست خورد؛ اصلاح شد و بیلد دوباره با run 46264376794 گرفته شد؛ ریلیزِ خودش publish نشد).
- **رکوردهای به‌روزرسانی درون‌اپ خودکار نوشته نشد** («In-app release records: not registered automatically» در متن ریلیز): `SUPABASE_SERVICE_ROLE_KEY` در این اجرا در دسترس نبود (خواندن secrets برای این توکن ۴۰۳ است و فهرست اجرا برای ۱۹۴ هم همین را نشان می‌داد). نسخه‌ها روی گوشی‌ها خودکار پیشنهاد نمی‌شوند؛ برای فعال‌شدن، URL هر asset و `version_code: 196` را از پنل مدیریت منتشر کنید.
- هر شش APK دو ABI دارند (`arm64-v8a` و `armeabi-v7a`) و `minSdk` 24 است.
- Payload همهٔ بیلدها در خود CI گذشت (`verify-scoped-apk` برای applicationId، scope زبان‌ها، zip alignment و امضا)؛ `verify-upgrades` ارتقای درجا و حفظ marker داده را روی شبیه‌ساز API 30 تأیید کرد. تست روی سخت‌افزار واقعی (صدا/میکروفن) انجام نشده است.
- `verify-russian-redesign.cjs` روی پایهٔ دست‌نخورده هم قرمز است (انتظار قدیمیِ ۸ جمله برای ru-pre-01 در برابر ۱۲ جملهٔ واقعی)؛ این بیلد را متأثر نمی‌کند و تضعیفش نکرده‌ام.
- پیش‌نمایش زندهٔ وب در همان نشست سرو می‌شود؛ این ریلیز Android است و APKها در همین صفحه هستند.

بیلد قبلی: `milo-requested-94` (versionCode ۱۹۴) — https://github.com/milpardi40-netizen/App/releases/tag/milo-requested-94

---

# Milo APKs — build #25 (versionCode 125 / 1.0.125)

Release page: https://github.com/milpardi40-netizen/App/releases/tag/milo-requested-25

این بیلد از `main` در کامیت `c0c84fe` ساخته شده است. محتوایش بازنویسی کامل باند **Pre-A1** روسی است: ۲۸ گام، **۲۵۲ خط** (شش خطِ گفتاری + خطِ پایانی + دو کارتِ خواندن در هر گام) که همۀ‌شان از الگوهایِ کنترل‌شده‌اند — «این X / این X نیست»، «من X می‌خواهم»، «X کجاست؟ → اینجاست/آنجاست»، پاسخ‌هایِ آماده و پنج فعلِ حالِ ساده؛ **صفر خطِ حرفِ اضافه**، **صفر برخورد با خط‌های A1**، ۱٫۸۱ واژه در خط و ۸۱٪ خط‌ها یک‌/دوواژه‌ای. باند **A1** (۵۶ درس، ۴۴۸ خط) دست‌نخورده است. همۀ چک‌های سطح بازنشانی شد: `ru-pre-a1-a1-content-11`. جدولِ خط‌به‌خطِ پیش‌ازاین/اکنون و سنجه‌ها در `docs/reports/prea1-band-before-after.md` است.

| فایل | زبان‌ها | ورود | حجم | لینک مستقیم |
|---|---|---|---|---|
| `5update.apk` | en, fr, tr, es, de | ندارد | ۳۶٫۹ MB | https://github.com/milpardi40-netizen/App/releases/download/milo-requested-25/5update.apk |
| `2update.apk` | en, ru | ندارد | ۳۶٫۹ MB | https://github.com/milpardi40-netizen/App/releases/download/milo-requested-25/2update.apk |
| `english.apk` | en | ندارد | ۳۶٫۹ MB | https://github.com/milpardi40-netizen/App/releases/download/milo-requested-25/english.apk |
| `login.5update.apk` | en, de, fr, tr, es | دارد | ۳۶٫۹ MB | https://github.com/milpardi40-netizen/App/releases/download/milo-requested-25/login.5update.apk |
| `login.2update.apk` | en, ru | دارد | ۳۶٫۹ MB | https://github.com/milpardi40-netizen/App/releases/download/milo-requested-25/login.2update.apk |
| `AdminApp.apk` | en, tr (پنل مدیریت) | — | ۳۶٫۸ MB | https://github.com/milpardi40-netizen/App/releases/download/milo-requested-25/AdminApp.apk |
| `AdminApp-web.zip` | پنل مدیریت وب | — | ۸٫۲ MB | https://github.com/milpardi40-netizen/App/releases/download/milo-requested-25/AdminApp-web.zip |

## SHA-256

این مقادیر از متادیتای خودِ ریلیز (فیلد `digest` هر asset) خوانده شده‌اند، نه از فایل محلی — `curl` روی asset‌ها در این محیط به `release-assets.githubusercontent.com` می‌رسد که دسترسی بیرونی‌اش بسته است، پس فایل‌ها داخل سندباکس دانلود و محلی هاش نشدند.

```
2update.apk        fe937d1b4dc1b7c7957f9abdd6f5b3ad2951f3c97eb8472ee7b42050fb62f78e
5update.apk        05446ecc671795faec52dae2d55a064629a0f5c1b75972b79b7168ea9eb9e821
english.apk        780b36bf5485314b766da1c47eb57fb7f86e51f807860173a618831b42efd0c1
login.2update.apk  8fb115c319f8d54bcd79c04cff38c34707caee1cb128148a35c5a41e5b13186c
login.5update.apk  b8be258e1b711ec12fbbb7002f9f6cbc7390cb7633672cceb4078c40e1fe3455
AdminApp.apk       459d3e2eb14e1e9c8d32b87996d338b1182d8a9258e0d40c77a5bd6644f43291
AdminApp-web.zip   ac6151910e1de399c90371917573f1a2bd655343d95b78c9622353e168892f7a
```

کنار هر فایل، `<name>.sha256` هم روی همان ریلیز است (مثلاً `2update.apk.sha256`).

## یادداشت

- `versionCode` در CI برابر `100 + شمارهٔ ریلیز` است، پس این بیلد **۱۲۵** است؛ در پنل مدیریت (Admin App → به‌روزرسانی اپ‌ها) همان عدد را وارد کنید.
- **رکوردهای به‌روزرسانی درون‌اپ خودکار نوشته نشد** («In-app release records: not registered automatically» در متن ریلیز): secret مربوطه در این اجرا فعال نبود. یعنی گوشی‌ها خودکار این بیلد را پیشنهاد نمی‌گیرند؛ برای فعال‌شدنش URLِ همان APK و شمارۀ ۱۲۵ را از پنل مدیریت منتشر کنید.
- مانند بیلد ‎#24، این بیلد **دو ABI** دارد: `arm64-v8a` و `armeabi-v7a` (به همین دلیل روی گوشی‌های ۳۲‌بیتی هم نصب می‌شود و حجم به ۳۶٫۹ MB رسیده).
- `minSdk` 24 است و امضای همهٔ APKها یک گواهی است: SHA-256 `fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c` — پس نصب روی نسخۀ قبلی بدون حذف برنامه بررسی شده (جدول «Android upgrade checks» در متن ریلیز: ۱۲۴ → ۱۲۵ و ۱۲۳ → ۱۲۵ پاس، روی شبیه‌ساز Android API 30 با marker در دادهٔ خصوصیِ اپ).
- دورۀ روسی (Pre-A1 و A1) در `2update.apk` و `login.2update.apk` است؛ در `5update.apk` و `login.5update.apk` روسی نیست (دامنۀ زبان‌ها در CI).
- ساختار حجم `5update.apk` (از متن ریلیز): JS bundle ۱۵٫۶ MB · res ۶٫۹ MB · lib/arm64 ۴٫۴ MB · classes.dex ۴٫۴ MB · lib/armeabi ۳٫۹ MB · resources.arsc ۱٫۳ MB — یعنی محتوایِ تازهٔ Pre-A1 حجم باندلِ JS را تغییر نداده است.
- برای اطمینان از اینکه APK همین محتوا را دارد: `main` روی همین درخت همهٔ گیت‌ها را دید — `tsc --noEmit` پاک، `verify-russian-course` ۹۵ بررسی پاس (۱۸۰۸ جمله)، `verify-russian-redesign` PASS، `verify-russian-studio` PASS، `verify-lesson-gender` PASS (ru: 99 / en: 55)، ۲۹ از ۳۰ اسکریپت `validate:*` (فقط `validate:word-lab` که روی `b63d25f` هم قرمز بود) — و باندلِ وبِ سرو‌شده **۲۵۲/۲۵۲ خطِ نو** را داشت و هیچ جملهٔ قدیمیِ باند در آن نمانده بود.
- `verify-russian-browser.cjs` در این محیط اجرا نشد (Playwright نصب نیست) و پیش از این بازنویسی هم با برچسب‌هایِ UI هم‌زمان نبود؛ اگر دستی اجراش می‌کنی، انتظارِ خط‌هایِ گفت‌وگویش را با گام‌هایِ تازه هم‌خط کنم بگو.

بیلد قبلی: `milo-requested-24` (versionCode ۱۲۴) — https://github.com/milpardi40-netizen/App/releases/tag/milo-requested-24
