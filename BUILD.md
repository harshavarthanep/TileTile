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
Repo → **Actions → Build apps → Run workflow** (15–25 min). Each run gets a higher Android version code automatically
(Google Play refuses an upload with the same code twice). Files appear under **Releases**:
`TileTile-Android.apk`, `TileTile-Android.aab` (Google Play), Windows, Mac and Linux files.
The download website links to `releases/latest`, so it always offers the newest build.

## 4. Google Play
- Android apps use Capacitor 9, which targets Android 16 (API 36+) as Google Play now requires.
- Everything for the listing — texts, data safety, content rating, target audience, release steps — is in
  **STORE-LISTING.md**, and the images are in **TileTile-Store-Assets.zip**.
- Inside the Play app, the score-card QR code and shared links open your Play Store page (`storeUrl` in `config.js`).
- Progress backup (checked against Google Play rules): the build turns on Android's own backup (Google) with small
  rules files, and adds only the normal storage permission for Android 9–10 (`maxSdkVersion 29`). It does NOT use
  "All files access" (MANAGE_EXTERNAL_STORAGE), which Google Play does not allow for games — so the same APK/AAB is
  safe for Play. In Play Console → Data safety nothing changes: the progress stays on the phone and in the user's own
  Android backup.

## 5. iPhone / iPad (App Store) — needs a Mac with Xcode and a paid Apple developer account
1. On the Mac: install Node.js and Xcode, download this repo, open Terminal in it.
2. `npm install` → `npm run ios:prepare` → `npm run ios:open` (Xcode opens).
3. Xcode → **App** target → *Signing & Capabilities* → pick your Team. *General* → Display Name `Tile Tile`,
   Version `1.2.0`, Build `1` (raise it for every upload).
4. *Assets → AppIcon* → drop in `app-store-icon-1024.png` from TileTile-Store-Assets.zip.
5. **Product → Archive → Distribute App → App Store Connect → Upload.**
6. In App Store Connect, fill the listing from **STORE-LISTING.md** and add the screenshots from TileTile-Store-Assets.zip.
7. After approval, put the link in `config.js → appStoreUrl` (and `download/index.html → SITE.appStore`).
Use the **no-ads** version for the App Store (simplest privacy label, no tracking prompt).

## Good to know
- **Android:** first APK install asks to allow "Install unknown apps" once.
- **Mac:** not signed with a paid Apple certificate: open → Done → System Settings → Privacy & Security → **Open Anyway**.
- **Windows:** SmartScreen may say "unrecognised app" → More info → Run anyway.
- **iPhone/iPad:** Safari → Share → Add to Home Screen (works offline), or the App Store app (section 5).
- Every app uses the same `index.html`/`app.js` as the website — update the website, run the build again.
