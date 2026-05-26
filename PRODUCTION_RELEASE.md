# ZenDoku — Production Release Guide

This document walks you from "code-complete" to "live on Google Play Store".
It assumes you've already built a dev build via EAS and verified the app works
end-to-end on a real device.

---

## Pre-flight checklist (code-level — already done)

- ✅ ErrorBoundary wraps the root tree
- ✅ `console.log/info/debug` stripped in production builds (`babel.config.js`)
- ✅ AdMob UMP consent flow runs at app start
- ✅ Permissions audited — only `VIBRATE` declared; `RECORD_AUDIO`, `FOREGROUND_SERVICE*` blocked
- ✅ AdMob test IDs forced in `__DEV__`, real IDs only in production builds
- ✅ Frequency caps on interstitials (every 3rd win, ≥90 s floor)
- ✅ `removeAds` purchase flag gates banners + interstitials (IAP wiring later)
- ✅ Engine deterministic, 31 unit tests passing
- ✅ Auto-save on every move, resumes from cold start
- ✅ Offline-first — no network calls required for gameplay

---

## Things you still need to do (this guide)

1. [Create app icon + splash assets](#1-create-app-icon--splash-assets)
2. [Decide on the final app name (vs `ZenDoku`)](#2-final-app-name)
3. [Set up your Google Play Console developer account ($25 one-time)](#3-play-console-account)
4. [Host a privacy policy URL](#4-host-privacy-policy)
5. [Build the production AAB](#5-build-production-aab)
6. [Upload to Play Console internal testing track](#6-internal-testing)
7. [Complete the Play Console store listing](#7-store-listing)
8. [Submit for review and release](#8-submit-for-release)

---

## 1. Create app icon + splash assets

ZenDoku currently uses Expo's default icon. You need three things:

### Required files (drop in `assets/`)

| Path | Size | Notes |
|------|------|-------|
| `assets/icon.png` | 1024×1024 PNG, no transparency | Main app icon |
| `assets/android-icon-foreground.png` | 1024×1024 PNG, **transparent bg**, design within center 66% (safe zone) | Adaptive icon foreground |
| `assets/android-icon-background.png` | 1024×1024 solid color PNG (or a flat pattern) | Adaptive icon background |
| `assets/android-icon-monochrome.png` | 1024×1024 PNG, all white silhouette on transparent bg | For Android themed icons |
| `assets/splash-icon.png` | 1242×1242 PNG (centered logo) | Splash screen logo |

### How to make them (free)

1. Open **Figma** (free) or **Canva** (free)
2. Design a 1024×1024 logo. ZenDoku theme suggestion: clean serif "Z" with a Sudoku grid pattern; warm beige `#FAF5EC` background, dark brown `#3D2E1F` ink
3. Export the variants above
4. Drop them in `assets/`

### Quick fallback if you don't want to design now

Use https://icon.kitchen — paste your logo or pick an emoji, it generates all adaptive icon variants in one zip.

After dropping the files, run:
```
npx expo prebuild --clean
```
This regenerates the native projects with the new icons.

---

## 2. Final app name

`app.json` currently has:
```json
"name": "ZenDoku"
```

This is your **display name** (what users see under the icon on their home screen). The Play Store listing has a separate "App name" field (up to 30 chars) — you can choose something slightly different there for SEO, e.g.:

- `ZenDoku — Offline Sudoku`
- `ZenDoku: Calm Sudoku Puzzle`

The package ID `com.ramanandtomar07.zendoku` is **fixed forever** once uploaded — you cannot change it. If you want a cleaner ID like `com.zendoku.app`, change it in `app.json` *now* before the first upload.

---

## 3. Play Console account

1. Go to https://play.google.com/console
2. Sign in with the Google account you want to manage the app under
3. Pay the **$25 one-time** developer registration fee
4. Verify identity (Google sends a verification request — takes 1–7 days)
5. While waiting, you can already create draft listings — they just can't publish until verified

**Important**: Google requires personal developers to test apps with **at least 12 testers for 14 days** before allowing production release. Plan accordingly. This is also why we'll go through internal → closed testing → production rather than straight to production.

---

## 4. Host privacy policy

Play Store **requires** a public privacy policy URL because your app:
- Shows ads (AdMob collects advertising identifier)
- Has IAP (Play Billing collects purchase info)

Open [PRIVACY_POLICY.md](PRIVACY_POLICY.md) — that's a ready-to-use ZenDoku-specific template.

### Cheapest hosting (free)

1. Create a public GitHub repo called `zendoku-privacy` (or use a `gh-pages` branch of any existing repo)
2. Push the contents of `PRIVACY_POLICY.md` as `index.md`
3. Enable **GitHub Pages** in repo settings (Settings → Pages → Branch: main → Save)
4. You get a URL like `https://<your-username>.github.io/zendoku-privacy/`
5. That's the URL you paste in Play Console

Alternative: paste the content into a Notion page set to "Share to web" and use that URL.

---

## 5. Build production AAB

Once icons, name, and privacy URL are sorted:

```
cd "sudoku App/zendoku"
eas build --profile production --platform android
```

This produces an **AAB** (Android App Bundle) — Play Store's required format. Build takes ~15 min. You'll get a download link.

### What's in the production AAB
- Code minified by R8 (auto)
- `console.log/info/debug` stripped (our babel plugin)
- AdMob real IDs from `.env.local`
- All 4 architectures bundled — Play Store splits per-device on install
- **Estimated install size for users: 25–35 MB** (regardless of the AAB file size on your machine, which is ~80 MB)

### Optional: test it locally before uploading

```
eas build --profile preview-abi-split --platform android
```

This produces a release APK (~30 MB) that you can install directly on your phone via the EAS download link. Verify everything works *before* uploading the AAB.

---

## 6. Internal testing

1. In Play Console, go to **Testing → Internal testing → Create new release**
2. Upload your AAB (the `.aab` file from EAS)
3. Fill in **Release notes**: `Initial release.`
4. Add yourself + ~12 testers as testers (an "internal testing list" of email addresses)
5. Save → Review → **Start rollout to Internal testing**
6. Testers receive a Play Store link — they install via Play Store (not the APK directly)

**Don't skip this step.** Real Play Store install + auto-updates + Google Play Services integration only happen through this path.

---

## 7. Store listing

In Play Console: **Main store listing**. Open [PLAY_STORE_LISTING.md](PLAY_STORE_LISTING.md) — it has all the copy ready to paste.

You'll need:
- **App name** (up to 30 chars)
- **Short description** (80 chars)
- **Full description** (4000 chars)
- **App icon** (512×512 PNG, separate from the in-app icon)
- **Feature graphic** (1024×500 PNG)
- **Phone screenshots** (min 2, recommended 4–8)
- **Privacy policy URL**

### Data safety section
Play Console asks: what data do you collect/share?

ZenDoku answers:
- **Data collected**: Advertising ID (by AdMob), Crash logs (by Play Services)
- **Data shared**: Advertising ID (with Google AdMob for ad serving)
- **Data is encrypted in transit**: Yes (HTTPS)
- **User can request deletion**: Yes (uninstall the app deletes all local data; no user accounts on our side)

### Content rating
Run the IARC questionnaire — for ZenDoku, the rating will be **PEGI 3 / ESRB Everyone / IARC 3+**.

### Target audience
**Ages 13+** (AdMob terms of service require apps with ads to target 13+).

### Ads declaration
**Yes, my app contains ads** — required, since you have AdMob.

---

## 8. Submit for release

After internal testing collects feedback (and ideally 14 days have passed since you started internal testing):

1. **Testing → Closed testing → Create release** — promote your AAB
2. Run closed (alpha) testing for 14 days minimum with 12+ testers
3. **Production → Create release** — promote to public
4. Submit for review
5. Google reviews in **1–7 days** (usually 24–48 hours for new apps)
6. Once approved → app is live worldwide on Play Store

### Common rejection reasons (avoid these)

- Privacy policy not accessible at the URL provided → make sure the GitHub Pages link returns 200
- Permissions declared but not justified in the listing → we already pruned to just VIBRATE
- AdMob test ads showing in production → our `__DEV__` gate prevents this, but **double-check** by installing the production AAB and confirming you see real ads (or "no fill" placeholder), not test ads with the yellow "Test Ad" label
- App crashes on launch → install the preview-abi-split APK first and verify

---

## Post-launch

1. **Monitor crashes** in Play Console → Quality → Android vitals
2. **AdMob payouts** start once your account hits the **$100** threshold; first payout typically lands 30+ days after that
3. **Promote**: post in r/playstore, r/IndieDev, Product Hunt; tweet a screenshot
4. **Iterate**: watch the user reviews — address top complaints in v1.0.1

---

## Useful commands cheat sheet

```bash
# Dev build (for testing on your phone with hot reload)
eas build --profile development --platform android

# Small release APK for sharing (no Play Store needed)
eas build --profile preview-abi-split --platform android

# Production AAB for Play Store
eas build --profile production --platform android

# Submit to Play Console automatically (after first manual upload)
eas submit --platform android --latest

# Bump version before next release
# Edit app.json "version" — versionCode auto-increments thanks to autoIncrement: true in eas.json
```
