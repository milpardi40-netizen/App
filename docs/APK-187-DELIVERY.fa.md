# تحویل APK نسخهٔ ۱.۰.۱۸۷

هر شش فایل ساخته و منتشر شدند. دو خروجی `.3` شامل انگلیسی، روسی اصلی و روسی در سفر با قالب خطی جدید، همهٔ ۶۳ درس و فونت بیروت کوچک‌تر و غیربولد هستند. دامنهٔ زبان و تنظیم ورود سایر خروجی‌ها حفظ شده است.

| فایل | محتوا | دانلود |
|---|---|---|
| `MiloLang.3.apk` | انگلیسی / روسی اصلی / روسی سفر، بدون ورود | [دریافت](https://github.com/milpardi40-netizen/App/releases/download/milo-requested-87/MiloLang.3.apk) |
| `login.MiloLang.3.apk` | همان سه بخش، با ورود | [دریافت](https://github.com/milpardi40-netizen/App/releases/download/milo-requested-87/login.MiloLang.3.apk) |
| `MiloLang.apk` | شش‌زبانه بدون روسی، بدون ورود | [دریافت](https://github.com/milpardi40-netizen/App/releases/download/milo-requested-87/MiloLang.apk) |
| `login.MiloLang.apk` | شش‌زبانه بدون روسی، با ورود | [دریافت](https://github.com/milpardi40-netizen/App/releases/download/milo-requested-87/login.MiloLang.apk) |
| `english.apk` | فقط انگلیسی، بدون ورود | [دریافت](https://github.com/milpardi40-netizen/App/releases/download/milo-requested-87/english.apk) |
| `AdminApp.apk` | مدیریت | [دریافت](https://github.com/milpardi40-netizen/App/releases/download/milo-requested-87/AdminApp.apk) |

## بررسی‌ها

- منبع ساخت: `652a941ee697ac6a837ddd94cba47d592090e381` روی شاخهٔ همین جلسه.
- [اجرای رسمی 46184981120](https://github.com/milpardi40-netizen/App/actions/runs/46184981120): هر ده job موفق؛ ساخت شش APK در runnerهای مستقل، گیت‌های محتوا و رابط، بررسی هویت بسته و امضا، آزمون نصب جایگزین و انتشار.
- نسخهٔ واقعی `1.0.187` و `versionCode=187`؛ برچسب `milo-requested-87`.
- هشت مسیر نصب جایگزین روی Android API30 موفق: هر شش خروجی از ۱۸۶ به ۱۸۷؛ همچنین دو خروجی شش‌زبانه از ۱۸۵ به ۱۸۷. نشانگر دادهٔ خصوصی در نصب جایگزین حفظ شد؛ این، آزمون کامل تاریخچهٔ واقعی کاربر نیست.
- minSdk=24 و هر دو معماری ARM64/ARM32؛ امضای قبلی `fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c` حفظ شده است.
- وجود، نام دقیق، اندازه، digest سرور و فایل checksum هر شش APK از API انتشار تأیید شد. بررسی باینری و نصب در runner رسمی انجام شد؛ APKها در محیط محلی دوباره دانلود نشدند.
- پیش از ساخت، TypeScript و همهٔ گیت‌های اعتبارسنجی workflow به‌صورت محلی نیز موفق شدند. آزمون خانه با خروج جدید قالب خطی هماهنگ شد؛ مسیر خروج همچنان `/languages` است.
- پوشش آموزشی و آزمون مرورگر: `RUSSIAN-TRAVEL-LINEAR.fa.md`؛ گزارش انتشار: `reports/russian-travel/apk-release-187.json`؛ شواهد نصب جایگزین: `APK-187-UPGRADE-EVIDENCE.md`.

برنامهٔ قبلی را حذف نکنید؛ فایل متناظر را روی همان برنامه نصب کنید. اجازهٔ میکروفن ممکن است در اولین استفاده لازم باشد. آزمون شنیدنی و تشخیص گفتار روی گوشی فیزیکی انجام نشده است.

ثبت خودکار رکورد آپدیت سرور انجام نشده است؛ مدیر در صورت نیاز باید URL فایل متناظر و شمارهٔ واقعی ۱۸۷ را در بخش آپدیت‌ها ثبت کند. موفق‌شدن مرحلهٔ اختیاری workflow به‌تنهایی نشانهٔ انجام این ثبت نیست.
