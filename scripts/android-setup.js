// Prepares the generated Android project: app icons, splash screens, vibration, and AdMob (ads version only).
// Run after `npx cap add android` (the GitHub workflow does this for you).
const fs = require('fs'), path = require('path'), vm = require('vm');
const RES = 'android/app/src/main/res';
const MANIFEST = 'android/app/src/main/AndroidManifest.xml';
if (!fs.existsSync(MANIFEST)) { console.error('Run `npx cap add android` first.'); process.exit(1); }

let m = fs.readFileSync(MANIFEST, 'utf8');
for (const p of ['android.permission.VIBRATE']) // tap feedback (never asks — Android allows it at install)
  if (!m.includes(`"${p}"`)) m = m.replace('</manifest>', `    <uses-permission android:name="${p}" />\n</manifest>`);

// Safe copy of the progress (Documents/TileTile). Android 11+ needs no permission for the app's own file; only Android 9–10
// ask once ("allow access to files"). This is the normal, Google Play–approved storage permission, limited to those old
// versions. The restricted "All files access" (MANAGE_EXTERNAL_STORAGE) is NOT used — Google Play does not allow it for games.
if (!m.includes('android.permission.WRITE_EXTERNAL_STORAGE'))
  m = m.replace('</manifest>', '    <uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE" android:maxSdkVersion="29" />\n</manifest>');
if (!m.includes('requestLegacyExternalStorage')) m = m.replace('<application', '<application android:requestLegacyExternalStorage="true"');

// Android's own backup (Google): progress comes back by itself when the app is installed again on the same Google account.
// No permission and nothing to set up. Caches are left out so the backup stays small.
m = m.replace(/android:allowBackup="[^"]*"/, 'android:allowBackup="true"');
if (!m.includes('android:allowBackup')) m = m.replace('<application', '<application android:allowBackup="true"');
if (!m.includes('android:fullBackupContent')) m = m.replace('<application', '<application android:fullBackupContent="@xml/tt_backup_rules"');
if (!m.includes('android:dataExtractionRules')) m = m.replace('<application', '<application android:dataExtractionRules="@xml/tt_data_rules"');
{
  const X = path.join(RES, 'xml'); fs.mkdirSync(X, { recursive: true });
  const skip = ['app_webview/Default/Service Worker/', 'app_webview/Default/GPUCache/', 'app_webview/Default/Code Cache/', 'app_webview/Default/blob_storage/']
    .map(p => `        <exclude domain="root" path="${p}" />`).join('\n');
  fs.writeFileSync(path.join(X, 'tt_backup_rules.xml'), `<?xml version="1.0" encoding="utf-8"?>\n<full-backup-content>\n${skip.replace(/^ {4}/gm, '')}\n</full-backup-content>\n`);
  fs.writeFileSync(path.join(X, 'tt_data_rules.xml'), `<?xml version="1.0" encoding="utf-8"?>\n<data-extraction-rules>\n    <cloud-backup>\n${skip}\n    </cloud-backup>\n    <device-transfer>\n${skip}\n    </device-transfer>\n</data-extraction-rules>\n`);
}

// Ads version: AdMob needs its app ID in the manifest, or the app closes at start.
let cfg = {};
try { const box = { window: {} }; vm.runInNewContext(fs.readFileSync('config.js', 'utf8'), box); cfg = box.window.TT_CONFIG || {}; } catch (e) { }
const hasAdmob = fs.existsSync('node_modules/@capacitor-community/admob');
if (hasAdmob) {
  const TEST_APP = 'ca-app-pub-3940256099942544~3347511713';
  let id = (cfg.ads && cfg.ads.admob && cfg.ads.admob.appId) || '';
  if (!/^ca-app-pub-\d+~\d+$/.test(id)) { console.warn('::warning::No AdMob app ID in config.js (ads.admob.appId) — using Google\'s TEST app ID. Real ads need your own ID.'); id = TEST_APP; }
  if (!m.includes('com.google.android.gms.ads.APPLICATION_ID'))
    m = m.replace('</application>', `    <meta-data android:name="com.google.android.gms.ads.APPLICATION_ID" android:value="${id}" />\n    </application>`);
  console.log('AdMob app ID added: ' + id);
}
fs.writeFileSync(MANIFEST, m);

function copyDir(src, dst) {
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, e.name), d = path.join(dst, e.name);
    if (e.isDirectory()) { fs.mkdirSync(d, { recursive: true }); copyDir(s, d); } else fs.copyFileSync(s, d);
  }
}
copyDir('build/android-res', RES);
const bg = path.join(RES, 'values/ic_launcher_background.xml');
fs.writeFileSync(bg, '<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#FFFFFF</color>\n</resources>\n');
// release builds: Android's lint check must never stop the build
const GRADLE = 'android/app/build.gradle';
if (fs.existsSync(GRADLE)) {
  let g = fs.readFileSync(GRADLE, 'utf8');
  if (!g.includes('checkReleaseBuilds')) { g = g.replace(/android\s*\{/, 'android {\n    lint {\n        checkReleaseBuilds false\n        abortOnError false\n    }'); fs.writeFileSync(GRADLE, g); }
}
// Google Play needs a bigger version code for every upload: the workflow passes its run number.
if (fs.existsSync(GRADLE)) {
  const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
  const code = Math.max(1, parseInt(process.env.VERSION_CODE || '1', 10) || 1);
  let g = fs.readFileSync(GRADLE, 'utf8');
  g = g.replace(/versionCode\s+\d+/, 'versionCode ' + code).replace(/versionName\s+"[^"]*"/, 'versionName "' + pkg.version + '"');
  fs.writeFileSync(GRADLE, g);
  console.log('Version ' + pkg.version + ' (code ' + code + ')');
}
// Google Play: target Android 16 (API 36) or newer — Capacitor 9 already does; never go lower.
const VARS = 'android/variables.gradle';
if (fs.existsSync(VARS)) {
  let v = fs.readFileSync(VARS, 'utf8');
  v = v.replace(/targetSdkVersion\s*=\s*(\d+)/, (a, n) => +n < 36 ? 'targetSdkVersion = 36' : a);
  v = v.replace(/compileSdkVersion\s*=\s*(\d+)/, (a, n) => +n < 36 ? 'compileSdkVersion = 36' : a);
  fs.writeFileSync(VARS, v);
}
console.log('Android project prepared: icons, splash screens, vibration, backup' + (hasAdmob ? ', AdMob' : '') + '.');
