import { Platform } from 'react-native';

// Google's official test ad unit IDs. ALWAYS use these during development —
// using real ad IDs against test traffic can get your AdMob account banned.
// See: https://developers.google.com/admob/android/test-ads
const TEST = {
  android: {
    banner: 'ca-app-pub-3940256099942544/6300978111',
    interstitial: 'ca-app-pub-3940256099942544/1033173712',
    rewarded: 'ca-app-pub-3940256099942544/5224354917',
    rewardedInterstitial: 'ca-app-pub-3940256099942544/5354046379',
    appOpen: 'ca-app-pub-3940256099942544/9257395921',
  },
  ios: {
    banner: 'ca-app-pub-3940256099942544/2934735716',
    interstitial: 'ca-app-pub-3940256099942544/4411468910',
    rewarded: 'ca-app-pub-3940256099942544/1712485313',
    rewardedInterstitial: 'ca-app-pub-3940256099942544/6978759866',
    appOpen: 'ca-app-pub-3940256099942544/5575463023',
  },
};

// Replace these with your real AdMob IDs at release time. Keep test IDs as
// fallback so anyone running the project without prod IDs still works.
const PROD = {
  android: {
    banner: process.env.EXPO_PUBLIC_ADMOB_BANNER_ANDROID || TEST.android.banner,
    interstitial: process.env.EXPO_PUBLIC_ADMOB_INTERSTITIAL_ANDROID || TEST.android.interstitial,
    rewarded: process.env.EXPO_PUBLIC_ADMOB_REWARDED_ANDROID || TEST.android.rewarded,
    rewardedInterstitial:
      process.env.EXPO_PUBLIC_ADMOB_REWARDED_INTERSTITIAL_ANDROID ||
      TEST.android.rewardedInterstitial,
    appOpen: process.env.EXPO_PUBLIC_ADMOB_APP_OPEN_ANDROID || TEST.android.appOpen,
  },
  ios: {
    banner: process.env.EXPO_PUBLIC_ADMOB_BANNER_IOS || TEST.ios.banner,
    interstitial: process.env.EXPO_PUBLIC_ADMOB_INTERSTITIAL_IOS || TEST.ios.interstitial,
    rewarded: process.env.EXPO_PUBLIC_ADMOB_REWARDED_IOS || TEST.ios.rewarded,
    rewardedInterstitial:
      process.env.EXPO_PUBLIC_ADMOB_REWARDED_INTERSTITIAL_IOS || TEST.ios.rewardedInterstitial,
    appOpen: process.env.EXPO_PUBLIC_ADMOB_APP_OPEN_IOS || TEST.ios.appOpen,
  },
};

// Toggle by setting EXPO_PUBLIC_ADMOB_USE_TEST_IDS=true in your shell or .env.
// Default behavior: dev = test IDs, release = prod IDs (which fall back to test
// if env vars aren't set, so the app is always safe).
const USE_TEST_IDS = __DEV__ || process.env.EXPO_PUBLIC_ADMOB_USE_TEST_IDS === 'true';

const SET = USE_TEST_IDS ? TEST : PROD;

const platformKey: 'android' | 'ios' = Platform.OS === 'ios' ? 'ios' : 'android';

export const adIds = {
  banner: SET[platformKey].banner,
  interstitial: SET[platformKey].interstitial,
  rewarded: SET[platformKey].rewarded,
  rewardedInterstitial: SET[platformKey].rewardedInterstitial,
  appOpen: SET[platformKey].appOpen,
};

export const usingTestAds = USE_TEST_IDS;
