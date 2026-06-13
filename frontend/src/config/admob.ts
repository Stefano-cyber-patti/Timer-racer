// AdMob Configuration for Timer Run
// App ID: ca-app-pub-1218948415541083~1157526424

export const ADMOB_CONFIG = {
  // App IDs
  IOS_APP_ID: 'ca-app-pub-1218948415541083~1157526424',
  ANDROID_APP_ID: 'ca-app-pub-1218948415541083~1157526424',
  
  // Ad Unit IDs
  BANNER: 'ca-app-pub-1218948415541083/8800107521',
  INTERSTITIAL: 'ca-app-pub-1218948415541083/6301838635',
  INTERSTITIAL_REWARDED: 'ca-app-pub-1218948415541083/3675675298',
  REWARDED: 'ca-app-pub-1218948415541083/7854593459',
  NATIVE_ADVANCED: 'ca-app-pub-1218948415541083/4860862517',
  APP_OPEN: 'ca-app-pub-1218948415541083/2961359420',
  
  // Test Ad Unit IDs (use these during development)
  TEST: {
    BANNER: 'ca-app-pub-3940256099942544/6300978111',
    INTERSTITIAL: 'ca-app-pub-3940256099942544/1033173712',
    REWARDED: 'ca-app-pub-3940256099942544/5224354917',
    REWARDED_INTERSTITIAL: 'ca-app-pub-3940256099942544/5354046379',
    NATIVE: 'ca-app-pub-3940256099942544/2247696110',
    APP_OPEN: 'ca-app-pub-3940256099942544/9257395921',
  }
};

// Use test IDs during development, real IDs in production
export const getAdUnitId = (type: keyof typeof ADMOB_CONFIG, useTestAds: boolean = false) => {
  if (useTestAds || __DEV__) {
    const testId = ADMOB_CONFIG.TEST[type as keyof typeof ADMOB_CONFIG.TEST];
    return testId || ADMOB_CONFIG[type];
  }
  return ADMOB_CONFIG[type];
};
