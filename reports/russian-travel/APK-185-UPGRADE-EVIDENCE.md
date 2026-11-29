# APK185 — official CI evidence

https://github.com/milpardi40-netizen/App/actions/runs/46161689123

### Android upgrade checks

Android API 30 emulator: installed the official baseline, replaced it with the exact release APK and read back a marker in private app data. No uninstall or downgrade during replacement.

| APK | In-place upgrade | minSdk | APK ABIs | Signer certificate SHA-256 | Baseline source |
|---|---|---|---|---|---|
| `MiloLang.apk` | 184 → 185 | 24 | arm64-v8a, armeabi-v7a | `fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c` | published release milo-requested-84 |
| `MiloLang.apk` | 183 → 185 | 24 | arm64-v8a, armeabi-v7a | `fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c` | published release milo-requested-83 |
| `login.MiloLang.apk` | 184 → 185 | 24 | arm64-v8a, armeabi-v7a | `fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c` | published release milo-requested-84 |
| `MiloLang.3.apk` | 184 → 185 | 24 | arm64-v8a, armeabi-v7a | `fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c` | published release milo-requested-84 |
| `login.MiloLang.3.apk` | 184 → 185 | 24 | arm64-v8a, armeabi-v7a | `fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c` | published release milo-requested-84 |
| `english.apk` | 184 → 185 | 24 | arm64-v8a, armeabi-v7a | `fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c` | published release milo-requested-84 |
| `AdminApp.apk` | 184 → 185 | 24 | arm64-v8a, armeabi-v7a | `fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c` | published release milo-requested-84 |

In-app release records: not registered automatically. Use the matching direct APK, or publish its URL and actual build number from the Admin App.

