# Milo APKs — build #105 (versionCode 205 / 1.0.205)

Release page: https://github.com/milpardi40-netizen/App/releases/tag/milo-requested-105

این بیلد از شاخۀ `arena/2deba9fd-app` در کامیت `602a380` ساخته شده است (workflow_dispatch با `learner_login=true`، run 46500823209؛ همهٔ ۱۰ جاب سبز؛ شماره‌گذاری بیلد توسط workflow به دنبال شکست بیلد ۲۰۴ تکرار نشده و مستقیم ۱۰۵ شد). محتوایش همان بیلد ۲۰۳ است **به‌اضافهٔ:** (۱) فیکس صدای اپراتور — برچسب زبان به‌صورت کد کامل (`ar-SA`) به موتور اندروید داده می‌شد و موتور آن را «ناشناخته» رد می‌کرد؛ حالا مثل بقیهٔ مسیرها کد ساده داده می‌شود (`ar`). (۲) **بستهٔ صدای ضبط‌شدهٔ عربی** — تا امروز هیچ صدایی برای عربی وجود نداشت (نه پک دانلودی، نه پکی داخل اپ؛ هر زبان دیگری صدای ضبط‌شده داشت به‌جز عربی). حالا ۲۱۰۵ عبارت عربی (همهٔ ۷۴۹ جملهٔ درس‌ها + خطوط دیالوگ + لغات درون‌خطی + ۴ واحد تلفظ) با eSpeak NG داخل CI ساخته شده و در همین ریلیز عمومی `milo-content-v1` کنار بقیهٔ زبان‌ها منتشر شده است (`core-ar-*.mp3`، `core-audio-index.json` بزرگ‌تر در همان ریلیز). در خود اپ: `playArabicSpeech` اول ضبط‌شده‌ها را (فقط برای دستگاه‌های «صدای ضبط‌شده» یا سوییچ خودکار پس از ۳ خطای موتور) امتحان می‌کند؛ در غیر این صورت صدای گوشی؛ اگر موتور گوشی خطا داد، به‌جای سکوت، ضبط‌شدهٔ عربی پخش می‌شود؛ `warmArabicSpeech` بستهٔ عربی را هم ثبت می‌کند؛ اپراتور گفت‌وگو هم به ضبط‌شده پناه می‌برد. اگر صفحهٔ اپراتور را با گوشی‌ای که موتور گوشی عربی ندارد امتحان کنید، حالا صدای ضبط‌شده می‌آید. هیچ محتوا/ساختار/متن درسی تغییر نکرده است. ارتقای درجا ۲۰۳/۲۰۲ ← ۲۰۵ روی شبیه‌ساز API 30 با حفظ امضاء (`fac61745…`) و بدون Uninstall و حذف داده پاس شد. رکوردهای به‌روزرسانی درون‌برنامه‌ای خودکار ثبت نشدند؛ برای به‌روزرسانی درون‌برنامه، فایل را از Admin App منتشر کنید. بیلدهای قدیمی‌تر از این با سیاست «۵ ریلیز آخر» هرس می‌شوند.

| فایل | زبان‌ها | ورود | حجم | لینک مستقیم |
|---|---|---|---|---|
| `MiloLang.apk` | en, fr, tr, es, de, ar | ندارد | ۲۶٫۰ MB | https://github.com/milpardi40-netizen/App/releases/download/milo-requested-105/MiloLang.apk |
| `MiloLang.3.apk` | en, ru | ندارد | ۴۱٫۱ MB | https://github.com/milpardi40-netizen/App/releases/download/milo-requested-105/MiloLang.3.apk |
| `login.MiloLang.apk` | en, de, fr, tr, es, ar | دارد | ۲۶٫۰ MB | https://github.com/milpardi40-netizen/App/releases/download/milo-requested-105/login.MiloLang.apk |
| `login.MiloLang.3.apk` | en, ru | دارد | ۴۱٫۱ MB | https://github.com/milpardi40-netizen/App/releases/download/milo-requested-105/login.MiloLang.3.apk |
| `english.apk` | en | ندارد | ۲۱٫۴ MB | https://github.com/milpardi40-netizen/App/releases/download/milo-requested-105/english.apk |
| `AdminApp.apk` | en, tr (پنل مدیریت) | — | ۱۹٫۵ MB | https://github.com/milpardi40-netizen/App/releases/download/milo-requested-105/AdminApp.apk |
| `AdminApp-web.zip` | پنل مدیریت وب | — | ۲٫۵ MB | https://github.com/milpardi40-netizen/App/releases/download/milo-requested-105/AdminApp-web.zip |

## SHA-256

مقادیر digest متادیتای خودِ assetها از API ریلیز GitHub (فیلد `digest`) گرفته شده‌اند؛ فایل‌ها محلی هاش نشدند. فایل‌های `<name>.sha256` کنار هر asset هم روی همین ریلیز هستند.

```
AdminApp-web.zip     fb7c8f9a1965e7cfaf61bad1e2be6fd6a93d8e22119cbbf33ff74d51c867099e
AdminApp.apk         ae78ef1554edac2585d65b58c436a534fe9968fe3a3a5a2ca125682d83926157
english.apk          ac05896d7a8b204855a0f17c453e98ac84d2606bc63b6bd47689400a653d2cb3
login.MiloLang.3.apk b79cb8ea6e95d459046cd7eac94fb56225bc3fb6c4de1a4ddaf96536e387c982
login.MiloLang.apk   c14d5b504805519b3ac486ce42e2456ccf84d53afe084608e3e2f34df90060b7
MiloLang.3.apk       0958870e78ca0ac454733f462f61ca2a3d13d810ab3d537616d16cc326b0a56f
MiloLang.apk         37770511c158b9a287631dd2460c12fa1cea218e3d9f8cb42f1a7e7d362e38f0
```

---

## قبلی — build #103 (versionCode 203 / 1.0.203)

Release page: https://github.com/milpardi40-netizen/App/releases/tag/milo-requested-103

این بیلد از شاخۀ `arena/2deba9fd-app` در کامیت `b122442` ساخته شده است (workflow_dispatch با `learner_login=true`، run 46482286162، بیلد ۲۰۳، بدون خطای ساخت؛ ده/ده جاب سبز). محتوایش همان بیلد ۲۰۲ است **به‌اضافهٔ فیکس لایهٔ صدا**: دستگاه‌هایی که به‌خاطر سه شکست متوالیِ TTS به حالت «صدای ضبط‌شده» گیر کرده بودند — و با روشن بودن این حالت، هر پخش اول یک دانلود ۸ ثانیه‌ای از GitHub را امتحان می‌کرد (که روی شبکه‌های مسدود فقط معلق می‌ماند و هیچ صدایی پخش نمی‌شد؛ در عمل «هیچ زبانی — حتی انگلیسی — صدا ندارد») — حالا با اولین آپدیت به صدای گوشی برمی‌گردند: بازیابی یک‌بارهٔ خودکارِ سوییچ خودکار ضبط‌شده (انتخاب دستی کاربر هرگز لمس نمی‌شود)، بازگشت خودکار به صدای گوشی با اولین موفقیت TTS (خوددرمانی، شامل صدای اپراتور)، بودجهٔ ۲٫۵ ثانیه برای تلاش ضبط به‌جای معلق ماندن بی‌نهایت، و لغو کامل شروع دانلود bundle بعد از انصراف. هیچ محتوا، فایل محتوایی، متن درس، ساختار صفحات یا منطق مسیرهای یادگیری در این بیلد تغییر نکرده است. **تذکر صادقانه:** اگر موتور TTS خودِ گوشی (مثلاً Samsung TTS روی یک One UI خاص) واقعاً خراب یا بدون دادهٔ زبانی باشد، هیچ اپ دیگری هم بدون آن داده صدا نمی‌سازد؛ آن دستگاه‌ها باید در تنظیمات گوشی موتور Google TTS + دادهٔ زبانی را نصب کنند. ارتقای درجا ۲۰۲ ← ۲۰۳ (و ۲۰۲/۲۰۱ ← ۲۰۳ برای login.MiloLang) روی شبیه‌ساز API 30 با حفظ امضاء، بدون Uninstall و بدون حذف دادهٔ خصوصی (Marker) پاس شد. رکوردهای به‌روزرسانی درون‌برنامه‌ای به‌صورت خودکار ثبت نشدند؛ برای به‌روزرسانی درون‌برنامه، فایل را از Admin App منتشر کنید. ریلیزهای قدیمی‌تر از ۱۰۲ با سیاست «۵ ریلیز آخر» هرس شدند.

| فایل | زبان‌ها | ورود | حجم | لینک مستقیم |
|---|---|---|---|---|
| `MiloLang.apk` | en, fr, tr, es, de, ar | ندارد | ۲۶٫۰ MB | https://github.com/milpardi40-netizen/App/releases/download/milo-requested-103/MiloLang.apk |
| `MiloLang.3.apk` | en, ru | ندارد | ۴۱٫۱ MB | https://github.com/milpardi40-netizen/App/releases/download/milo-requested-103/MiloLang.3.apk |
| `login.MiloLang.apk` | en, de, fr, tr, es, ar | دارد | ۲۶٫۰ MB | https://github.com/milpardi40-netizen/App/releases/download/milo-requested-103/login.MiloLang.apk |
| `login.MiloLang.3.apk` | en, ru | دارد | ۴۱٫۱ MB | https://github.com/milpardi40-netizen/App/releases/download/milo-requested-103/login.MiloLang.3.apk |
| `english.apk` | en | ندارد | ۲۱٫۴ MB | https://github.com/milpardi40-netizen/App/releases/download/milo-requested-103/english.apk |
| `AdminApp.apk` | en, tr (پنل مدیریت) | — | ۱۹٫۵ MB | https://github.com/milpardi40-netizen/App/releases/download/milo-requested-103/AdminApp.apk |
| `AdminApp-web.zip` | پنل مدیریت وب | — | ۲٫۵ MB | https://github.com/milpardi40-netizen/App/releases/download/milo-requested-103/AdminApp-web.zip |

## SHA-256

مقادیر digest متادیتای خودِ assetها از API ریلیز GitHub (فیلد `digest`) گرفته شده‌اند؛ فایل‌ها محلی هاش نشدند. فایل‌های `<name>.sha256` کنار هر asset هم روی همین ریلیز هستند.

```
AdminApp-web.zip     1a52ef606095a41ee52bcc5789e2dcf1f27d18f749ee9b367c1403ab0f61acd3
AdminApp.apk         70f47b21d68b6b715afba2b3e7a3e63a824a02d47f0738d8962166cf9f8add2d
english.apk          f64f845e3541e07ef10d8f5ef678f5721f6ec7a9e2d041a55aa9e9385eac3960
login.MiloLang.3.apk f8c7d3da963f167506bd1bb4d2a89ce705625fd950e1ba264485d3d0528c463d
login.MiloLang.apk   94740c233100b33102a95d08b8d5a4f7017284507e997cebd3e8d95c44682d01
MiloLang.3.apk       58dc0f7316cb2171f5a0e5c2b966be77e32fd3366c11b0a2852acd6dca3726ba
MiloLang.apk         8b0991f52ffb2f3db26ba214ff913dab02a1bc1efed155f856d1a854cd880db5
```

---

## قبلی — build #102 (versionCode 202 / 1.0.202)

Release page: https://github.com/milpardi40-netizen/App/releases/tag/milo-requested-102

این بیلد از شاخۀ `arena/2deba9fd-app` در کامیت `20f9fdf` ساخته شده است (workflow_dispatch، run 46431350058، بیلد ۲۰۲، بدون خطای ساخت). محتوایش همان سنجش واقعیِ حرفه‌ای‌ترِ بیلد ۲۰۱ است **به‌اضافهٔ بازطراحی کامل «سنجش واقعی»**: صفحهٔ توجیهی قبل از آزمون، نقشهٔ ۷ ایستگاهی (خوانش ← شنیدن ← جمله‌سازی ← واژگان ← گفت‌وگو ← نگارش ← گفتار)، حرکت خودکار پس از پاسخ درست، تصحیح خودکار سؤال‌های ترتیب‌یابی و تطبیقی، صفحهٔ نتیجه با حلقهٔ SVG و شمارش تدریجی درصد، نوار پیشرفت هر ایستگاه، زمان کلاهک‌گذاری‌شدهٔ هر تلاش، بنر «نشان تسلط»، صفحهٔ فهرست با فیلتر (همه/بازشده/هنوز انجام نداده/نشانه‌دار) و نوار تسلط هر سطح با نقطه‌های طلایی/سبز/سفید، و سؤال کمکیِ بدون‌نمره بعد از دو پاسخ غلط متوالی در هر ایستگاه (بدون تأثیر روی نمره/مرور فاصله‌دار/کارنامهٔ خطاها). فرمول تسلط بدون تغییر مانده است (کل ≥۷۵٪ و شنیدن ≥۸۰٪ و نگارش+دیکته ≥۸۰٪). ارتقای درجا ۲۰۱ ← ۲۰۲ روی شبیه‌ساز API 30 با حفظ امضاء، بدون Uninstall و بدون حذف دادهٔ خصوصی (Marker) پاس شد. رکوردهای به‌روزرسانی درون‌برنامه‌ای به‌صورت خودکار ثبت نشدند (مثل بیلد ۲۰۱)؛ برای به‌روزرسانی درون‌برنامه، فایل را از Admin App منتشر کنید.

| فایل | زبان‌ها | ورود | حجم | لینک مستقیم |
|---|---|---|---|---|
| `MiloLang.apk` | en, fr, tr, es, de, ar | ندارد | ۲۶٫۰ MB | https://github.com/milpardi40-netizen/App/releases/download/milo-requested-102/MiloLang.apk |
| `MiloLang.3.apk` | en, ru | ندارد | ۴۱٫۱ MB | https://github.com/milpardi40-netizen/App/releases/download/milo-requested-102/MiloLang.3.apk |
| `english.apk` | en | ندارد | ۲۱٫۴ MB | https://github.com/milpardi40-netizen/App/releases/download/milo-requested-102/english.apk |
| `AdminApp.apk` | en, tr (پنل مدیریت) | — | ۱۹٫۵ MB | https://github.com/milpardi40-netizen/App/releases/download/milo-requested-102/AdminApp.apk |
| `AdminApp-web.zip` | پنل مدیریت وب | — | ۲٫۵ MB | https://github.com/milpardi40-netizen/App/releases/download/milo-requested-102/AdminApp-web.zip |

## SHA-256

مقادیر digest متادیتای خودِ assetها از API ریلیز GitHub (فیلد `digest`) گرفته شده‌اند؛ فایل‌ها محلی هاش نشدند. فایل‌های `<name>.sha256` کنار هر asset هم روی همین ریلیز هستند.

```
AdminApp-web.zip     294f5965bc4b6d453f68ce9b9280e9d3a5b878b4ada0908f04983f9e01f7ce73
AdminApp.apk         a6e44e039b2ea1d3ab86d7b18435a60731a2445a337f14fd995eb46103d2d2c4
english.apk          19c0ed857e7c537a138d68b34fca241695c6f656b7fa1a12998e5f63dd719a36
MiloLang.3.apk       6bc1abdc51bc42249e2fc035c6575844a68e555973702fd85eeaf1484c189957
MiloLang.apk         83a0f72524eabea417d14639e0c483c091f1e3ec7868fd858f1400cb35d9cc53
```

---

## قبلی — build #101 (versionCode 201 / 1.0.201)

Release page: https://github.com/milpardi40-netizen/App/releases/tag/milo-requested-101 — ریلیز ۱۰۱ دست‌نخورده باقی مانده است؛ بیلد ۲۰۲ آن را بازنویسی نمی‌کند. جزئیات و هش‌های ۱۰۱ در [تاریخچهٔ گیت](https://github.com/milpardi40-netizen/App/blob/arena/2deba9fd-app/APK-LINKS.md) و روی همان صفحهٔ ریلیز موجود است.
