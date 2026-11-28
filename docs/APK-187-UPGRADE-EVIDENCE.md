# APK187 official upgrade evidence

Source: https://github.com/milpardi40-netizen/App/releases/tag/milo-requested-87

### Android upgrade checks

Android API 30 emulator: installed the official baseline, replaced it with the exact release APK and read back a marker in private app data. No uninstall or downgrade during replacement.

| APK | In-place upgrade | minSdk | APK ABIs | Signer certificate SHA-256 | Baseline source |
|---|---|---|---|---|---|
| `MiloLang.apk` | 186 → 187 | 24 | arm64-v8a, armeabi-v7a | `fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c` | published release milo-requested-86 |
| `MiloLang.apk` | 185 → 187 | 24 | arm64-v8a, armeabi-v7a | `fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c` | published release milo-requested-85 |
| `login.MiloLang.apk` | 186 → 187 | 24 | arm64-v8a, armeabi-v7a | `fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c` | published release milo-requested-86 |
| `login.MiloLang.apk` | 185 → 187 | 24 | arm64-v8a, armeabi-v7a | `fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c` | published release milo-requested-85 |
| `MiloLang.3.apk` | 186 → 187 | 24 | arm64-v8a, armeabi-v7a | `fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c` | published release milo-requested-86 |
| `login.MiloLang.3.apk` | 186 → 187 | 24 | arm64-v8a, armeabi-v7a | `fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c` | published release milo-requested-86 |
| `english.apk` | 186 → 187 | 24 | arm64-v8a, armeabi-v7a | `fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c` | published release milo-requested-86 |
| `AdminApp.apk` | 186 → 187 | 24 | arm64-v8a, armeabi-v7a | `fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c` | published release milo-requested-86 |

In-app release records: not registered automatically. Use the matching direct APK, or publish its URL and actual build number from the Admin App.


The official runner verified these exact APKs. APK binaries were not downloaded again in the local workspace. Physical-device audio and recognition have not been verified.
