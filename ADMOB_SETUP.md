# AdMob setup for ZenDoku

All the code is already wired. Banner / interstitial / rewarded video are
running on **Google's official test IDs** so you can verify ads work without
risking your real account. To go live you do these steps once.

## 0. What's already wired

| Where | Ad type | Behavior |
|-------|---------|----------|
| Home, Stats, Settings, Victory | **Banner** (adaptive) | Auto-hidden if `removeAds` purchase owned |
| Victory (every 3rd win) | **Interstitial** | Frequency-capped: every 3rd win AND ≥90 s since last |
| Victory ("Watch ad for +30 coins") | **Rewarded video** | Only shown if user taps the button. Grants 30 coins on completion. |

In Expo Go the native ad module isn't available, so the code silently no-ops.
You must use a **dev build** to see real ads.

## 1. Create AdMob account and ad units

1. Sign up at https://admob.google.com (free, no payment up front).
2. Add an app → choose **Android**, then **Yes, it's listed on a store**
   (you can lie for now if you haven't published yet) or **Not listed yet**.
3. AdMob gives you an **App ID** like `ca-app-pub-1234567890123456~9876543210`.
   Save it — you need it in step 3.
4. Inside the app, create three ad units:
   - **Banner** → "Adaptive banner" → name it `ZenDoku Banner` → save the ad unit ID
   - **Interstitial** → name `ZenDoku Interstitial` → save the ad unit ID
   - **Rewarded** → name `ZenDoku Rewarded` → save the ad unit ID

You now have 1 App ID + 3 ad unit IDs.

## 2. Put your App ID in `app.json`

Edit `app.json`:

```json
"plugins": [
  ...
  [
    "react-native-google-mobile-ads",
    {
      "androidAppId": "ca-app-pub-XXXXXXXXXXXXXXXX~YYYYYYYYYY",
      "userTrackingPermission": "This identifier will be used to deliver personalized ads to you."
    }
  ]
]
```

(Use the real ID from step 1.)

## 3. Put your ad unit IDs in environment variables

Create a `.env` file at the project root (do not commit it):

```
EXPO_PUBLIC_ADMOB_BANNER_ANDROID=ca-app-pub-XXXXXXXXXXXXXXXX/1111111111
EXPO_PUBLIC_ADMOB_INTERSTITIAL_ANDROID=ca-app-pub-XXXXXXXXXXXXXXXX/2222222222
EXPO_PUBLIC_ADMOB_REWARDED_ANDROID=ca-app-pub-XXXXXXXXXXXXXXXX/3333333333
```

The code in `src/services/ads/adIds.ts` reads these. If they're missing it
falls back to Google's test IDs — so the app always runs.

While testing on a device, leave `__DEV__` true (default dev mode) — test IDs
are forced regardless of `.env`. Only release builds use prod IDs.

## 4. Build a development build (one-time)

Expo Go cannot run AdMob's native module. You need a dev build.

```
npm install -g eas-cli
eas login
eas build --profile development --platform android
```

EAS builds the APK in the cloud and gives you a QR code / install link.
Install it on your phone. From then on, `npx expo start` connects to that
build instead of Expo Go.

Alternatively, if you have Android Studio installed locally:
```
npx expo prebuild
npx expo run:android
```

## 5. Verify with test ads first

Open the dev build, play a puzzle, complete it. You should see:
- Banner at the bottom of Home, Stats, Settings, Victory
- A test interstitial ad on every 3rd completion
- "Watch ad for +30 coins" button appears on Victory when a rewarded ad has
  preloaded

Test ads have a yellow "Test Ad" label so you know they're not real.

## 6. Go live

Once you're confident:
- Set `EXPO_PUBLIC_ADMOB_USE_TEST_IDS=false` in your `.env`
  (or just leave it unset — release mode auto-disables test IDs)
- Build a release: `eas build --profile production --platform android`
- Upload to Play Store internal testing track
- Wait for AdMob to approve your account — they review after a few impressions

## 7. AdMob payment threshold

AdMob pays out monthly once your balance reaches **$100** (USD) or the local
currency equivalent. They pay via wire transfer (you provide bank details
in the AdMob payments section).

## 8. Troubleshooting

- **"Ads not showing"** → confirm you're in a dev build, not Expo Go. Run
  `AdManager.init()` succeeded (see logs). Check that your AdMob account isn't
  flagged.
- **"AdMob banned my account"** → most common cause is showing real ads to
  yourself or test traffic with production IDs. ALWAYS use test IDs during
  development.
- **"Interstitial never appears"** → first one shows on win #3 due to frequency
  cap. Quick check: temporarily change `INTERSTITIAL_EVERY_N_WINS = 1` in
  `AdManager.ts`.
- **"Rewarded button isn't showing"** → ad hasn't preloaded yet. Wait ~10 s
  after app start, or check network connection.
