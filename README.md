# Tile Tile 1.2 — four calm puzzles, endless levels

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
Links (website, download page, **Play Store / App Store links**), hint timing (5 hints; they refill only after all 5 are used),
skip rule (1 skip per N levels), badges (every 25 levels, 92% of the stars), how many finished levels keep their board (30).
The download page has 4 settings at the bottom of `download/index.html` (`SITE`): repo (for the download buttons only), Google Play link, App Store link, ads.

**Store apps never show GitHub.** In the Play Store / App Store app, the score-card QR code and shared links point to
`storeUrl` / `appStoreUrl`. Only "Explore other products", the privacy page and the website open in the browser.

## 3. Your own messages and promotions (Relay Relay)
`relay-notice.js` is the same file Tune Tune uses. In the Relay Relay control app → **Settings → Your apps**, add the app
name **tiletile**. Messages and promotions you send there show as a pop-up when the game opens. Delete the
`relay-notice.js` line at the bottom of `index.html` to turn them off.

## 4. Apps for Android, Windows, Mac, Linux
See **BUILD.md** — GitHub builds them for free (Actions → Build apps), same as Tune Tune.

## 5. Updating later
Change files → upload → open `sw.js` and bump `VERSION` (e.g. `tiletile-1.2.1`) so installed copies update.

## 6. Publishing on Google Play and the App Store
See **STORE-LISTING.md** (all texts to copy and paste, data-safety and age-rating answers) and the store images in **TileTile-Store-Assets.zip**
(icon, feature graphic, phone / tablet / iPhone / iPad screenshots in the exact sizes).

## What's new in 1.2
- **Hints & Peeks** refill only once all 5 are used: the first after 4 min, then every 6 min (ads version: 5 / 10 min).
- **Roll hint** moves one block into place, then shows the whole road the ball needs (dashed line).
- **Loop**: a hint turns two tiles; closed loops glow in a colour that changes every 5 levels; when everything is closed,
  a short rainbow wave plays, then the Solved card.
- **Stars on every level** (★★★ no hints, ★★ one hint, ★ more; Roll = stars collected). Stars are kept for every level
  (not only the last 30), so you can replay any level with fewer stars. Ads version: one video lifts a level to ★★★.
- **Skip** now solves the level on screen, then shows the Solved card. Nothing else works while it solves, and the
  skip is saved at once — closing the app mid-solve still counts the level.
- **Badges** every 25 levels per game (needs 92% of the stars, e.g. 69 of 75). From level 50, the other games must keep up
  (at most 25 levels behind) — Home tells you which to play. Each badge has a unique name (based on your speed), a tier
  (Silver / Gold / Diamond), and the level and date it was earned. The score card shows your badge count and top 5.
  Ads version: a video counts 1 level toward a game you're behind in (a long one counts 2; with no video, 2 short ads = 1).
- **Shared levels you haven't reached** are locked: "Finish N more levels to unlock it" (Got it / Challenge accepted),
  and your current level of that game opens instead.
- **Nature sounds**: rain, thunderstorm, wind, ocean waves, river, birds, night crickets, campfire — mix them, change the
  volume, mute — from Home, any game, or Settings. Made on the device (no downloads, works offline).
- **Safe Play** (for children): lock button on Home or Settings. Only the puzzles work — no hints, skips, sharing, score
  card, ads or settings; back needs 4 taps; a break every 10 min (10/15/20/30) to hand the phone to a grown-up; normal
  play-time limits don't count. Turning it off (and "keep playing" after a break) asks a grown-up multiplication question.
  Glass animation closes from two corners when it turns on and opens on the next game after it's turned off (can be turned off).
- **Frequent breaks** setting: reminders also at 30 and 60 min (normally 90, 120, 150).
- **Opening animation** like Tune Tune (can be turned off in Settings).
- **Website**: "Try it" section with real, easy levels of all four games; after a solve, a card offers the download for
  the visitor's device or Add to Home Screen. The "All downloads" (GitHub releases) link is gone.
- Works on narrow phones (Galaxy Fold, 280 px) through desktops.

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
