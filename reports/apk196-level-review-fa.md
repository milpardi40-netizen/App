# گزارش انتشار milo-requested-96 (versionCode ۱۹۶ / ۱٫۰٫۱۹۶) — 2026-11-29

## چه چیزی منتشر شد
- ریلیز جدید از همان متد معمول workflow: `apk-requested.yml` با `learner_login=true` روی شاخۀ `arena/2deba9fd-app`.
- تگ: `milo-requested-96` · هدف: `496cae6f2d72bb6413cbab305cfd1da741d4a5d7` · پررلیز: بله · شش APK + شش `.sha256` + `AdminApp-web.zip` + `.sha256`.
- شمارۀ ۹۵ صرف شد و ریلیز نگرفت: نخستین dispatch (run `46263770918`) در مرحلهٔ **«Verify the Firebase-free chat alert path»** شکست خورد؛ علت دقیق: `scripts/verify-foreground-restart.cjs` در موکشِ lucide آیکونِ `BookOpenCheck` را نداشت (آیکون CTA «مرور کامل سطح» در `LessonCelebration.tsx`). همهٔ شش job یادگیرنده + `admin` همین‌جا قرمز شدند؛ `admin-web` و `release-number` پاس بودند و `publish` هرگز اجرا نشد، پس هیچ ریلیز/تگی ساخته نشد.
- اصلاح: افزودن `BookOpenCheck` به همان موک (سمت موک، بدون تضعیف هیچ assertion). سپس همین فهرست کامل CI preflight محلی اجرا شد (apk-download, apk-filenames, learning-home, russian-travel, russian-travel-book, background-notifications, narration, assessment, progress, learner-controls, level-resume, study-reminder, app-guide, prea1-balance, lesson-assessment, operator-speech, dialogue-room, conversation-home) — همگی پاس.
- بیلد دوباره با run `46264376794`: **هر ۱۰ job سبز** (release-number، شش بیلد APK، admin، admin-web، verify-upgrades، publish).

## محتوای ریلیز نسبت به ۱۹۴
`git diff eb5f968..496cae6` = «مرور کامل سطح» (commit `aeb7e81`) + اصلاح موک CI (commit `496cae6`). هیچ محتوای درسی، صدا یا پیشرفت یادگیری تغییر نکرده؛ روسی سفر دست‌نخورده است.

## کنترل‌های پس از انتشار (همگی واقعاً اجرا شدند)
- metadata assetها از GitHub API خوانده شد: digest هر شش APK و `AdminApp-web.zip` ثبت‌شده در یادداشت ریلیز و در `APK-LINKS.md`. خودِ assetها از این محیط قابل دانلود نیستند (میزبان asset بسته است)، پس re-hash محلی انجام نشد — مثل build #25.
- ارتقای درجا در CI روی شبیه‌ساز API 30: هر هشت مورد (۱۹۴→۱۹۶ و ۱۹۲→۱۹۶) پاس؛ منیفست، ABIهای `arm64-v8a`+`armeabi-v7a`، zip alignment و **همان گواهی امضا** (`fac61745…b9c`) تأیید شد؛ minSdk 24؛ marker دادهٔ خصوصی حفظ شد.
- payload scope دو بسته (`verify-scoped-apk`) برای applicationId و scope زبان‌ها در خود jobهای بیلد پاس شد.
- متن ریلیز تکمیل شد (بخش «مرور کامل سطح» و «Verification & provenance») بدون دست‌زدن به جدول ارتقا و جدول حجم که publish خودش اضافه کرده بود.

## نکات صادقانه
- **رکوردهای به‌روزرسانی درون‌اپ خودکار نوشته نشد**: «In-app release records: not registered automatically» در متن ریلیز. `gh secret list` برای این توکن ۴۰۳ است؛ فهرست‌های اجرا هم نشان می‌دهند secret ثبت/در دسترس نیست. برای انتشار به گوشی‌ها باید URL و `version_code: 196` را از Admin App → به‌روزرسانی اپ‌ها ثبت کنید. هیچ migration دیتابیس اجرا نشد.
- `verify-russian-redesign.cjs` روی پایهٔ سالم هم قرمز است (expectation قدیمی ۸ جمله در برابر ۱۲ جملهٔ ru-pre-01)؛ دست‌ننخورد و تضعیف نشده.
- آزمون‌های این ریلیز = شبیه‌ساز + CI + مرورگر محلی؛ **صدا/میکروفن روی دستگاه فیزیکی برای این بیلد سنجیده نشده است.**
- پنج ریلیز اخیر روی صفحۀ Releases نگه داشته می‌شود (pruning خود workflow)؛ ۱۹۴ و ۹۲ هنوز موجودند.
- اسناد: `APK-LINKS.md` و متن ریلیز به‌روز شد؛ commit این گزارش فقط مستندات است و در APKهای ساخته‌شده وارد نشده (هدف بیلد `496cae6` است).

## لینک‌ها
- ریلیز: https://github.com/milpardi40-netizen/App/releases/tag/milo-requested-96
- اجرا: https://github.com/milpardi40-netizen/App/actions/runs/46264376794 (سبز) · اجرای ناموفق قبلی: https://github.com/milpardi40-netizen/App/actions/runs/46263770918
- بیلد قبلی: https://github.com/milpardi40-netizen/App/releases/tag/milo-requested-94
