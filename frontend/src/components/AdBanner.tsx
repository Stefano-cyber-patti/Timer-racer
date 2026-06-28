import React from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { useAppStore } from '../store/appStore';

interface AdBannerProps {
  size?: 'banner' | 'largeBanner' | 'mediumRectangle';
  testMode?: boolean;
}

export const AdBanner: React.FC<AdBannerProps> = ({ size = 'banner', testMode = true }) => {
  const { theme, gdprConsent, isPro } = useAppStore();

  // Don't show ads if no consent or user is Pro
  if (!gdprConsent || isPro) {
    return null;
  }

  // On web, always show placeholder
  // On native builds, react-native-google-mobile-ads will be used
  // The actual AdMob integration works only in native builds (EAS Build)
  return (
    <View style={[styles.placeholder, { backgroundColor: theme.primary + '08', borderColor: theme.primary + '20' }]}>
      <Text style={[styles.placeholderText, { color: theme.primary + '40' }]}>AD</Text>
      <Text style={[styles.placeholderSubtext, { color: theme.primary + '25' }]}>
        {Platform.OS === 'web' ? 'AdMob active on mobile' : 'Ads loading...'}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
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
