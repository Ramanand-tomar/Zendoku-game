import { adIds } from './adIds';
import { usePurchasesStore } from '../../store/purchasesStore';

// Resilient import: react-native-google-mobile-ads' native module is NOT
// available in Expo Go. Wrap the require so the app boots normally there;
// in a dev/production build, the real SDK takes over.
type AdMobModule = {
  default: { initialize: () => Promise<unknown> };
  InterstitialAd: {
    createForAdRequest: (id: string, options?: object) => Interstitial;
  };
  RewardedAd: {
    createForAdRequest: (id: string, options?: object) => Rewarded;
  };
  AdEventType: { LOADED: string; ERROR: string; CLOSED: string };
  RewardedAdEventType: { LOADED: string; EARNED_REWARD: string };
};

interface Interstitial {
  load: () => void;
  show: () => void;
  loaded: boolean;
  addAdEventListener: (event: string, fn: (...args: unknown[]) => void) => () => void;
}

interface Rewarded {
  load: () => void;
  show: () => void;
  loaded: boolean;
  addAdEventListener: (event: string, fn: (...args: unknown[]) => void) => () => void;
}

let admob: AdMobModule | null = null;
let AdsConsent: {
  requestInfoUpdate: (params?: object) => Promise<unknown>;
  loadAndShowConsentFormIfRequired: () => Promise<unknown>;
  getConsentInfo?: () => Promise<{ canRequestAds?: boolean }>;
} | null = null;
try {
  const m = require('react-native-google-mobile-ads');
  admob = m as AdMobModule;
  AdsConsent = m.AdsConsent ?? null;
} catch {
  admob = null;
  AdsConsent = null;
}

export function adsAvailable(): boolean {
  return admob !== null;
}

function adsEnabled(): boolean {
  if (!admob) return false;
  if (usePurchasesStore.getState().removeAds) return false;
  return true;
}

let interstitial: Interstitial | null = null;
let rewarded: Rewarded | null = null;
let initialized = false;

// Frequency caps — match the PRD's "every 3rd completion, ≥90 s floor"
let winCount = 0;
let lastInterstitialAt = 0;
const INTERSTITIAL_EVERY_N_WINS = 3;
const INTERSTITIAL_MIN_INTERVAL_MS = 90 * 1000;

export const AdManager = {
  async init(): Promise<void> {
    if (!admob || initialized) return;
    try {
      // 1. Request UMP (User Messaging Platform) consent info. Required for
      //    GDPR/UK/CCPA compliance. Without this, AdMob may refuse to serve
      //    ads to EU/UK users and revenue collapses.
      if (AdsConsent) {
        try {
          await AdsConsent.requestInfoUpdate({});
          await AdsConsent.loadAndShowConsentFormIfRequired();
        } catch {
          // Consent flow failed — we still try to init. AdMob will fall back
          // to non-personalized ads automatically.
        }
      }

      // 2. Initialize the Mobile Ads SDK.
      await admob.default.initialize();

      // 3. Preload interstitial + rewarded so they're ready when needed.
      AdManager.preloadInterstitial();
      AdManager.preloadRewarded();
      initialized = true;
    } catch {
      // Initialization failed (no Play Services, no network, etc) — fall back
      // to silent no-op. The app keeps working without ads.
    }
  },

  preloadInterstitial(): void {
    if (!admob) return;
    interstitial = admob.InterstitialAd.createForAdRequest(adIds.interstitial, {
      requestNonPersonalizedAdsOnly: true,
    });
    interstitial.addAdEventListener(admob.AdEventType.LOADED, () => {
      // ad is ready
    });
    interstitial.addAdEventListener(admob.AdEventType.CLOSED, () => {
      // user dismissed — preload next one
      AdManager.preloadInterstitial();
    });
    interstitial.addAdEventListener(admob.AdEventType.ERROR, () => {
      // retry preload after a beat
      setTimeout(() => AdManager.preloadInterstitial(), 30_000);
    });
    interstitial.load();
  },

  preloadRewarded(): void {
    if (!admob) return;
    rewarded = admob.RewardedAd.createForAdRequest(adIds.rewarded, {
      requestNonPersonalizedAdsOnly: true,
    });
    rewarded.addAdEventListener(admob.RewardedAdEventType.LOADED, () => {
      // ad is ready
    });
    rewarded.addAdEventListener(admob.AdEventType.CLOSED, () => {
      AdManager.preloadRewarded();
    });
    rewarded.addAdEventListener(admob.AdEventType.ERROR, () => {
      setTimeout(() => AdManager.preloadRewarded(), 30_000);
    });
    rewarded.load();
  },

  /**
   * Show an interstitial only if frequency caps allow. Returns true if shown.
   */
  maybeShowInterstitialOnWin(): boolean {
    if (!adsEnabled() || !interstitial) return false;
    winCount++;
    if (winCount % INTERSTITIAL_EVERY_N_WINS !== 0) return false;
    const now = Date.now();
    if (now - lastInterstitialAt < INTERSTITIAL_MIN_INTERVAL_MS) return false;
    if (!interstitial.loaded) return false;
    try {
      interstitial.show();
      lastInterstitialAt = now;
      return true;
    } catch {
      return false;
    }
  },

  /**
   * Show a rewarded ad. If the user finishes watching, `onReward` fires.
   * Returns true if the show was attempted.
   */
  showRewarded(onReward: () => void): boolean {
    if (!admob || !adsEnabled() || !rewarded || !rewarded.loaded) return false;
    const unsubscribe = rewarded.addAdEventListener(
      admob.RewardedAdEventType.EARNED_REWARD,
      () => {
        onReward();
        unsubscribe();
      },
    );
    try {
      rewarded.show();
      return true;
    } catch {
      unsubscribe();
      return false;
    }
  },

  /**
   * Whether a rewarded ad is ready to show right now. UI uses this to
   * disable/hide the "Watch ad" button when nothing is loaded.
   */
  rewardedReady(): boolean {
    return !!(rewarded && rewarded.loaded && adsEnabled());
  },
};
