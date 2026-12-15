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
- **Stars on every level** (★★★ no help, ★★ one hint or Solve, ★ more; Roll = stars collected), kept for every level so you can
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
- **Safe Play** (a locked, puzzles-only mode for anyone — handy when you lend your phone): back needs 4 taps, a break every 10 min (10/15/20/30), and a quick
  question to turn it off. A glass animation closes over the screen when it turns on (can be turned off).
- **Breaks**: reminders at 90, 120 and 150 min (frequent breaks: also 30 and 60), puzzles pause at 3 hours.
  Play time starts again after a 30-minute break **or at midnight** (a new day lifts the pause, even if the app stays open).
- **Today** on Home: minutes / hours played today, a bar per game and the most-played game. Clears every new day.
- **Roll stones are fixed** (screws, like the start and end), so the road has to go around them. Every level is still
  solvable — the builder opens a stone if a loose block could otherwise get trapped.
- **Less animation** (Settings): no opening or glass animation, fewer effects, the Solved card comes sooner.
  Turns on by itself when the device asks for reduced motion.
- **Opening animation**: two coloured glass panes (like Safe Play) slide away from the logo — clear on light and dark.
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
