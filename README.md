# Tile Tile 1.1 — four calm puzzles, endless levels

Slide · Connect · Roll · Loop. Offline, installable on every device, Apple-style, made for kids to grandparents.

## 1. Put it online (GitHub Pages)
1. Create a repo named **TileTile** (if you pick another name, change `appUrl` and `downloadUrl` in `config.js`).
2. Upload **everything** in this folder, keeping the folders (`icons`, `download`, `build`, `scripts`, `desktop`, `.github`).
   Folders starting with a dot: on github.com use **Add file → Upload files** and drag the whole `.github` folder.
3. Repo → **Settings → Pages → Deploy from branch → main / (root) → Save**.
4. After a minute:
   - Game: `https://harshavarthanep.github.io/TileTile/`
   - Download website (share this one): `https://harshavarthanep.github.io/TileTile/download/`
   - Privacy page (Play Store needs it): `https://harshavarthanep.github.io/TileTile/privacy.html`

## 2. Your settings — `config.js`
Links, hint timing (5 hints; refill timing), skip rule (1 skip per N levels), how many finished levels keep their board (30).
The download page has 3 settings at the bottom of `download/index.html` (`SITE`): repo, Google Play link, ads.

## 3. Your own messages and promotions (Relay Relay)
`relay-notice.js` is the same file Tune Tune uses. In the Relay Relay control app → **Settings → Your apps**, add the app
name **tiletile**. Messages and promotions you send there show as a pop-up when the game opens. Delete the
`relay-notice.js` line at the bottom of `index.html` to turn them off.

## 4. Apps for Android, Windows, Mac, Linux
See **BUILD.md** — GitHub builds them for free (Actions → Build apps), same as Tune Tune.

## 5. Updating later
Change files → upload → open `sw.js` and bump `VERSION` (e.g. `tiletile-1.1.1`) so installed copies update.

## What's new in 1.1
- Fixed: pressing Enter on the "Solved" card left the card open while the next level loaded.
- Fixed: a Roll piece that completed the path only lit up after the next move.
- Finished levels open finished (last 30 per game keep their board) with **Replay**; your record only changes when you do better.
- Records: moves, time, hints, and stars for Roll — shown in the level picker.
- **Skip**: earn 1 skip per 5 solved levels (per game). Tap twice to skip; skipped levels are marked and can be played later.
- **Hints & Peeks**: 5 each; refill on their own (first after 2 min, then every 3 min) — even while the app is closed. Changing the clock doesn't cheat it.
  Hints make one real move: 2 tiles in Slide, 1 piece in Roll, 1 line in Connect, 1 tile in Loop (connected lines glow).
- Name required at first start; greetings, encouragement and tips that use your name and progress.
- Confetti + Apple-style spring animations on every solved level.
- Share any level (friends open that exact puzzle as a challenge).
- **Score card**: 10 themes unlocked as you solve more; QR code to the download page; share or save as PNG to print.
- Export / Import progress; edited save files and edited browser data are detected.
- Download website, privacy page, Android/desktop build kit.
