# Publishing ZenDoku on Aptoide

Aptoide is a free Android app store with ~200M users (strong in Brazil, India,
parts of Europe and SE Asia). No publishing fee, no $25 entry barrier, and
no mandatory 14-day testing period like Play Store. AdMob revenue works
normally — Aptoide doesn't take a cut of your ad income.

The publisher portal is **Catappult** (Aptoide's official developer platform).

---

## Step 0 — Pre-flight checklist

Before submitting, make sure you have:

- [ ] **Production AAB or APK file** — built with `eas build --profile production --platform android`
- [ ] **App icon** — 512×512 PNG (already at `assets/logo.png` if it's that size, otherwise resize)
- [ ] **Feature graphic** — 1024×500 PNG (Play Store-style banner). Make in Canva
- [ ] **Screenshots** — at least 2, ideally 4–8, portrait phone screenshots 1080×1920+
- [ ] **App description** — short (80 chars) and full (4000 chars). Already in [PLAY_STORE_LISTING.md](PLAY_STORE_LISTING.md)
- [ ] **Privacy policy URL** — required because the app shows ads. Host
  [PRIVACY_POLICY.md](PRIVACY_POLICY.md) on free GitHub Pages first.
- [ ] **Your AdMob app is set up** with real ad unit IDs — same setup as Play Store, no changes needed

---

## Step 1 — Build the production AAB (if you haven't yet)

```bash
cd "sudoku App/zendoku"
eas login         # use your Expo account
eas build --profile production --platform android
```

After ~15 minutes, EAS emails you a download link for the `.aab` file.
Aptoide also accepts `.apk` — if you'd rather upload an APK, use:

```bash
eas build --profile preview-abi-split --platform android
```

That produces a smaller arm64 APK (~30 MB). Either works.

---

## Step 2 — Create your Aptoide / Catappult account

1. Go to **https://catappult.io**
2. Click **Sign up** (or **Login** if you already have Aptoide credentials)
3. Sign up with email, GitHub, or Google
4. Verify your email
5. You're in — no fee, no identity verification wait

Optionally: also sign up directly at **https://developers.aptoide.com** if you
want the older Aptoide-branded dashboard. Both feed the same store; Catappult
is just the newer publisher portal.

---

## Step 3 — Submit ZenDoku

From the Catappult dashboard:

1. Click **New app** (or **Submit app**)
2. Upload the `.aab` (or `.apk`) file from Step 1
3. Catappult auto-extracts:
   - Package name: `com.ramanandtomar07.zendoku`
   - Version: `1.0.0`
   - Permissions: just `VIBRATE` (clean)
4. Fill in the metadata (most copy is in [PLAY_STORE_LISTING.md](PLAY_STORE_LISTING.md)):

| Field | Suggested value |
|-------|-----------------|
| **App name** | `ZenDoku — Offline Sudoku` |
| **Short description** | A calm, offline Sudoku game. No login, no internet. Just you and the puzzle. |
| **Full description** | Paste the full description from `PLAY_STORE_LISTING.md` |
| **Category** | Games → Puzzle |
| **Tags** | `sudoku`, `puzzle`, `offline`, `brain training`, `calm` |
| **Age rating** | 3+ (suitable for all ages) |
| **Icon** | Upload 512×512 PNG (use `assets/logo.png`) |
| **Feature graphic** | Upload 1024×500 PNG |
| **Screenshots** | Upload 4–8 phone screenshots |
| **Privacy policy URL** | The GitHub Pages URL where you hosted `PRIVACY_POLICY.md` |
| **Contains ads** | **Yes** |
| **In-app purchases** | **Yes** (Remove Ads — coming soon) |

5. Save / Submit

---

## Step 4 — App signing note

Aptoide does **not** require Google's Play App Signing. Your AAB is signed by
EAS automatically with a keystore EAS generates and stores. That's fine for
Aptoide.

**Important**: keep using the same EAS keystore for future updates. If you
ever need to upload new versions, EAS handles signing automatically as long
as you use the same Expo project. To download a backup of your keystore:

```bash
eas credentials --platform android
```

Pick "Download" — save the `.jks` file somewhere safe. If you lose this
keystore AND the EAS-stored copy, you can't update your app on Aptoide.

---

## Step 5 — Wait for review

Aptoide review is **fast**:
- Typically **24–72 hours**
- They check for malware, broken installs, policy violations (Aptoide is more
  permissive than Play Store but still bans pirated content, scams, etc.)
- You'll receive an email when approved

Once approved, your app appears at:
```
https://en.aptoide.com/store/[store-name]/app/[app-id]
```

Anyone can install it via:
- The Aptoide consumer app (already installed by millions of users)
- Direct browser link
- Aptoide's "Get APK" button

---

## Step 6 — AdMob will work normally

Because Aptoide-distributed apps are still installed on real Android devices
with Google Play Services, your AdMob banners, interstitials, and rewarded
videos all work identically to Play Store installs. No code changes needed.

The advertising ID is collected from the user's device (not the store), so
ad targeting works the same way.

---

## Step 7 — Optional: Catappult AppCoins IAP

Catappult offers their own in-app purchase system called **AppCoins** as an
alternative to Google Play Billing. It's optional — for now your "Remove
Ads" button stays "Coming soon" on Aptoide just like it does on free stores.

If you want to enable AppCoins later:
1. Read https://developers.catappult.io
2. Add the `cordova-plugin-appcoins-billing` equivalent for React Native
3. Wire it in `purchasesStore.ts` as an alternative path

For v1, skip this. Ad revenue from Aptoide alone is meaningful.

---

## Step 8 — Promote your Aptoide listing

Aptoide doesn't have Play Store-style organic discovery. To get installs:

1. **Direct link sharing** — your Aptoide URL goes in your social bios, GitHub README, anywhere
2. **Cross-promotion** — if you publish on multiple stores (Play, Amazon, Samsung), each store's listing should mention the others or at least your website
3. **Aptoide stores** — power users have their own "stores" they curate; if your app is good, you can request inclusion in popular curated stores (Brazilian, Indian, Pakistani stores are common)
4. **Aptoide reviews** — ask early users to leave reviews. They count toward visibility within Aptoide search

---

## Honest comparison: Aptoide vs Play Store

| Metric | Aptoide | Play Store |
|--------|---------|------------|
| Setup fee | $0 | $25 (one-time) |
| Review time | 24–72 hrs | 1–7 days |
| Mandatory testing | None | 14-day closed testing for new personal devs |
| Reach | ~200M users globally | ~2.5B users |
| AdMob revenue per install | Same | Same |
| IAP supported | AppCoins only (optional, separate setup) | Play Billing (standard) |
| Realistic monthly installs (no marketing) | 50–500 | 100–5000 |

For ZenDoku specifically: Aptoide is a great free launchpad to validate the
app, get real users, and start earning ad revenue. Plan to also do Play Store
eventually because the 10× audience is worth $25.

---

## Troubleshooting

- **"AAB upload rejected — invalid signature"** → use EAS to re-sign; don't try to manually re-sign an AAB
- **"Package name already exists"** → someone else uploaded an app with `com.ramanandtomar07.zendoku` to Aptoide. Either contact Aptoide support to claim it (if you own the namespace via Play Console too) or change the package name in `app.json` before rebuilding
- **"Ads not showing in production"** → confirm `EXPO_PUBLIC_ADMOB_*` env vars were available during the EAS build. They live in `.env.local` which is gitignored — EAS Build pulls them from your local file at build time. Verify with `eas build --profile production --platform android --local` to bundle locally if EAS Cloud doesn't see them
- **"Privacy policy URL not accessible"** → Aptoide's reviewer will visit the URL; make sure GitHub Pages is enabled and returns 200, not 404
