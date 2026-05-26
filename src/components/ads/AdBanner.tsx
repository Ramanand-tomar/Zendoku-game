import React from 'react';
import { StyleSheet, View } from 'react-native';
import { adIds } from '../../services/ads/adIds';
import { adsAvailable } from '../../services/ads/AdManager';
import { usePurchasesStore } from '../../store/purchasesStore';

// Resilient import of the BannerAd component. In Expo Go this evaluates to
// null and we render nothing — no crash. In a dev/prod build, the real
// component renders and AdMob fills it.
let BannerAd: React.ComponentType<{ unitId: string; size: string }> | null = null;
let BannerAdSize: { ANCHORED_ADAPTIVE_BANNER: string } | null = null;
try {
  const m = require('react-native-google-mobile-ads');
  BannerAd = m.BannerAd;
  BannerAdSize = m.BannerAdSize;
} catch {
  // Expo Go — leave nulls; renders nothing.
}

export function AdBanner() {
  const removeAds = usePurchasesStore((s) => s.removeAds);

  if (!adsAvailable() || !BannerAd || !BannerAdSize || removeAds) return null;

  return (
    <View style={styles.wrap}>
      <BannerAd unitId={adIds.banner} size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center' },
});
