/* Tile Tile — your settings. Change these, upload this file, done.
   (This is the version WITHOUT ads. The ads version has an extra "ads" section and ads.js.) */
window.TT_CONFIG = {
  // Where the game lives (used in shared level links). Change it if your repo has another name or you get a domain.
  appUrl: 'https://harshavarthanep.github.io/TileTile/',
  // The download page (used in the QR code on score cards).
  downloadUrl: 'https://harshavarthanep.github.io/TileTile/download/',
  products: 'https://harshavarthanep.github.io/products/',
  // Store links. The Play Store / App Store apps use these (not the website) for the score-card QR code and shared links.
  storeUrl: 'https://play.google.com/store/apps/details?id=com.h24creationz.tiletile',
  appStoreUrl: '',   // paste your App Store link once the iPhone app is live
  feedbackEmail: 'h24creationz@gmail.com',

  // Hints show the next moves, then put everything back — you make the moves. Slide peeks show the picture.
  // Free hints and Slide peeks: up to 5 each. They start coming back only when all 5 are used:
  // the first after 4 minutes, then one every 6 minutes until you have 5 again.
  hints: { max: 5, firstMinutes: 4, nextMinutes: 6 },
  peeks: { max: 5, firstMinutes: 4, nextMinutes: 6 },
  // Solve (does one part for you: two Slide tiles, one Roll block, one Connect colour, one Loop shape):
  // 4 to start. When all 4 are used, the first comes back after 10 minutes, then one every 15 minutes.
  solves: { max: 4, firstMinutes: 10, nextMinutes: 15 },
  // One skip is earned for every 5 levels solved (counted separately for each game).
  skipEvery: 5,
  // A badge every 25 levels per game, when the levels have at least 92% of all stars (e.g. 69 of 75).
  badgeEvery: 25,
  badgeStars: 0.92,
  // How many finished levels per game keep their final board and best record.
  keepRecords: 30,

  ads: { enabled: false }
};
