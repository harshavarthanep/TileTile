# Tile Tile — calm puzzles, endless levels

Four games in one app: **Slide** (picture sliding puzzle), **Connect** (join same-colour dots and fill every dot),
**Roll** (slide blocks to build a path for the ball) and **Loop** (turn tiles to close every loop).

- Endless levels: each level is generated from its number, is always solvable, and never repeats.
- Works offline, installs on iPhone, iPad, Android, Windows, Mac and Linux (PWA).
- No ads, no tracking, no accounts, no internet needed after the first visit.
- Saves only the current level and the last 5 results per game (about 2 KB in total).
- Break reminders at 90, 120 and 150 minutes (10, 20, 30 second wait), puzzles pause at 3 hours.
  Closing the app, or 30 minutes away, starts a fresh session.

## Put it on GitHub Pages
1. Create a repo (for example `TileTile`) and upload every file and the `icons` folder, keeping the same layout.
2. Settings → Pages → Deploy from branch → `main` / root → Save.
3. Open `https://<your-username>.github.io/TileTile/`.

## Changing something later
Edit the file, then open `sw.js` and change `VERSION` (for example `tiletile-1.0.1`) so installed copies update.
App name, products link and feedback email are at the top of `app.js` (`APP`).
