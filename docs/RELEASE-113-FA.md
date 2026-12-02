# ریلیز APK — شماره ۱۱۳ (Milo APKs #113)

آدرس: https://github.com/milpardi40-netizen/App/releases/tag/milo-requested-113

- تگ: `milo-requested-113` · عنوان: «Milo APKs #113» · Pre-release (مثل ریلیزهای قبلی)
- versionCode: **۲۱۳** · versionName: `1.0.213`
- زمان ساخت: ۲۰۲۶-۱۲-۰۲ ساعت ۱۸:۲۷ UTC
- commit منبع: `3223b15` (شاخه `arena/555c26bc-app`)

## فایل‌ها

| فایل | بسته | زبان‌ها | حجم |
|---|---|---|---|
| `MiloLang.apk` | `com.devicecontrol.milofive` | en, fr, tr, es, de, ar, iq | ~29.1 MB |
| `MiloLang.3.apk` | `com.devicecontrol.companion` | en, ru | ~44.4 MB |
| `english.apk` | `com.devicecontrol.miloenglish` | en | ~23.7 MB |
| `login.MiloLang.apk` | `com.devicecontrol.milomultilang` | en, de, fr, tr, es, ar, iq | ~29.1 MB |
| `login.MiloLang.3.apk` | `com.devicecontrol.milolang2` | en, ru | ~44.4 MB |
| `AdminApp.apk` | `com.devicecontrol.miloadmin` | en, tr | ~21.4 MB |
| `AdminApp-web.zip` | پنل مدیریت به‌صورت وب استاتیک | — | ~2.6 MB |

برای هر فایل یک `*.sha256` هم منتشر شده است (در مجموع ۱۴ دارایی).

## چه چیزی در این ریلیز هست

همه‌ی این APKها کد چت مدیر ⇄ زبان‌آموز را دارند: پیام بالای کیبورد نمی‌رود،
کپی و ویرایش برای هر دو نقش، ارسال عکس/ویدیو/GIF/فایل/استیکر/ایموجی/ویس.

## بررسی‌های خودکار پیش از انتشار

- پنج فلیور + پنل وب، هر کدام روی رانر تازه و با اعتبارسنجی کامل (`verify-build-scope` + ۲۰ اسکریپت `validate:*`).
- گیت «این APK همان فلیور درست است»: بررسی بسته، scope زبان درون‌خطی، نشانگرهای محتوا، مسیر مدیریت، تصاویر زبان، تعداد اسکن‌ها، اسپلش، فونت‌ها، و نبود مجوز مکان.
- `verify-upgrades`: نصب APK منتشرشده ۱۰۸ و ۱۰۵ روی امولاتور API 30 و ارتقای درجا به ۲۱۳ بدون حذف/تنزل؛ minSdk ۲۴؛ ABIهای `arm64-v8a` و `armeabi-v7a`؛ اثر انگشت گواهی یکسان با ریلیزهای قبلی.
- توضیحات ریلیز شامل جدول ارتقا و ریزحجم‌ها به‌طور خودکار تولید می‌شود.

## تغییرات CI که این ریلیز لازم داشت

1. `63990ce` — گیت جدید `validate:chat-media` به مرحله اعتبارسنجی همان ورک‌فلو اضافه شد (rev 119).
2. `5517358` — گزارش دقیق خطای گیت فلیور (annotation با متن واقعی) + مقاوم‌سازی خواندن manifest با `aapt2`/`apkanalyzer` (rev 120).
3. `3223b15` — قاعده «هشت فونت» حالا فقط فونت‌های خود اپ (Inter/Beiruti/Vazirmatn/Lalezar) را می‌سنجد و فونت همراهِ کتابخانه‌ی بومی (`expo-image-picker`/`expo-video`) را فقط گزارش می‌کند (rev 121).

## نکته‌ها

- ریلیز موقت ۱۱۱ (ساخت ناقص، بدون نسخه‌های login) حذف شد.
- ریلیز ۱۰۱ طبق قاعده‌ی «پنج ریلیز آخر» به‌طور خودکار پاک شد.
- شماره‌ی ۱۱۲ آزاد ماند چون تلاش دوم آن اجرا (ساخت نسخه‌های login) در صف گیت‌هاب گیر کرد؛ ساخت کامل با شماره‌ی ۱۱۳ منتشر شد.
