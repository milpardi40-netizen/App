# تحویل APK نسخهٔ۱.۰.۱۸۴

**هر شش خروجی منتشر شده است.** در دو نسخهٔ سه‌بخشی، صفحهٔ اصلی سه کارت مستقل «انگلیسی»، «روسی اصلی» و «روسی در سفر» دارد. دوره‌ها و پیشرفت روسی اصلی و سفر جدا هستند.

| فایل | نسخه | دانلود |
| --- | --- | --- |
| `MiloLang.3.apk` | سه‌بخشی، بدون ورود | [دریافت APK](https://github.com/milpardi40-netizen/App/releases/download/milo-requested-84/MiloLang.3.apk) |
| `login.MiloLang.3.apk` | سه‌بخشی، با ورود | [دریافت APK](https://github.com/milpardi40-netizen/App/releases/download/milo-requested-84/login.MiloLang.3.apk) |
| `MiloLang.apk` | شش‌زبانه، بدون ورود و بدون روسی | [دریافت APK](https://github.com/milpardi40-netizen/App/releases/download/milo-requested-84/MiloLang.apk) |
| `login.MiloLang.apk` | شش‌زبانه، با ورود و بدون روسی | [دریافت APK](https://github.com/milpardi40-netizen/App/releases/download/milo-requested-84/login.MiloLang.apk) |
| `english.apk` | فقط انگلیسی، بدون ورود | [دریافت APK](https://github.com/milpardi40-netizen/App/releases/download/milo-requested-84/english.apk) |
| `AdminApp.apk` | مدیریت | [دریافت APK](https://github.com/milpardi40-netizen/App/releases/download/milo-requested-84/AdminApp.apk) |

## بررسی انجام‌شده

- TypeScript، نام‌گذاری/سازگاری فایل‌ها، ورودی زبان‌ها، جداسازی سه بخش و آزمون‌های محتوای سفر موفق بودند.
- هر شش بیلد در runner مستقل ساخته و بسته/نسخه/دامنه/امضای آن‌ها بررسی شد. شناسهٔ نصب و گواهی امضا ثابت ماندند.
- در Android API30 آزمایش نصب جایگزین، بدون حذف نسخهٔ قبلی، در۸مسیر انجام شد و نشانگر دادهٔ خصوصی حفظ شد؛ این تأیید کامل رابط یا صدای روی گوشی واقعی نیست.
- برای نسخه‌های دارای ورود که انتشار قدیمی‌شان با سیاست نگهداری حذف شده بود، باینریِ artifactِ همان ساخت‌های رسمی و موفق با هش ZIP و APK، بسته و امضای واقعی بررسی شد؛ جای خالی با حدس یا فایل ساختگی پر نشد.
- بسته‌ها ARM64 و ARM32 و حداقل Android API24 هستند.
- گزارش ممیزی کتاب همچنان بازبینی نخستِ دامنه‌دار است؛ انتشار APK به معنی تأیید داده‌های تاریخیِ کنارگذاشته‌شده یا مجوز بازنشر کتاب نیست.

## نصب

نسخهٔ مناسبِ ورود/بدون‌ورود خود را انتخاب و **روی نسخهٔ قبلی نصب کنید؛ برنامهٔ قبلی را حذف نکنید**.
ثبت خودکار این نسخه در جدول به‌روزرسانیِ سرور انجام نشده است. لینک مستقیم آماده است؛ در صورت نیاز به نمایش اعلان آپدیت در اپ، مدیر باید لینک و شمارهٔ واقعی۱۸۴ را در پنل مدیریت ثبت کند.

## شواهد

- [اجرای موفق ساخت](https://github.com/milpardi40-netizen/App/actions/runs/46155030459)
- [صفحهٔ انتشار](https://github.com/milpardi40-netizen/App/releases/tag/milo-requested-84)
- `reports/russian-travel/apk-release-184.json`: بسته‌ها، اندازه، هش و لینک واقعی دارایی‌های منتشرشده.
- `reports/russian-travel/APK-184-UPGRADE-EVIDENCE.md`: متن شواهد سازگاری از انتشار رسمی.
- `reports/russian-travel/three-section-browser-tests.json`: آزمون سه ورودی در مرورگر با خروجی scope برابرen,ru.
