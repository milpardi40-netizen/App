Installable Android APKs, each built on its own clean runner.

**versionCode: 184** · version name `1.0.184` (use these in Admin App → به‌روزرسانی اپ‌ها)

- `AdminApp.apk` — manager app, package `com.devicecontrol.miloadmin`, languages en, tr
- `AdminApp-web.zip` — the same management panel as a static website (unzip and serve the folder)
- `login.MiloLang.apk` — MiloMultiLanguage WITH login, package `com.devicecontrol.milomultilang`, languages en,de,fr,tr,es,ar
- `MiloLang.3.apk` — three-section MiloLang (English, main Russian, travel Russian) WITHOUT login, package `com.devicecontrol.companion`, languages en, ru
- `login.MiloLang.3.apk` — three-section MiloLang (English, main Russian, travel Russian) WITH login, package `com.devicecontrol.milolang2`, languages en, ru
- `MiloLang.apk` — six-language MiloMultiLanguage WITHOUT login, package `com.devicecontrol.milofive`, languages en,fr,tr,es,de,ar
- `english.apk` — English-only MiloLang WITHOUT login, package `com.devicecontrol.miloenglish`, language en



### Android upgrade checks

Android API 30 emulator: installed the official baseline, replaced it with the exact release APK and read back a marker in private app data. No uninstall or downgrade during replacement.

| APK | In-place upgrade | minSdk | APK ABIs | Signer certificate SHA-256 | Baseline source |
|---|---|---|---|---|---|
| `MiloLang.apk` | 183 → 184 | 24 | arm64-v8a, armeabi-v7a | `fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c` | published release milo-requested-83 |
| `MiloLang.apk` | 182 → 184 | 24 | arm64-v8a, armeabi-v7a | `fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c` | published release milo-requested-82 |
| `login.MiloLang.apk` | 125 → 184 | 24 | arm64-v8a, armeabi-v7a | `fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c` | successful CI artifact 14701132660 (release pruned) |
| `login.MiloLang.apk` | 124 → 184 | 24 | arm64-v8a, armeabi-v7a | `fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c` | successful CI artifact 14674184107 (release pruned) |
| `MiloLang.3.apk` | 183 → 184 | 24 | arm64-v8a, armeabi-v7a | `fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c` | published release milo-requested-83 |
| `login.MiloLang.3.apk` | 125 → 184 | 24 | arm64-v8a, armeabi-v7a | `fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c` | successful CI artifact 14701486512 (release pruned) |
| `english.apk` | 183 → 184 | 24 | arm64-v8a, armeabi-v7a | `fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c` | published release milo-requested-83 |
| `AdminApp.apk` | 183 → 184 | 24 | arm64-v8a, armeabi-v7a | `fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c` | published release milo-requested-83 |

In-app release records: not registered automatically. Use the matching direct APK, or publish its URL and actual build number from the Admin App.

### APK size breakdown — MiloLang.apk (41.7 MB)

| part | compressed in APK | uncompressed |
|---|---:|---:|
| JS bundle | 20.0 MB | 20.0 MB |
| res (Android resources) | 7.4 MB | 8.8 MB |
| lib/arm64-v8a | 4.4 MB | 13.1 MB |
| classes.dex (Java/Kotlin) | 4.4 MB | 10.6 MB |
| lib/armeabi-v7a | 3.9 MB | 9.0 MB |
| resources.arsc | 1.3 MB | 1.3 MB |
| other | 0.2 MB | 0.3 MB |
| assets (fonts/images/audio) | 0.0 MB | 0.0 MB |

<details><summary>25 largest files</summary>

| file | compressed |
|---|---:|
| `assets/index.android.bundle` | 19.96 MB |
| `classes.dex` | 3.01 MB |
| `lib/arm64-v8a/libreactnative.so` | 1.85 MB |
| `lib/armeabi-v7a/libreactnative.so` | 1.66 MB |
| `classes2.dex` | 1.42 MB |
| `resources.arsc` | 1.28 MB |
| `lib/arm64-v8a/libhermes.so` | 0.85 MB |
| `lib/armeabi-v7a/libhermes.so` | 0.78 MB |
| `res/S7.png` | 0.70 MB |
| `res/Rq.png` | 0.70 MB |
| `res/St.png` | 0.48 MB |
| `res/98.png` | 0.48 MB |
| `lib/arm64-v8a/libc++_shared.so` | 0.39 MB |
| `res/4m.jpg` | 0.35 MB |
| `lib/armeabi-v7a/libc++_shared.so` | 0.33 MB |
| `res/FS.jpg` | 0.33 MB |
| `res/2d.jpg` | 0.30 MB |
| `lib/arm64-v8a/libexpo-modules-core.so` | 0.28 MB |
| `res/_F.jpg` | 0.26 MB |
| `res/NN.png` | 0.25 MB |
| `res/42.png` | 0.25 MB |
| `lib/armeabi-v7a/libexpo-modules-core.so` | 0.24 MB |
| `res/nY.jpg` | 0.24 MB |
| `res/_Y.jpg` | 0.23 MB |
| `res/ET.jpg` | 0.22 MB |

</details>

