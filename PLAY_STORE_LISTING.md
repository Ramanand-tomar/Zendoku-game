# ZenDoku — Play Store Listing Copy

Paste these into the Play Console **Main store listing** form.

---

## App name (max 30 chars)
```
ZenDoku — Offline Sudoku
```

Alternatives if too long after Play Console trim:
- `ZenDoku · Calm Sudoku`
- `ZenDoku: Sudoku Puzzles`

## Short description (max 80 chars)
```
A calm, offline Sudoku game. No login, no internet. Just you and the puzzle.
```

## Full description (max 4000 chars)
```
ZenDoku is a beautifully simple Sudoku game built for calm, focused play.
No accounts. No internet required. No clutter. Just you, the puzzle,
and a quiet space to think.

🧘 OFFLINE-FIRST
Play anywhere — on the bus, on a plane, in your bed. ZenDoku never asks for
internet to load a puzzle, save your progress, or run a daily challenge.
Everything lives on your phone.

🎯 FOUR DIFFICULTY LEVELS
- Easy — a gentle warm-up
- Medium — a balanced challenge
- Hard — test your patience
- Expert — only for the brave

Every puzzle is generated fresh on your device with a guaranteed unique
solution. No two games feel the same.

🔥 DAILY CHALLENGE
A new puzzle every day, identical for everyone who plays it. Build your
streak — the flame grows as you go: 1 day, 3 days, 7 days, 14 days, 30 days.
A 28-day calendar heatmap shows your consistency at a glance.

🏆 20 ACHIEVEMENTS
From "First Steps" to "Grandmaster" (flawless Expert run), every milestone
unlocks with a satisfying animation.

🎁 SMART HINTS
Stuck? Spend coins on a hint to reveal one cell. Coins are earned by
completing puzzles — fast solves and flawless runs earn the most.

📊 STATS THAT MATTER
Track your best times per difficulty, win rate, hints used, mistakes
made — all stored locally on your phone, never sent anywhere.

🎨 BEAUTIFUL THEMES
Four palettes built for long sessions:
- Warm Beige (default) — paper-and-ink calm
- Calm Blue — focused minimal
- Light — crisp daylight
- Dark — gentle on the eyes at night

✨ DELIGHTFUL DETAILS
- Confetti when you solve a puzzle
- A streak flame that flickers and grows
- Mistake-shake feedback that nudges without nagging
- Tap a cell and see its row, column, and box highlight
- Pause anytime — your timer waits for you

🔒 PRIVACY-FIRST
ZenDoku does not collect your name, email, contacts, photos, location, or
any other personal data. All puzzle progress and statistics are stored only
on your device. Uninstall the app and it's all gone.

This app shows ads (banner, occasional interstitial, optional rewarded video
for bonus coins or to clear mistakes). Ads are served by Google AdMob and
can be removed with a one-time purchase (coming soon).

Built with care for puzzle players who want a calm experience — not a
bazaar of pop-ups, login walls, and forced internet checks.

Open the app. Play a puzzle. Breathe.
```

---

## Screenshots checklist (recommended 4–8 phone screenshots)

Required: at least 2. Use **1080×1920** or higher portrait PNG/JPG.

Shoot these on your real phone running the production build (or
preview-abi-split build):

1. **Home screen** showing the streak pill, coin pill, 4 difficulty cards, and Continue card
2. **Game screen** mid-puzzle, with a cell selected, row/col/box highlighted
3. **Victory screen** with confetti falling and stats card visible
4. **Daily Challenge screen** with the animated flame and calendar heatmap
5. **Stats screen** with best times and achievement progress
6. **Achievements screen** with a few unlocked badges
7. **Settings** showing theme picker with the 4 palette swatches
8. **(Optional)** Game screen in **Dark** theme for variety

### How to capture nicely

- Open the app, hide notifications (Do Not Disturb), screenshot with volume-down + power button
- Crop the status bar out if it shows mismatched icons
- Optional: paste each screenshot into a Figma frame with a soft background and a one-line caption for higher conversion (e.g. "Daily streak, animated.")

---

## Feature graphic (required — 1024×500 PNG)

This appears at the top of your store listing on the web and in promotional
slots. Design notes:

- Background: warm beige `#FAF5EC`
- Title: "ZenDoku" in a serif font, dark brown `#3D2E1F`
- Subtitle: "Calm Sudoku. No internet needed."
- Visual: a partial Sudoku grid on the right, with a flame icon over the number 7
- Avoid putting text in the bottom 20% — Play Store overlays a button there on mobile

If you don't have Figma skills, use **Canva** → search "Google Play feature graphic" → swap in your own text and the warm-beige palette.

---

## Categorization

- **Primary category**: Games → Puzzle
- **Tags** (Play Console asks for up to 5): `sudoku`, `puzzle`, `offline`, `brain training`, `calm`

---

## Content rating answers

Run the IARC questionnaire. For ZenDoku, every answer is **No**:

- Violence: No
- Sex / nudity: No
- Profanity: No
- Drugs / alcohol: No
- Gambling: No
- User-generated content: No
- Shares user location: No
- Allows users to interact: No
- Personal info collection: No
- Digital purchases: **Yes** (in-app purchases — Remove Ads, future)

Result: **PEGI 3 / ESRB Everyone / IARC 3+**

---

## Target audience

- **Age group**: 13–17 and 18+
- **Appeals to children?**: No (but suitable for all ages)
- **Ads target children?**: No

---

## Data safety form answers

(In Play Console: **App content → Data safety**)

### Does your app collect or share any user data?
**Yes** — required to disclose AdMob's collection.

### Data types collected/shared
Click "Add type" → Device or other IDs → **Advertising ID**:
- Collected: **Yes**
- Shared with third parties: **Yes** (Google AdMob)
- Optional: **No** (this is required for ad serving)
- Purpose: **Advertising or marketing**, **Analytics**

Click "Add type" → App activity → **App interactions** (only if you wire crash reporting in the future — skip for v1).

### Security practices
- Data is encrypted in transit: **Yes**
- You can request data deletion: **Yes** — you provide a way (in our case, uninstall the app deletes all data; users can also clear via Settings → Apps → Storage)

### Committed to Google Play Families Policy?
**No** (target is 13+).

---

## Release notes (per version)

### v1.0.0 — Initial release
```
Welcome to ZenDoku! A calm, offline Sudoku game with daily challenges,
20 achievements, four themes, and beautiful celebrations when you solve
a puzzle. No login, no internet, no clutter.
```

For future versions, keep them human and warm — not corporate. Example:
```
v1.0.1 — Fixed a rare crash when resuming a game after the phone was
locked overnight. Polished the Daily streak animation. Thanks to everyone
who reported issues — keep them coming.
```
