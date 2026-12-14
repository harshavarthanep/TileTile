# Building the Tile Tile apps (free, on GitHub)

GitHub builds every app for you — nothing to install on your computer. Same steps as Tune Tune.

## 1. Files
Everything in this folder is already in place: `package.json`, `capacitor.config.json`, `.gitignore`,
`.github/workflows/build-apps.yml`, `scripts/`, `desktop/`, `build/`.

## 2. Android signing key (one-time, keep it private)
Needed for real releases and for Google Play. Make one (needs Java) or reuse the method from Tune Tune:
`keytool -genkeypair -keystore tiletile-release.jks -storetype PKCS12 -alias tiletile -keyalg RSA -keysize 4096 -validity 10000`
then `base64 -w0 tiletile-release.jks` (Mac: `base64 -i tiletile-release.jks`).

Repo → **Settings → Secrets and variables → Actions → New repository secret**:
| Name | Value |
|---|---|
| `ANDROID_KEYSTORE_BASE64` | the base64 text |
| `ANDROID_KEYSTORE_PASSWORD` | your keystore password |
| `ANDROID_KEY_ALIAS` | `tiletile` |
| `ANDROID_KEY_PASSWORD` | your key password (same as above if you only set one) |

Keep the `.jks` file and password safe. **If you lose them you can never update the app on Google Play.**
Without the secrets the workflow still runs, but only makes a test APK (no Play Store file).

## 3. Run the build
Repo → **Actions → Build apps → Run workflow** (15–25 min). Files appear under **Releases**:
`TileTile-Android.apk`, `TileTile-Android.aab` (Google Play), Windows, Mac and Linux files.
The download website links to `releases/latest`, so it always offers the newest build.

## 4. Google Play
- Android apps use Capacitor 9, which targets Android 16 (API 36+) as Google Play now requires.
- Play Console → Create app → upload `TileTile-Android.aab` to a testing track first.
  New personal developer accounts may have to run a closed test before going to Production — Play Console tells you.
- Store listing: screenshots are in `download/media/` (or take fresh ones), icon `icons/icon-512.png`.
- Privacy policy URL: `https://harshavarthanep.github.io/TileTile/privacy.html`
- **Data safety**: no-ads version → "No data collected". Ads version → declare what AdMob collects
  (device or other IDs, approximate location from IP, app interactions; used for advertising) — see ADS-SETUP.md.
- **Target audience**: if you include children under 13, Google's Families rules apply. For the ads version set
  `childDirected: true` in `config.js` before building.
- After it's live, paste the Play link into `download/index.html` → `SITE.playStore`.

## Good to know
- **Android:** first APK install asks to allow "Install unknown apps" once.
- **Mac:** not signed with a paid Apple certificate: open → Done → System Settings → Privacy & Security → **Open Anyway**.
- **Windows:** SmartScreen may say "unrecognised app" → More info → Run anyway.
- **iPhone/iPad:** Safari → Share → Add to Home Screen (works offline). An App Store app needs a paid Apple developer account and a Mac.
- Every app uses the same `index.html`/`app.js` as the website — update the website, run the build again.
