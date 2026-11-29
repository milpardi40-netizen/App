# APK188 official upgrade evidence

Source: https://github.com/milpardi40-netizen/App/releases/tag/milo-requested-88

### Android upgrade checks

Android API 30 emulator: installed the official baseline, replaced it with the exact release APK and read back a marker in private app data. No uninstall or downgrade during replacement.

| APK | In-place upgrade | minSdk | APK ABIs | Signer certificate SHA-256 | Baseline source |
|---|---|---|---|---|---|
| `MiloLang.apk` | 187 → 188 | 24 | arm64-v8a, armeabi-v7a | `fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c` | published release milo-requested-87 |
| `MiloLang.apk` | 186 → 188 | 24 | arm64-v8a, armeabi-v7a | `fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c` | published release milo-requested-86 |
| `login.MiloLang.apk` | 187 → 188 | 24 | arm64-v8a, armeabi-v7a | `fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c` | published release milo-requested-87 |
| `login.MiloLang.apk` | 186 → 188 | 24 | arm64-v8a, armeabi-v7a | `fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c` | published release milo-requested-86 |
| `MiloLang.3.apk` | 187 → 188 | 24 | arm64-v8a, armeabi-v7a | `fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c` | published release milo-requested-87 |
| `login.MiloLang.3.apk` | 187 → 188 | 24 | arm64-v8a, armeabi-v7a | `fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c` | published release milo-requested-87 |
| `english.apk` | 187 → 188 | 24 | arm64-v8a, armeabi-v7a | `fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c` | published release milo-requested-87 |
| `AdminApp.apk` | 187 → 188 | 24 | arm64-v8a, armeabi-v7a | `fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c` | published release milo-requested-87 |

In-app release records: not registered automatically. Use the matching direct APK, or publish its URL and actual build number from the Admin App.


The official runner verified these exact APKs. APK binaries were not downloaded again in the local workspace. Physical-device audio and recognition have not been verified.
