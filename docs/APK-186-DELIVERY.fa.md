# تحویل APK نسخهٔ ۱.۰.۱۸۶

هر شش فایل ساخته و منتشر شدند. دو خروجی `.3` شامل انگلیسی، روسی اصلی و روسی در سفر با همهٔ ۶۳ درس صحنه‌محور و handoff خودکار نمونه→میکروفن هستند. دامنهٔ زبان و تنظیم ورود سایر خروجی‌ها حفظ شده است.

| فایل | محتوا | دانلود |
|---|---|---|
| `MiloLang.3.apk` | انگلیسی / روسی اصلی / روسی سفر، بدون ورود | [دریافت](https://github.com/milpardi40-netizen/App/releases/download/milo-requested-86/MiloLang.3.apk) |
| `login.MiloLang.3.apk` | همان سه بخش، با ورود | [دریافت](https://github.com/milpardi40-netizen/App/releases/download/milo-requested-86/login.MiloLang.3.apk) |
| `MiloLang.apk` | شش‌زبانه بدون روسی، بدون ورود | [دریافت](https://github.com/milpardi40-netizen/App/releases/download/milo-requested-86/MiloLang.apk) |
| `login.MiloLang.apk` | شش‌زبانه بدون روسی، با ورود | [دریافت](https://github.com/milpardi40-netizen/App/releases/download/milo-requested-86/login.MiloLang.apk) |
| `english.apk` | فقط انگلیسی، بدون ورود | [دریافت](https://github.com/milpardi40-netizen/App/releases/download/milo-requested-86/english.apk) |
| `AdminApp.apk` | مدیریت | [دریافت](https://github.com/milpardi40-netizen/App/releases/download/milo-requested-86/AdminApp.apk) |

## شواهد
- منبع: `479ad8af5fc7783affa1518db7e0805f9ceed3e4` روی شاخهٔ همین جلسه.
- [اجرای رسمی 46173652288](https://github.com/milpardi40-netizen/App/actions/runs/46173652288): همهٔ jobها موفق؛ ساخت هر شش APK، بررسی هویت بسته، امضا و انتشار.
- نسخهٔ واقعی `1.0.186` / `versionCode=186`، برچسب `milo-requested-86`.
- ۸ آزمون نصب جایگزین در Android API30: هر شش خروجی از ۱۸۵ به ۱۸۶، به‌اضافهٔ دو خروجی شش‌زبانه از ۱۸۴ به ۱۸۶. نشانگر دادهٔ خصوصی باقی ماند. این بررسی، آزمون کامل تاریخچهٔ واقعی کاربر یا کیفیت گفتار روی گوشی نیست.
- minSdk=24؛ ARM64 و ARM32؛ همان امضای قبلی `fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c`.
- نام، اندازه، digest سرور و وجود فایل checksum هر شش APK از API انتشار تأیید شد. باینری‌ها در محیط محلی مجدداً دانلود نشده‌اند؛ بررسی باینری در runner رسمی انجام شده است.
- گزارش: `reports/russian-travel/apk-release-186.json` و `APK-186-UPGRADE-EVIDENCE.md`.
- قبل از ارسال ساخت، TypeScript و همهٔ اعتبارسنجی‌های موجود در گیت APK به‌صورت محلی موفق بودند؛ همان گیت‌ها در CI نیز موفق شدند.

برنامهٔ قبلی را حذف نکنید؛ فایل متناظر را روی همان برنامه نصب کنید. میکروفن در اولین استفاده نیاز به اجازهٔ دستگاه دارد. آزمون شنیدنی و تشخیص گفتار روی گوشی فیزیکی هنوز انجام نشده است.

ثبت خودکار در جدول آپدیت سرور انجام نشده؛ مدیر در صورت نیاز باید URL فایل متناظر و شمارهٔ واقعی ۱۸۶ را در بخش آپدیت‌ها ثبت کند. موفقیت مرحلهٔ اختیاری workflow به معنی انجام این ثبت نیست.
