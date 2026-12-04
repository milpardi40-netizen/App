# بررسی باگ دکمهٔ «بگو» روی Google Pixel 10a

تاریخ بررسی: ۲۰۲۶-۱۲-۰۳
شاهد: ویدیوی `video_2026-12-04_16-22-02.mp4` (۶۰ ثانیه، ۵۶۰×۱۲۸۰) از Google Drive
برنامهٔ داخل ویدیو: **MiloLang English** (درس انگلیسی، مرحلهٔ جمله‌ها)

## ۱) علامتی که کاربر گزارش کرد
دکمهٔ «بگو» فعال نمی‌شود و به واژه/جملهٔ بعدی نمی‌رود.

## ۲) آنچه در ویدیو دیده شد (شواهد)
- کاربر روی جمله‌های «My name is Ben.» و «I am from Spain.» بارها دکمهٔ سبز «بگو» را می‌زند.
- دکمه **همیشه سبز می‌ماند**؛ هرگز به حالت قرمز «تمام شد» نمی‌رود، متن «در حال شنیدن…» ظاهر نمی‌شود، و **هیچ پیام خطایی** زیر دکمه دیده نمی‌شود.
- کاربر به تنظیمات اندروید می‌رود: `App info → Permissions`. اجازهٔ **Microphone = Allowed** است و «Last accessed 20:57» را نشان می‌دهد — یعنی میکروفن **پیش از** ضبط ویدیو (۲۱:۱۶) یک‌بار کار کرده، ولی **در طول ویدیو اصلاً باز نشده** (زمان آخرین دسترسی تغییر نمی‌کند).
- کاربر برنامه را Force stop می‌کند و دوباره باز می‌کند؛ مشکل دقیقاً تکرار می‌شود.

نتیجهٔ مهم: تشخیص گفتار حتی **شروع** نمی‌شود؛ مشکل «شنیده نشدن صدا» نیست، بلکه «باز نشدن میکروفن» است.

## ۳) ریشهٔ مشکل
دکمهٔ «بگو» در `components/SpeakCheck.tsx` است. تابع `start()` به‌ترتیب:
1. در دسترس بودن سرویس تشخیص گفتار را بررسی می‌کند،
2. **اجازهٔ میکروفن را می‌گیرد**،
3. سپس `ExpoSpeechRecognitionModule.start(...)` را صدا می‌زند.

کد قبلی همیشه مستقیم سراغ `requestPermissionsAsync()` می‌رفت:

```ts
const permission = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
```

روی **اندروید ۱۶** (که Pixel 10a با آن عرضه می‌شود) یک باگ شناخته‌شده وجود دارد:
وقتی اجازه **از قبل داده شده** (یا برای همیشه مسدود شده) باشد، سامانهٔ عامل دیگر
`onRequestPermissionsResult` را فراخوانی نمی‌کند. در نتیجه Promiseی
`requestPermissionsAsync()` **برای همیشه معلق می‌ماند** و هرگز resolve نمی‌شود.
این باگ در react-native گزارش شده (issue #53887) و اصلاح آن در نسخه‌های جدیدتر
React Native / Expo آمده است؛ ولی نسخهٔ فعلی پروژه (`react-native 0.81.4` و
`expo-modules-core 3.0.18`) هنوز آسیب‌پذیر است — کد بومیِ نصب‌شده حتی وقتی اجازه
از قبل داده شده، درخواست را به Activity می‌فرستد و منتظر callback می‌ماند.

چرا هیچ خطایی دیده نمی‌شود؟ چون `start()` روی همان `await` گیر می‌کند و هرگز به
بخش‌های بعدی (شروع ضبط، یا نمایش خطا) نمی‌رسد. دکمه نه disabled است و نه خطا
می‌دهد؛ فقط «مرده» به نظر می‌رسد. دقیقاً همان چیزی که در ویدیو دیده می‌شود.

چرا Force stop کمکی نمی‌کند؟ چون با هر بار باز کردن برنامه و زدن دکمه، همان مسیر
و همان باگِ سطح سیستم‌عامل دوباره اجرا می‌شود.

چرا قبلاً (۲۰:۵۷) کار کرده بود؟ اولین بار که اجازه از طریق دیالوگ سیستم داده می‌شود،
callback واقعاً اجرا می‌شود؛ اما درخواست‌های بعدی در حالتِ «از قبل داده‌شده» روی
اندروید ۱۶ معلق می‌مانند.

## ۴) اصلاح انجام‌شده
الگوی توصیه‌شده توسط نگهدارندهٔ خودِ کتابخانهٔ `expo-speech-recognition` و همان
الگویی که از قبل در `lib/russianTurnAudio.ts` استفاده شده بود، اعمال شد:
**اول وضعیت اجازه را بخوان، فقط اگر واقعاً لازم بود دیالوگ درخواست را باز کن.**

در `components/SpeakCheck.tsx` و `components/VoiceAnswerInput.tsx`:

```ts
const existingPermission = typeof ExpoSpeechRecognitionModule.getPermissionsAsync === 'function'
  ? await ExpoSpeechRecognitionModule.getPermissionsAsync()
  : undefined;
if (token !== generation.current) return;
const permission = existingPermission && (existingPermission.granted || existingPermission.canAskAgain === false)
  ? existingPermission
  : await ExpoSpeechRecognitionModule.requestPermissionsAsync();
```

- `getPermissionsAsync()` فقط وضعیت را می‌خواند (بدون Activity، بدون callback) و
  همیشه فوراً برمی‌گردد؛ پس اگر اجازه از قبل داده شده باشد، میکروفن بی‌درنگ باز می‌شود.
- اگر اجازه برای همیشه مسدود باشد (`canAskAgain === false`)، دیگر درخواستِ معلق
  ارسال نمی‌شود و به‌جای دکمهٔ مرده، پیام خطای واقعی نمایش داده می‌شود.
- دیالوگ سیستم فقط وقتی باز می‌شود که اجازه واقعاً لازم است و کاربر هنوز می‌تواند
  آن را بدهد؛ در این حالت callback به‌درستی اجرا می‌شود.

این اصلاح مستقل از نسخهٔ React Native کار می‌کند و نیازی به ارتقای سنگین بومی ندارد.

## ۵) اعتبارسنجی
- `tsc --noEmit` → سبز.
- `verify-speaking-skip.cjs` → سبز. هشِ parityِ release72 دست‌نخورده ماند (اصلاحِ
  اجازه به‌صورت یک diffِ ایزوله به خطِ پایه projection شد) و دو آزمون رگرسیونِ
  تازهٔ اندروید ۱۶ اضافه شد:
  - اجازهٔ از‌قبل‌داده‌شده + `requestPermissionsAsync`ِ برای‌همیشه‌معلق → میکروفن
    باید باز شود و دیالوگ هرگز دوباره باز نشود.
  - اجازهٔ برای‌همیشه‌مسدود + درخواستِ معلق → ضبط شروع نشود و پیام خطای واقعی
    نمایش داده شود.
- `verify-russian-travel-speech-handoff.cjs` → سبز (۳۵ بررسی). قرارداد مسیر
  پیش‌فرض به «اول خواندن اجازه» به‌روزرسانی شد.
- `verify-russian-travel-auto-mic.cjs`، `verify-speech-policy.mjs`،
  `verify-dialogue-room.cjs`، `verify-real-assessment-ui.cjs`،
  `verify-english-a1-integration.cjs`، `verify-lesson-stage-navigation.cjs`،
  `verify-arabic-a1-integration.cjs`، `verify-russian-a1-integration.cjs` → سبز.
- قرمزهای از‌قبل‌موجود و بی‌ربط (روی commit پایه هم دقیقاً شکست می‌خورند و دست
  نخورده‌اند): `verify-russian-studio.cjs`، `verify-french-a1-integration.cjs`،
  `verify-german-a1-integration.cjs`.

## ۶) آنچه کاربر باید بداند
این اصلاح در کد JavaScript است و داخل APK بسته‌بندی می‌شود؛ بنابراین برای رسیدن
به دست کاربر **یک APK جدید لازم است**. APK فعلیِ نصب‌شده روی Pixel 10a این اصلاح
را ندارد. پس از نصب نسخهٔ جدید، دکمهٔ «بگو» باید بی‌درنگ فعال شود و به جملهٔ بعدی
برود. (آزمایش نهایی روی دستگاه فیزیکی هنوز توصیه می‌شود.)
