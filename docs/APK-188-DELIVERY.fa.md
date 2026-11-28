# تحویل APK نسخهٔ ۱.۰.۱۸۸

هر شش فایل ساخته و منتشر شدند. دو خروجی `.3` شامل انگلیسی، روسی اصلی و روسی در سفر با پس‌زمینه و ظاهر جدید، همهٔ ۶۳ درس، فونت‌های فعلی بولد و روند خودکار نمونه→میکروفن هستند. دامنهٔ زبان و تنظیم ورود سایر خروجی‌ها حفظ شده است.

| فایل | محتوا | دانلود |
|---|---|---|
| `MiloLang.3.apk` | انگلیسی / روسی اصلی / روسی سفر، بدون ورود | [دریافت](https://github.com/milpardi40-netizen/App/releases/download/milo-requested-88/MiloLang.3.apk) |
| `login.MiloLang.3.apk` | همان سه بخش، با ورود | [دریافت](https://github.com/milpardi40-netizen/App/releases/download/milo-requested-88/login.MiloLang.3.apk) |
| `MiloLang.apk` | شش‌زبانه بدون روسی، بدون ورود | [دریافت](https://github.com/milpardi40-netizen/App/releases/download/milo-requested-88/MiloLang.apk) |
| `login.MiloLang.apk` | شش‌زبانه بدون روسی، با ورود | [دریافت](https://github.com/milpardi40-netizen/App/releases/download/milo-requested-88/login.MiloLang.apk) |
| `english.apk` | فقط انگلیسی، بدون ورود | [دریافت](https://github.com/milpardi40-netizen/App/releases/download/milo-requested-88/english.apk) |
| `AdminApp.apk` | مدیریت | [دریافت](https://github.com/milpardi40-netizen/App/releases/download/milo-requested-88/AdminApp.apk) |

## بررسی‌ها

- منبع ساخت: `3fa8dfff4024fc544efe746155e62e9e188159c4` روی شاخهٔ همین جلسه.
- [اجرای رسمی 46191802935](https://github.com/milpardi40-netizen/App/actions/runs/46191802935): هر ده job موفق؛ ساخت شش APK در runnerهای مستقل، گیت‌های محتوا و رابط، بررسی هویت بسته و امضا، آزمون نصب جایگزین و انتشار.
- نسخهٔ واقعی `1.0.188` و `versionCode=188`؛ برچسب `milo-requested-88`.
- هشت مسیر نصب جایگزین روی Android API30 موفق: هر شش خروجی از ۱۸۷ به ۱۸۸؛ همچنین دو خروجی شش‌زبانه از ۱۸۶ به ۱۸۸. نشانگر دادهٔ خصوصی در نصب جایگزین حفظ شد؛ این، آزمون کامل تاریخچهٔ واقعی کاربر نیست.
- minSdk=24 و هر دو معماری ARM64/ARM32؛ امضای قبلی `fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c` حفظ شده است.
- وجود، نام دقیق، اندازه، digest سرور و فایل checksum هر شش APK از API انتشار تأیید شد. بررسی باینری و نصب در runner رسمی انجام شد؛ APKها در محیط محلی دوباره دانلود نشدند.
- پیش از ساخت، TypeScript و همهٔ گیت‌های اعتبارسنجی workflow به‌صورت محلی نیز موفق شدند. ۶۹ بررسی ظاهر و اندازهٔ ثابت فونت، ۳۴ بررسی hook و ۱۸ بررسی hook واقعی همراه SpeakCheck واقعی با مرزهای Android شبیه‌سازی‌شده نیز موفق شدند. در حالت مطالعه، نمونه خودکار خوانده می‌شود ولی میکروفن باز نمی‌شود.
- پوشش آموزشی و آزمون مرورگر: `RUSSIAN-TRAVEL-COLOR-POLISH.fa.md`؛ گزارش انتشار: `reports/russian-travel/apk-release-188.json`؛ شواهد نصب جایگزین: `APK-188-UPGRADE-EVIDENCE.md`.

برنامهٔ قبلی را حذف نکنید؛ فایل متناظر را روی همان برنامه نصب کنید. اجازهٔ میکروفن ممکن است در اولین استفاده لازم باشد. آزمون شنیدنی و تشخیص گفتار روی گوشی فیزیکی انجام نشده است.

ثبت خودکار رکورد آپدیت سرور انجام نشده است؛ مدیر در صورت نیاز باید URL فایل متناظر و شمارهٔ واقعی ۱۸۸ را در بخش آپدیت‌ها ثبت کند. موفق‌شدن مرحلهٔ اختیاری workflow به‌تنهایی نشانهٔ انجام این ثبت نیست.
