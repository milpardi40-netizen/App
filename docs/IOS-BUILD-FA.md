# ساخت و نصب نسخهٔ iOS

## آخرین خروجی ساخته‌شده
- ریلیز: `milo-ios-202612031146-217` — https://github.com/milpardi40-netizen/App/releases/tag/milo-ios-202612031146-217
- فایل: `MiloLang-ios-217-unsigned.ipa` (۳۹.۷ مگابایت) + `.sha256` — شمارهٔ بیلد ۲۱۷، برابر با آخرین نسخهٔ اندروید (`1.0.217`)
- اجرای سازنده: `Build iOS app` ران `47093742402` روی `macos-15-intel` (۳۸ دقیقه)
- شمارهٔ بیلد را با `-f version_code=217` می‌دهیم تا با اندروید یکی باشد؛ پیش‌فرض `GITHUB_RUN_NUMBER + 100` است.

## آنچه ساخته می‌شود
`GitHub Actions → Build iOS app` روی یک رانندهٔ macOS، همان بستهٔ جاوااسکریپت اپ را با Xcode آرشیو می‌کند و یک **IPA بدون امضا** می‌سازد:

- فایل: `MiloLang-ios-<build>-unsigned.ipa` (+ `.sha256`)
- ریلیز: تگ `milo-ios-<timestamp>-<build>` با متن راهنمای نصب
- آرتیفکت همان اجرا هم در تب Actions قابل دانلود است

## چرا «بدون امضا»
نصب اپ روی آیفون بدون امضای اپل ممکن نیست، و امضا به حساب اپل شما (شناسه، گواهی و پروفایل) نیاز دارد که نمی‌تواند روی رانندهٔ CI نگه داشته شود. بنابراین خروجی، اپِ کامل و اجرایی است که فقط مرحلهٔ امضا کم دارد.

## راه‌های نصب (هر سه بدون نیاز به مک، جز مورد ۲)
۱. **Sideloadly / AltStore** (ویندوز، مک، لینوکس): فایل IPA را بکشید داخل برنامه، با Apple ID رایگان امضا کنید. اپ اجرا می‌شود و هر ۷ روز با همان ابزار تمدید می‌شود.
۲. **Xcode**: پروژه را باز کنید، در *Signing & Capabilities* تیم خودتان را انتخاب کنید و روی گوشی Run بزنید.
۳. **حساب دولوپر پولی**: با گواهی توزیع، همان IPA را دوباره امضا کنید (اعتبار ۱۲ ماه) یا پروژه را با `xcodebuild -exportArchive` و گزینه‌های export خودتان اکسپورت کنید.

## اجرای دستی
```
gh workflow run ios-build.yml --ref <branch> -f flavour=five -f version_code=218
```
`flavour`: `five` (هفت‌زبانه، بدون لاگین، بستهٔ `com.devicecontrol.milofive`) · `english` (`com.devicecontrol.miloenglish`) · `login` (`com.devicecontrol.milomultilang`)

شناسه‌های iOS از `app.config.js` می‌آیند و به‌ازای هر بیلد یکسان و پایدار هستند؛ نسخهٔ اندروید و iOS از یک شمارهٔ بیلد تغذیه می‌شوند.

## پیش‌نیازهای داخل اپ (بررسی‌شده)
`NSMicrophoneUsageDescription`، `NSSpeechRecognitionUsageDescription`، `NSFaceIDUsageDescription`، `NSPhotoLibraryUsageDescription` و `NSCameraUsageDescription` به‌صورت خودکار از پلاگین‌های Expo ساخته می‌شوند (`expo prebuild -p ios` تولیدشان می‌کند) — بدون این‌ها iOS هنگام استفاده از میکروفن اپ را می‌بندد.

## اگر رانندهٔ macOS در دسترس نبود
در این مخزن، جاب‌های `macos-*` بلافاصله و بدون گرفتن راننده لغو می‌شوند (اجرای ۴۷۰۷۸۰۶۶۵۰۷ و ۴۷۰۷۸۱۷۰۹۸۳: `runner=none`، چهار ثانیه). یعنی پلن/تنظیمات همین ریپازیتوری اجازهٔ macOS نمی‌دهد، نه اینکه ورک‌فلو ایراد داشته باشد. سه راه جایگزین:

۱. **هر مک خودتان** (یا مک یکی از همکاران) — یک دستور، همان کاری که CI می‌کند:
```
./scripts/build-ios.sh five            # IPA بدون امضا
TEAM=ABCDE12345 ./scripts/build-ios.sh five   # آرشیو امضاشده با تیم خودتان
```
۲. **EAS Build** (زیرساخت مک اکسپو، با حساب اپل خودتان): `npx eas-cli build -p ios --profile preview` — نیاز به `eas login` و Apple ID.
۳. فعال‌کردن دقیقه‌های macOS در تنظیمات Billing سازمان، یا عمومی‌کردن ریپازیتوری؛ بعد از آن همان ورک‌فلو `Build iOS app` بدون تغییر کار می‌کند.

## محدودیت‌ها
- iOS روی شبیه‌ساز/دستگاه به ترتیب امضا نیاز دارد؛ CI فقط آرشیو می‌کند.
- اعلان‌های پوش iOS به پروفایل و entitlements (`aps-environment`) نیاز دارند؛ در بیلد بدون امضا فقط اعلان‌های محلی کار می‌کنند.
- تا زمانی که امضا نشود، App Store/TestFlight در دسترس نیست؛ برای آن حساب دولوپر پولی لازم است.
