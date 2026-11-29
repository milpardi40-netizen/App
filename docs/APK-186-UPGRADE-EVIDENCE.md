# APK 186 — published runner upgrade evidence

Source: https://github.com/milpardi40-netizen/App/actions/runs/46173652288

### Android upgrade checks

Android API 30 emulator: installed the official baseline, replaced it with the exact release APK and read back a marker in private app data. No uninstall or downgrade during replacement.

| APK | In-place upgrade | minSdk | APK ABIs | Signer certificate SHA-256 | Baseline source |
|---|---|---|---|---|---|
| `MiloLang.apk` | 185 → 186 | 24 | arm64-v8a, armeabi-v7a | `fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c` | published release milo-requested-85 |
| `MiloLang.apk` | 184 → 186 | 24 | arm64-v8a, armeabi-v7a | `fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c` | published release milo-requested-84 |
| `login.MiloLang.apk` | 185 → 186 | 24 | arm64-v8a, armeabi-v7a | `fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c` | published release milo-requested-85 |
| `login.MiloLang.apk` | 184 → 186 | 24 | arm64-v8a, armeabi-v7a | `fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c` | published release milo-requested-84 |
| `MiloLang.3.apk` | 185 → 186 | 24 | arm64-v8a, armeabi-v7a | `fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c` | published release milo-requested-85 |
| `login.MiloLang.3.apk` | 185 → 186 | 24 | arm64-v8a, armeabi-v7a | `fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c` | published release milo-requested-85 |
| `english.apk` | 185 → 186 | 24 | arm64-v8a, armeabi-v7a | `fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c` | published release milo-requested-85 |
| `AdminApp.apk` | 185 → 186 | 24 | arm64-v8a, armeabi-v7a | `fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c` | published release milo-requested-85 |

In-app release records: not registered automatically. Use the matching direct APK, or publish its URL and actual build number from the Admin App.

These are published runner results. APKs were not redownloaded and rechecked in this workspace; a separate Actions log download was blocked by the outbound network boundary. No physical-device audio/recognition assertion.
