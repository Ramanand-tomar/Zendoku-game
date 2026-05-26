# ZenDoku Asset Checklist (CC0 / free-for-commercial)

Drop files in the paths below, then uncomment the matching `require()` line in
[`src/services/audio/SoundManager.ts`](../src/services/audio/SoundManager.ts).
Verify every license at download time — sites occasionally relicense items.

Budget: keep `assets/` under **6 MB** total. SFX 64 kbps mono MP3; ambience 96 kbps.

---

## 1. Sound effects — `assets/sounds/` ← **wired & waiting for files**

SoundManager is fully implemented with `expo-audio`. Drop the 5 files at the
exact paths below and sound becomes audible on next reload — no code changes.
Files missing? App stays silent, no errors.

Source: **freesound.org**. Set filter to **License → Creative Commons 0**.
Pick the shortest, cleanest version of each.

| Required path | Search term | Notes |
|---------------|-------------|-------|
| `assets/sounds/tap.mp3` | `ui tap click subtle` | <100 ms, soft. Cell tap. |
| `assets/sounds/place.mp3` | `pen click pencil` | ~150 ms. Number placement. |
| `assets/sounds/error.mp3` | `error buzz soft` | ~200 ms. Gentle wrong tone. |
| `assets/sounds/win.mp3` | `success chime cheerful` | 1–2 s, uplifting. |
| `assets/sounds/hint.mp3` | `sparkle magic short` | ~400 ms sparkle. |

Convert to mono 64 kbps with ffmpeg if needed:
```
ffmpeg -i input.wav -ac 1 -b:a 64k tap.mp3
```

## 2. Ambience loops — `assets/sounds/`

Same source (freesound.org, CC0). Should loop seamlessly.
Trim to 30–60 s and 96 kbps mono.

| File | Search term |
|------|-------------|
| `ambience-rain.mp3` | `rain loop seamless` |
| `ambience-cafe.mp3` | `cafe murmur loop` |
| `ambience-forest.mp3` | `forest birds loop` |
| `ambience-lofi.mp3` | `lofi loop seamless creative commons 0` |

(These are exposed in `settingsStore.ambience` already.)

## 3. Lottie animations — `assets/lottie/`

Source: **lottiefiles.com**. Filter to **Free for commercial use**.
Download as **.json** (lottie format), not .lottie.

| File | Search term | Use site |
|------|-------------|----------|
| `confetti.json` | `confetti celebration` | VictoryScreen |
| `streak-flame.json` | `fire flame loop` | DailyChallengeScreen |
| `streak-flame-mega.json` | `fire blue flame` | Streak ≥ 14 escalation |
| `hint-sparkle.json` | `sparkle stars` | Hint reveal |
| `loading-grid.json` | `grid loading` or `dots loading` | SplashScreen |

Keep each under ~150 KB; if larger, re-export at fewer keyframes in LottieLab.

## 4. Fonts — `assets/fonts/`

Source: **fonts.google.com** (OFL). Download the `.ttf` files only.

| File | From | Use |
|------|------|-----|
| `Inter-Regular.ttf`, `Inter-SemiBold.ttf`, `Inter-Bold.ttf` | Inter family | All UI text |
| `Fraunces-Black.ttf` | Fraunces family | Display headers ("ZenDoku", "Solved!") |

Load via `expo-font` in `App.tsx` boot sequence.

## 5. App icon + splash

Design once in Figma (free) at 1024×1024 PNG with transparent background.
Then generate platform sizes with:
```
npx @expo/configure-splash-screen --image ./assets/logo-1024.png
```
or set in `app.json` under `expo.icon` and `expo.splash.image`.

Color palette to match: see `src/theme/palettes.ts` — start with `calmBlue.accent` (`#2F80ED`).

## 6. Achievement badge SVGs (optional)

Use the **lucide-react-native** icons already in the dependency tree
(or your own Figma exports as `.svg` → render via `react-native-svg`).
No file download needed unless you want custom badge art.

---

## After adding files

1. In [`src/services/audio/SoundManager.ts`](../src/services/audio/SoundManager.ts),
   uncomment the `require()` calls in `SFX_FILES`.
2. For Lottie: install if needed (`lottie-react-native` is already installed)
   and add `<LottieView source={require('./assets/lottie/confetti.json')} autoPlay />`
   to VictoryScreen.
3. For fonts: add `useFonts({...})` from `expo-font` in `App.tsx` and pass
   the family name to ThemedText via the theme system.

## License log

Track every source in `assets/CREDITS.md` (file path + source URL + license + author + downloaded date).
This protects you for Play Store and any future audit.
