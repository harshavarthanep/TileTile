# Tile Tile: Google Play and App Store listing (copy and paste)

Every text below fits the store limits. Images are in **TileTile-Store-Assets.zip** (keep it out of the GitHub repo — it's only for uploading to the stores). Before you send the app for review, check each store's console: rules change, and the console always shows the current ones.

---

## 0. Before you start

| | Google Play | Apple App Store |
|---|---|---|
| Account | Play Console, one-time US$25 | Apple Developer Program, US$99 a year |
| File to upload | `TileTile-Android.aab` (GitHub → Releases) | Built in Xcode on a Mac (see BUILD.md → iPhone) |
| App ID | `com.h24creationz.tiletile` | `com.h24creationz.tiletile` (Bundle ID) |
| Privacy policy | `https://harshavarthanep.github.io/TileTile/privacy.html` | same |
| Website / support URL | `https://harshavarthanep.github.io/TileTile/download/` | same |
| Contact e-mail | `h24creationz@gmail.com` | same |

**Inside the store apps, every link points to the store, not GitHub.** That covers the score-card QR code and the share text. When the app runs from Google Play, both open your Play Store listing. When it runs from the App Store, they open `appStoreUrl` (set it in `config.js` once the app is live). Only three links still go to the website: Explore other products, the Privacy page and the website itself.

**New personal Google Play account?** A new personal developer account (made after 13 Nov 2023) must run a closed test before it can publish. The test needs at least 12 testers, opted in for 14 days in a row. Only after that can you apply for Production. Start the closed test on day one.

---

## 1. Google Play: store listing

**App name** (max 30)
```
Tile Tile: Calm Puzzles
```

**Short description** (max 80)
```
Slide, Connect, Roll & Loop – four calm puzzle games with endless levels.
```

**Full description** (max 4000)
```
Four calm puzzles. Endless levels. One beautiful app.

Tile Tile brings four classic puzzle games together in a clean, minimal design that works offline on any phone or tablet.

🧩 SLIDE – Rebuild the picture. Slide the tiles until the animal, plant or treat is whole again. From 3×3 to 6×6 — or use your own photo.
🔗 CONNECT – Join matching dots and fill every square. Lines can't cross.
⚽ ROLL – Slide the blocks to build a road from the ball to the goal, and collect every star on the way. Boulders never move – plan your road around them.
♾️ LOOP – Turn the tiles until every line meets another. Watch the loops glow when they close.

WHY YOU'LL LOVE IT
• Endless levels – every level is built from its number, always solvable, never repeated
• Slide pictures that never repeat – new scenes, times of day and picture pairs as you climb
• Hints that show you the next moves, then let you make them – and Solve when you're really stuck
• Tips only when you're stuck, about your own board – never the same tip twice
• Stars for every level – replay any level to earn ★★★
• New worlds every 50 levels and new twists as you climb – art pieces, mirror loops, walls, quarries and more
• Badges every 25 levels that never run out, with your own score card to share
• Your stats – play time and levels per day, with a chart and a calendar
• A daily play limit you choose (1–5 hours) and gentle reminders to rest
• 24 nature sounds – rain, thunder, ocean waves, river, waterfall, birds, crickets, campfire, singing bowl and more. Soft real recordings – mix your own calm.
• Works fully offline – on a plane, in the metro, anywhere
• Light & dark mode, smooth animations (or Less animation), gentle haptics
• No account, no sign-up

CALM BY DESIGN
• Safe Play – a locked, puzzles-only mode: no hints, sharing or settings, back needs 4 taps, and a short break comes every few minutes. Turning it off asks a quick question. Handy when you lend your phone.
• Friendly break reminders after long play, and an optional "frequent breaks" setting
• Easy to start, deep enough to keep you thinking – for every age

Made by H24 Creationz.
```
*(Ads version: add the line `• Free with optional videos – watch one for an extra hint, Solve, skip, ★★★ or badge help.` under "WHY YOU'LL LOVE IT".)*

**Category:** Game → Puzzle · **Tags (up to 5):** Puzzle, Brain games, Logic, Casual, Relaxing

**Graphics** (TileTile-Store-Assets.zip)
| Slot | File |
|---|---|
| App icon 512×512 | `google-play-icon-512.png` |
| Feature graphic 1024×500 | `google-play-feature-graphic-1024x500.jpg` |
| Phone screenshots (2–8) | `google-play-phone-1080x1920/` (all 8) |
| 7" and 10" tablet screenshots | `google-play-tablet-1600x2560/` (all 8) |

---

## 2. Google Play: App content (Policy → App content)

**Privacy policy:** `https://harshavarthanep.github.io/TileTile/privacy.html`

**Ads:** no-ads version → **No**. Ads version → **Yes, my app contains ads**.

**App access:** All functionality is available without special access.

**Content rating (IARC questionnaire):** Category **Game** (puzzle). Answer **No** to violence, fear, sexuality, language, drugs, gambling and user interaction / chat. Answer **No** to shares location and to digital purchases. The expected rating is **Everyone / PEGI 3 / 3+**.

**Target audience and content**
- **No-ads version:** you may tick every age group, *including under 13*. Google's Families policy then applies; this version qualifies because it has no ads and collects no personal data.
- **Ads version:** pick **13–15, 16–17, 18+**. If you also tick under-13 groups, set `ads.childDirected: true` in `config.js` and build again first. That makes every ad child-safe (AdMob is a Families-certified SDK).
- "Could the app unintentionally appeal to children?" → **Yes** (it's suitable for all ages). Safe Play is a locked mode for anyone, not a children's mode.

**Data safety**

*No-ads version*
- Does your app collect or share any of the required user data types? → **No**
  - Optional, only if you keep the Relay Relay messages (`relay-notice.js`): it sends anonymous view/tap counts for your own messages, with no ID. To be strict, declare **App activity → App interactions**: collected, not shared, processed ephemerally: No, optional: No, purpose **Analytics**. Or delete the `relay-notice.js` line in `index.html` and answer **No data collected**.
- Data is encrypted in transit → **Yes** · Users can request data deletion → everything stays on the device (Settings → Reset).
- The progress backup (a file in the phone's Documents folder and Android's own Google backup) is **not** "collection":
  the data never reaches you or any server of yours, so it needs no extra answer here.

*Ads version* (follow Google's AdMob guide, Play data disclosure)
- **Collected and shared:** Device or other IDs (advertising ID), App interactions, Diagnostics, approximate location (from IP)
- **Purpose:** Advertising or marketing, Analytics, Fraud prevention, security and compliance
- Encrypted in transit: **Yes** · Required (users can't turn it off): **Yes**

**Government app:** No · **Financial features:** None · **Health:** No · **News:** No

**Advertising ID** (Android 13+ form): no-ads → **No**. Ads → **Yes**, purpose *Advertising or marketing* and *Analytics*.

---

## 3. Google Play: release steps
1. **Test and release → Testing → Closed testing** → create track → upload `TileTile-Android.aab`.
2. Release name: `1.2.0`. Release notes:
```
• Badges every 25 levels, stars on every level
• Safe Play – a locked, puzzles-only mode
• Nature sounds you can mix
• Skip now shows the solution, then moves on
```
3. Add at least 12 testers (an e-mail list or a Google Group) and send them the opt-in link. Keep them opted in for 14 days.
4. **Production → Apply for production** → answer the questions → Create release → same `.aab`.
5. Once live, add the link to `config.js` → `storeUrl` (the default is already your Play link) and to `download/index.html` → `SITE.playStore`.
6. **Each new upload needs a higher version code.** The GitHub workflow uses the run number, so just run **Build apps** again.

---

## 4. Apple App Store: App information

**Name** (max 30)
```
Tile Tile: Calm Puzzles
```
**Subtitle** (max 30)
```
Slide · Connect · Roll · Loop
```
**Promotional text** (max 170, can change any time without review)
```
Four calm puzzles with endless levels. Earn badges, mix 24 nature sounds, and lock it to just the puzzles with Safe Play. Works offline.
```
**Description:** use the Google Play full description above (it fits).

**Keywords** (max 100, comma-separated, no spaces)
```
puzzle,sliding,flow,connect dots,pipes,loop,logic,brain,relax,offline,nature sounds,zen,calm,tiles
```
**Primary category:** Games → **Puzzle** · **Secondary:** Games → Board

**Age rating:** answer **None** to all content questions, **No** to unrestricted web access, user-generated content, messaging, gambling, and contests. The result is **4+**.
Don't pick "Made for Kids" (Kids Category): it requires a parental gate on every outside link and forbids third-party ads. Tile Tile is for every age.

**App Privacy (privacy "nutrition" label)**
- No-ads version: **Data Not Collected**. If you keep Relay Relay messages, declare instead: *Usage Data → Product Interaction*, **not linked** to the user, **not used for tracking**, purpose *Analytics*.
- For the App Store, **use the no-ads version.** iPhone ads would need an extra AdMob iOS setup, an App Tracking Transparency prompt and SKAdNetwork IDs.

**Export compliance:** "Does your app use encryption?" → **Only standard encryption (HTTPS) / exempt** → No documentation needed.

**Screenshots** (TileTile-Store-Assets.zip)
| Slot | Files |
|---|---|
| iPhone 6.9" (required) | `app-store-iphone-6.9in-1290x2796/` (all 8) |
| iPad 13" (required if it runs on iPad) | `app-store-ipad-13in-2048x2732/` (all 8) |
| App icon | Xcode asset catalog, from `app-store-icon-1024.png` (no transparency) |

**Support URL:** `https://harshavarthanep.github.io/TileTile/download/` · **Marketing URL:** same · **Copyright:** `2026 H24 Creationz`

**App Review notes**
```
Tile Tile is an offline puzzle game (four games: Slide, Connect, Roll, Loop). No login is needed – enter any name on first start.
Safe Play (lock icon on Home) is a locked, puzzles-only mode; to turn it off go to Settings → Safe Play and answer the multiplication question.
```

**What's New in This Version**
```
Badges every 25 levels, stars on every level, Safe Play, 24 soft nature sounds, hints that show the way, and Solve when you're stuck.
```

After approval, put the App Store link in `config.js → appStoreUrl` and `download/index.html → SITE.appStore`, then build again.
