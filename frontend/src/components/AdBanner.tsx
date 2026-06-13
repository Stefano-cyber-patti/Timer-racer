import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { useAppStore } from '../store/appStore';

// Conditionally import AdMob for native platforms
let BannerAd: any = null;
let BannerAdSize: any = null;
let TestIds: any = null;

if (Platform.OS !== 'web') {
  try {
    const MobileAds = require('react-native-google-mobile-ads');
    BannerAd = MobileAds.BannerAd;
    BannerAdSize = MobileAds.BannerAdSize;
    TestIds = MobileAds.TestIds;
  } catch (e) {
    console.log('AdMob not available');
  }
}

// Your actual Ad Unit IDs (replace with your own from AdMob Console)
const AD_UNIT_IDS = {
  BANNER: Platform.select({
    ios: 'ca-app-pub-1218948415541083/XXXXXXXXXX', // Replace with your iOS Banner Ad Unit ID
    android: 'ca-app-pub-1218948415541083/XXXXXXXXXX', // Replace with your Android Banner Ad Unit ID
  }),
};

interface AdBannerProps {
  size?: 'banner' | 'largeBanner' | 'mediumRectangle';
  testMode?: boolean;
}

export const AdBanner: React.FC<AdBannerProps> = ({ size = 'banner', testMode = true }) => {
  const { theme, gdprConsent, isPro } = useAppStore();
  const [adError, setAdError] = useState(false);

  // Don't show ads if no consent or user is Pro
  if (!gdprConsent || isPro) {
    return null;
  }

  // Get banner size
  const getBannerSize = () => {
    if (!BannerAdSize) return null;
    switch (size) {
      case 'largeBanner':
        return BannerAdSize.LARGE_BANNER;
      case 'mediumRectangle':
        return BannerAdSize.MEDIUM_RECTANGLE;
      default:
        return BannerAdSize.BANNER;
    }
  };

  // On web, show placeholder
  if (Platform.OS === 'web' || !BannerAd || adError) {
    return (
      <View style={[styles.placeholder, { backgroundColor: theme.primary + '08', borderColor: theme.primary + '20' }]}>
        <Text style={[styles.placeholderText, { color: theme.primary + '40' }]}>AD</Text>
        <Text style={[styles.placeholderSubtext, { color: theme.primary + '25' }]}>
          {Platform.OS === 'web' ? 'AdMob active on mobile' : 'Ad loading...'}
        </Text>
      </View>
    );
  }

  // On native, show real AdMob
  const adUnitId = testMode && TestIds ? TestIds.BANNER : AD_UNIT_IDS.BANNER;

  return (
    <View style={styles.adContainer}>
      <BannerAd
        unitId={adUnitId}
        size={getBannerSize()}
        requestOptions={{
          requestNonPersonalizedAdsOnly: !gdprConsent,
        }}
        onAdLoaded={() => {
          console.log('Ad loaded');
        }}
        onAdFailedToLoad={(error: any) => {
          console.log('Ad failed to load:', error);
          setAdError(true);
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  adContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 8,
    marginHorizontal: 16,
  },
  placeholder: {
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    borderWidth: 1,
    marginVertical: 8,
    marginHorizontal: 16,
  },
  placeholderText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  placeholderSubtext: {
    fontSize: 9,
    marginTop: 2,
  },
});
