# Tile Tile 1.2 — four calm puzzles, endless levels

Slide · Connect · Roll · Loop. Offline, installable on every device, Apple-style, made for every age.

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
Links (website, download page, **Play Store / App Store links**), hint and Solve timing (5 hints, 4 Solve; they refill only after all are used),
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

## Features (version 1.2)
- **Four games, endless levels**: Slide, Connect, Roll, Loop. Every level is built from its number: always solvable, never repeated.
- **Hints show, you play** (5): the hint plays the next moves slowly, then puts everything back so you make them yourself.
  Slide: two tiles slide and slide back. Roll: the ball's road appears as a dotted line while two blocks move and move back.
  Connect: one colour's route appears as a dotted line (nothing is drawn for you). Loop: two tiles turn and turn back.
  Nothing else can be tapped while a hint plays, and a hint never changes your moves, your undo list or your saved board.
- **Solve does one part for you** (4): Slide — the next two tiles go in place. Roll — one block goes in place and the road shows.
  Connect — one colour is joined. Loop — one shape is finished (a small loop, or a few linked tiles of a big one). It can be undone.
- **Refills**: hints and Slide peeks come back only when all 5 are used — the first after 4 min, then every 6 min
  (ads version: 5 / 10 min). Solve comes back when all 4 are used — the first after 10 min, then every 15 min. They refill
  even while the app is closed; changing the clock doesn't cheat it. Ads version: a short video gives one straight away.
- **Stars on every level** (★★★ unless you use Solve — hints and peeks are free; ★★ with one Solve, ★ more; Roll = stars collected), kept for every level so you can
  replay any level with fewer stars. Finished levels open finished with **Replay**; your record only changes when you do better.
- **Skip** (1 per 5 solved levels per game; tap twice): the level solves itself on screen, then the Solved card shows.
- **Badges** every 25 levels per game (needs 92% of the stars). From level 50 the other games must keep up (at most 25 levels
  behind) — Home tells you which to play. Unique names, Silver / Gold / Diamond tiers, level and date earned.
  Badges never run out — one every 25 levels as far as the levels go (tested to 4,800+ badges; stays quick).
  Ads version: a video counts 1 level toward a game you're behind in (a long one counts 2; with no video, 2 short ads = 1).
- **Score card** with 10 themes, badge count and top 5 badges, QR code (store apps: the store page). Share or save as PNG.
- **Shared levels** open for friends who've reached them; otherwise a lock card ("Finish N more levels") opens their current level.
- **Nature sounds**: 24 real recordings in 5 groups (rain, water, wind & woods, creatures, calm) plus 9 one-tap mixes.
  Kept soft and loudness-matched (with a limiter) so they're easy on ears and small speakers. Each downloads the first
  time it's played and then works offline ("Save all sounds for offline" does all at once). Sources: CC0 and Pixabay
  Content License recordings via the open-source Moodist project (no credit required; credited anyway in the app).
- **Slide pictures** are vector art (`pics.js`, Twemoji by X Corp and contributors, CC-BY 4.0 — credited in Settings →
  Nature sounds and here), so they are sharp on every phone; iPhone emoji are small bitmaps that blur when stretched.
- **Safe Play** (a locked, puzzles-only mode for anyone — handy when you lend your phone): back needs 4 taps, a break every 30 min (or 10/15/20), and a quick
  question to turn it off. A glass animation closes over the screen when it turns on (can be turned off).
- **Breaks**: reminders at 90, 120 and 150 min (frequent breaks: also 30 and 60).
- **Daily play limit** (Settings: 1–5 hours, default 3): counted over the whole day. When it's reached the puzzles pause once.
  Closing and opening the app lets you play again, with an orange warning on Home and a warning sign next to the level;
  tap either for today's time per game and a few tips to rest. Everything starts fresh at midnight.
- **Your stats** (tap "… puzzles solved" on Home, or Settings → Puzzles solved): time played and levels solved per day,
  for 7 / 30 / 90 days, a year or everything, filtered by game. Chart (tap a bar) or calendar view (each day is coloured
  by the game you played most; tap a day). Up to 800 days are kept on the device.
- **Roll stones**: the only fixed tiles besides the start and the goal, drawn as real boulders. Every road piece moves.
  Every level is still solvable — the builder opens a stone if a block could otherwise get trapped.
- **Worlds**: a new world every 50 levels (Meadow, Lagoon, Dunes, Aurora, Ember … 24 worlds, then they come back in new
  colours) with its own board colours and a tag under the level. World 1 keeps the classic look.
- **Twists** that keep the games fresh as you climb (each is introduced once with a short note, then mixes in):
  Slide — art pieces (abstract pictures, from 151), mirror world (301), 7×7 (401), 8×8 (1501).
  Roll — quarry (lots of stones, 101), long road (161), 7×7 (301).
  Loop — mirror loops (61), dense (121), spin / upside-down symmetry (181), long loops (241), huge 8×12 boards (501).
  Connect — walls (201), long lines (261), crowded (331), 10×10 (701).
  Past the biggest boards the levels keep getting deeper: more stones in Roll, fewer colours and more walls in Connect,
  more art pieces in Slide. Checked: thousands of levels in every game, up to level 999,999,999, are all different and solvable.
- **Slide pictures never repeat**: levels 1–66 are the classic pictures; after that every round of 66 levels adds a
  layout (six: side by side, a trio, a pattern, a partner in the corner…), a time of day (day, sunset, night, dawn) and a
  second picture. The first 102,960 levels all have a different picture (checked), and past that the colours, scenery
  and tile order still differ for every level.
- **Tips when stuck** read the board, not just the clock: what's already done (finished rows in Slide, how far the road
  reaches in Roll, lines pointing off the board in Loop, which colour to try next in Connect) and what keeps going wrong
  (sliding or turning the same pieces back and forth, breaking a finished row). A tip only comes after ~1 minute without
  progress, at most 3 per level, never the same one twice, never right after a hint.
- **Sheets** (Settings, Nature sounds, Stats, Badges, card…) close with a swipe down, like on iPhone.
- **Pop-ups with a text field** (name, Safe Play question) move above the phone keyboard.
- **Share** a level from a finished level (Replay · Share · Next level) or from the Solved card; the top bar while
  playing has just Nature sounds and Restart, the same size as on Home.
- **Tips when stuck** can be turned off (Settings).
- **Nature sounds**: tap a ready mix (Rainy night, Forest …) to play it, tap it again to stop. The playing mix is highlighted.
- **Stars**: a finished level with fewer than ★★★ says why (Solve used, or stars the ball missed in Roll).
- **Less animation** (Settings): no opening or glass animation, fewer effects, the Solved card comes sooner.
  Turns on by itself when the device asks for reduced motion.
- **Opening animation**: two coloured glass panes (like the Safe Play lock) over the logo slide away to the corners.
  Nothing behind it (or behind the glass lock and any pop-up) can be tapped.
- **Safe copy of your progress** (after 100 puzzles the app asks once — again at 300 and 1,000 if you say "Not now"):
  - Windows & Linux apps: a file in Documents › Tile Tile. Mac app: ~/Library/Application Support/Tile Tile Backup.
    It stays when the app is removed; a new install finds it and loads your progress by itself ("Welcome back").
  - Android app: Android's own backup (Google) keeps the progress and brings it back by itself when the app is installed
    again on the same Google account (on by default on most phones). The app also keeps a file in Documents › TileTile;
    after a reinstall, tap "Played before? Restore your progress" on the welcome card and pick that file.
    Google Play check: only normal, allowed permissions are used (storage write on Android 9–10 only). "All files access"
    is NOT used — Google Play rejects it for games, and even outside Play it would need asking again after a reinstall.
  - iPhone / iPad and the website: the app can't keep files outside itself, so it offers "Save backup file"
    (Files / iCloud Drive / Downloads). Restore it from the welcome card or Settings → Import progress.
  - Settings → Safe copy on this device: on/off, where it is and when it was last saved. It's updated after every
    solved level. "Reset all progress" resets the copy too.
- **Safe Play** hides Hint, Solve, Skip, peek, share and badges completely (not just greyed out).
- **Install app** (website version): Settings → Install app, and a friendly invite after a few solved levels (at most 4 times,
  15 levels apart; never in the installed app, the store apps, Safe Play or when added to the Home Screen). Both open the
  download page at its install section, which leads with the visitor's own device.
- **Website**: the top button is the visitor's device (Download for Windows / Mac / Linux / Android, Add to iPhone / iPad,
  Install on Chromebook); its card comes first and glows in the Get section. "Try it" has easy real levels of all four games.
- **Slide pictures** sit in a scene that fits them: sea creatures with bubbles and seaweed, land animals on grass under
  clouds, insects and flowers in a garden, night birds under the moon, food on a table, rockets in space.
- **Icons** are SVG (Lucide, ISC License) — no emoji in the interface. Bigger app icon on every device.
- **Rotation fix**: turning an iPhone between portrait and landscape no longer leaves taps landing on the wrong button.
- Export / Import progress (edited files are refused), name and encouragement, confetti and spring animations, opening
  animation, light and dark, works offline, fits phones from 280 px (Galaxy Fold) to desktops.
