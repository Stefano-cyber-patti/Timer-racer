import { Platform } from 'react-native';
import { ADMOB_CONFIG } from '../config/admob';

let InterstitialAd: any = null;
let RewardedAd: any = null;
let RewardedInterstitialAd: any = null;
let AdEventType: any = null;
let RewardedAdEventType: any = null;

let interstitialLoaded = false;
let rewardedLoaded = false;
let rewardedInterstitialLoaded = false;

// Initialize ads module
export const initializeAds = async () => {
  if (Platform.OS === 'web') {
    console.log('Ads not available on web');
    return;
  }

  try {
    const admob = await import('react-native-google-mobile-ads');
    InterstitialAd = admob.InterstitialAd;
    RewardedAd = admob.RewardedAd;
    RewardedInterstitialAd = admob.RewardedInterstitialAd;
    AdEventType = admob.AdEventType;
    RewardedAdEventType = admob.RewardedAdEventType;

    // Start loading ads
    loadInterstitial();
    loadRewarded();
    loadRewardedInterstitial();
  } catch (error) {
    console.log('Failed to initialize ads:', error);
  }
};

// ============== INTERSTITIAL ==============

let interstitial: any = null;

const loadInterstitial = () => {
  if (!InterstitialAd) return;
  
  interstitial = InterstitialAd.createForAdRequest(ADMOB_CONFIG.INTERSTITIAL, {
    requestNonPersonalizedAdsOnly: false,
  });

  interstitial.addAdEventListener(AdEventType.LOADED, () => {
    interstitialLoaded = true;
    console.log('Interstitial loaded');
  });

  interstitial.addAdEventListener(AdEventType.CLOSED, () => {
    interstitialLoaded = false;
    loadInterstitial(); // Reload for next time
  });

  interstitial.addAdEventListener(AdEventType.ERROR, (error: any) => {
    console.log('Interstitial error:', error);
    interstitialLoaded = false;
  });

  interstitial.load();
};

export const showInterstitial = async (): Promise<boolean> => {
  if (!interstitialLoaded || !interstitial) {
    console.log('Interstitial not ready');
    return false;
  }

  try {
    await interstitial.show();
    return true;
  } catch (error) {
    console.log('Failed to show interstitial:', error);
    return false;
  }
};

export const isInterstitialReady = () => interstitialLoaded;

// ============== REWARDED ==============

let rewarded: any = null;

const loadRewarded = () => {
  if (!RewardedAd) return;
  
  rewarded = RewardedAd.createForAdRequest(ADMOB_CONFIG.REWARDED, {
    requestNonPersonalizedAdsOnly: false,
  });

  rewarded.addAdEventListener(RewardedAdEventType.LOADED, () => {
    rewardedLoaded = true;
    console.log('Rewarded ad loaded');
  });

  rewarded.addAdEventListener(RewardedAdEventType.CLOSED, () => {
    rewardedLoaded = false;
    loadRewarded(); // Reload for next time
  });

  rewarded.addAdEventListener(RewardedAdEventType.ERROR, (error: any) => {
    console.log('Rewarded error:', error);
    rewardedLoaded = false;
  });

  rewarded.load();
};

export const showRewarded = async (onRewarded: (reward: { type: string; amount: number }) => void): Promise<boolean> => {
  if (!rewardedLoaded || !rewarded) {
    console.log('Rewarded not ready');
    return false;
  }

  // Add reward listener
  const unsubscribe = rewarded.addAdEventListener(RewardedAdEventType.EARNED_REWARD, (reward: any) => {
    onRewarded(reward);
    unsubscribe();
  });

  try {
    await rewarded.show();
    return true;
  } catch (error) {
    console.log('Failed to show rewarded:', error);
    unsubscribe();
    return false;
  }
};

export const isRewardedReady = () => rewardedLoaded;

// ============== REWARDED INTERSTITIAL ==============

let rewardedInterstitial: any = null;

const loadRewardedInterstitial = () => {
  if (!RewardedInterstitialAd) return;
  
  rewardedInterstitial = RewardedInterstitialAd.createForAdRequest(ADMOB_CONFIG.INTERSTITIAL_REWARDED, {
    requestNonPersonalizedAdsOnly: false,
  });

  rewardedInterstitial.addAdEventListener(RewardedAdEventType.LOADED, () => {
    rewardedInterstitialLoaded = true;
    console.log('Rewarded interstitial loaded');
  });

  rewardedInterstitial.addAdEventListener(RewardedAdEventType.CLOSED, () => {
    rewardedInterstitialLoaded = false;
    loadRewardedInterstitial(); // Reload for next time
  });

  rewardedInterstitial.load();
};

export const showRewardedInterstitial = async (onRewarded: (reward: { type: string; amount: number }) => void): Promise<boolean> => {
  if (!rewardedInterstitialLoaded || !rewardedInterstitial) {
    console.log('Rewarded interstitial not ready');
    return false;
  }

  const unsubscribe = rewardedInterstitial.addAdEventListener(RewardedAdEventType.EARNED_REWARD, (reward: any) => {
    onRewarded(reward);
    unsubscribe();
  });

  try {
    await rewardedInterstitial.show();
    return true;
  } catch (error) {
    console.log('Failed to show rewarded interstitial:', error);
    unsubscribe();
    return false;
  }
};

export const isRewardedInterstitialReady = () => rewardedInterstitialLoaded;
