import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Localization from 'expo-localization';
import { translations, LanguageCode } from '../i18n/translations';

// Light mode themes
export const lightThemes = [
  { id: 'light-purple', name: 'Light Purple', primary: '#7C3AED', secondary: '#A78BFA', background: '#FAFAFA', text: '#1F2937' },
  { id: 'light-blue', name: 'Light Blue', primary: '#2563EB', secondary: '#60A5FA', background: '#F0F9FF', text: '#1E3A5F' },
  { id: 'light-green', name: 'Light Green', primary: '#059669', secondary: '#34D399', background: '#F0FDF4', text: '#064E3B' },
  { id: 'light-orange', name: 'Light Orange', primary: '#EA580C', secondary: '#FB923C', background: '#FFF7ED', text: '#7C2D12' },
  { id: 'light-pink', name: 'Light Pink', primary: '#DB2777', secondary: '#F472B6', background: '#FDF2F8', text: '#831843' },
];

// Dark mode themes
export const darkThemes = [
  { id: 'white-purple', name: 'White & Purple', primary: '#FFFFFF', secondary: '#8B5CF6', background: '#1a1a2e', text: '#FFFFFF' },
  { id: 'orange-black', name: 'Orange & Black', primary: '#F97316', secondary: '#000000', background: '#1a1a1a', text: '#F97316' },
  { id: 'red-black', name: 'Red & Black', primary: '#EF4444', secondary: '#000000', background: '#1a1a1a', text: '#EF4444' },
  { id: 'blue-black', name: 'Blue & Black', primary: '#3B82F6', secondary: '#000000', background: '#0f172a', text: '#3B82F6' },
  { id: 'gold-black', name: 'Gold & Black', primary: '#F59E0B', secondary: '#000000', background: '#1a1a1a', text: '#F59E0B' },
  { id: 'green-black', name: 'Green & Black', primary: '#10B981', secondary: '#000000', background: '#0a1a14', text: '#10B981' },
  { id: 'pink-black', name: 'Pink & Black', primary: '#EC4899', secondary: '#000000', background: '#1a0a14', text: '#EC4899' },
  { id: 'cyan-black', name: 'Cyan & Black', primary: '#06B6D4', secondary: '#000000', background: '#0a1a1a', text: '#06B6D4' },
  { id: 'lime-black', name: 'Lime & Black', primary: '#84CC16', secondary: '#000000', background: '#141a0a', text: '#84CC16' },
  { id: 'purple-black', name: 'Purple & Black', primary: '#A855F7', secondary: '#000000', background: '#140a1a', text: '#A855F7' },
  { id: 'white-blue', name: 'White & Blue', primary: '#FFFFFF', secondary: '#2563EB', background: '#1e3a5f', text: '#FFFFFF' },
  { id: 'silver-navy', name: 'Silver & Navy', primary: '#C0C0C0', secondary: '#1e3a5f', background: '#0f172a', text: '#C0C0C0' },
  { id: 'neon-green-dark', name: 'Neon Green', primary: '#39FF14', secondary: '#1a1a1a', background: '#0a0f0a', text: '#39FF14' },
  { id: 'coral-midnight', name: 'Coral', primary: '#FF6B6B', secondary: '#191970', background: '#0f0f2f', text: '#FF6B6B' },
  { id: 'amber-charcoal', name: 'Amber', primary: '#FFBF00', secondary: '#36454F', background: '#1a1a1a', text: '#FFBF00' }
];

// Combined for backward compatibility
export const colorThemes = darkThemes;

// 15 Ringtones
export const ringtones = [
  { id: 'beep-short', name: 'Beep Short', frequency: 800, duration: 200 },
  { id: 'beep-long', name: 'Beep Long', frequency: 800, duration: 500 },
  { id: 'bell', name: 'Bell', frequency: 1200, duration: 300 },
  { id: 'chime', name: 'Chime', frequency: 1000, duration: 400 },
  { id: 'alarm', name: 'Alarm', frequency: 600, duration: 600 },
  { id: 'buzzer', name: 'Buzzer', frequency: 400, duration: 500 },
  { id: 'whistle', name: 'Whistle', frequency: 1500, duration: 300 },
  { id: 'horn', name: 'Horn', frequency: 300, duration: 700 },
  { id: 'digital', name: 'Digital', frequency: 900, duration: 250 },
  { id: 'soft-alert', name: 'Soft Alert', frequency: 700, duration: 350 },
  // 5 New ringtones
  { id: 'triple-beep', name: 'Triple Beep', frequency: 880, duration: 150 },
  { id: 'siren', name: 'Siren', frequency: 650, duration: 800 },
  { id: 'gong', name: 'Gong', frequency: 200, duration: 1000 },
  { id: 'xylophone', name: 'Xylophone', frequency: 1100, duration: 200 },
  { id: 'classic-ring', name: 'Classic Ring', frequency: 500, duration: 400 }
];

export type ColorTheme = typeof darkThemes[number];
export type Ringtone = typeof ringtones[number];
export type AppMode = 'light' | 'dark' | 'system';

// Language usage tracking
interface LanguageUsage {
  code: LanguageCode;
  lastUsed: number; // timestamp
  isFavorite: boolean;
}

interface AppState {
  language: LanguageCode;
  theme: ColorTheme;
  mode: AppMode;
  isLoading: boolean;
  soundEnabled: boolean;
  selectedRingtone: Ringtone;
  hasSeenOnboarding: boolean;
  gdprConsent: boolean | null; // null = not asked yet
  attStatus: 'not-determined' | 'authorized' | 'denied' | 'restricted';
  isFirstLaunch: boolean;
  // Language preferences
  favoriteLanguage: LanguageCode | null;
  recentLanguages: LanguageUsage[];
  showLanguageSelector: boolean;
  setLanguage: (lang: LanguageCode) => void;
  setTheme: (theme: ColorTheme) => void;
  setMode: (mode: AppMode) => void;
  setSoundEnabled: (enabled: boolean) => void;
  setSelectedRingtone: (ringtone: Ringtone) => void;
  setHasSeenOnboarding: (seen: boolean) => void;
  setGdprConsent: (consent: boolean) => void;
  setAttStatus: (status: AppState['attStatus']) => void;
  // Language methods
  setFavoriteLanguage: (lang: LanguageCode) => void;
  getRecentLanguages: () => LanguageUsage[];
  setShowLanguageSelector: (show: boolean) => void;
  t: (key: keyof typeof translations['en']) => string;
  loadSettings: () => Promise<void>;
  clearAllData: () => Promise<void>;
  getActiveTheme: () => ColorTheme;
}

// Get device locale and map to supported language
const getDeviceLanguage = (): LanguageCode => {
  try {
    const locales = Localization.getLocales();
    if (locales && locales.length > 0) {
      const deviceLang = locales[0].languageCode;
      // Map device language to supported languages
      const supportedLangs = Object.keys(translations) as LanguageCode[];
      
      // Direct match
      if (deviceLang && supportedLangs.includes(deviceLang as LanguageCode)) {
        return deviceLang as LanguageCode;
      }
      
      // Try to find partial match (e.g., 'pt-BR' -> 'pt')
      if (deviceLang) {
        const baseLang = deviceLang.split('-')[0];
        if (supportedLangs.includes(baseLang as LanguageCode)) {
          return baseLang as LanguageCode;
        }
      }
    }
  } catch (e) {
    console.log('Error detecting device language:', e);
  }
  return 'en'; // Default to English
};

export const useAppStore = create<AppState>((set, get) => ({
  language: 'en',
  theme: darkThemes[0], // Default: White & Purple
  mode: 'dark',
  isLoading: true,
  soundEnabled: true,
  selectedRingtone: ringtones[0],
  hasSeenOnboarding: false,
  gdprConsent: null,
  attStatus: 'not-determined',
  isFirstLaunch: true,
  // Language preferences
  favoriteLanguage: null,
  recentLanguages: [],
  showLanguageSelector: false,

  setLanguage: async (lang: LanguageCode) => {
    const { recentLanguages, favoriteLanguage } = get();
    const now = Date.now();
    const NINETY_DAYS_MS = 90 * 24 * 60 * 60 * 1000;
    
    // Update or add language to recent list
    let updatedRecent = recentLanguages.filter(l => 
      // Remove expired languages (90 days) unless it's favorite
      (now - l.lastUsed < NINETY_DAYS_MS) || l.isFavorite
    );
    
    // Find existing entry for this language
    const existingIndex = updatedRecent.findIndex(l => l.code === lang);
    
    if (existingIndex >= 0) {
      // Update last used time
      updatedRecent[existingIndex] = {
        ...updatedRecent[existingIndex],
        lastUsed: now
      };
    } else {
      // Add new language
      updatedRecent.push({
        code: lang,
        lastUsed: now,
        isFavorite: lang === favoriteLanguage
      });
    }
    
    // Sort by favorite first, then by last used
    updatedRecent.sort((a, b) => {
      if (a.isFavorite && !b.isFavorite) return -1;
      if (!a.isFavorite && b.isFavorite) return 1;
      return b.lastUsed - a.lastUsed;
    });
    
    set({ language: lang, recentLanguages: updatedRecent });
    await AsyncStorage.setItem('timer_run_language', lang);
    await AsyncStorage.setItem('timer_run_recent_languages', JSON.stringify(updatedRecent));
  },

  setFavoriteLanguage: async (lang: LanguageCode) => {
    const { recentLanguages } = get();
    const now = Date.now();
    
    // Update recent languages to mark favorite
    const updatedRecent = recentLanguages.map(l => ({
      ...l,
      isFavorite: l.code === lang
    }));
    
    // Make sure favorite language is in the list
    if (!updatedRecent.find(l => l.code === lang)) {
      updatedRecent.unshift({
        code: lang,
        lastUsed: now,
        isFavorite: true
      });
    }
    
    set({ 
      favoriteLanguage: lang, 
      recentLanguages: updatedRecent,
      language: lang, // Also set as current language
      showLanguageSelector: false // Close the language selector
    });
    
    await AsyncStorage.setItem('timer_run_favorite_language', lang);
    await AsyncStorage.setItem('timer_run_recent_languages', JSON.stringify(updatedRecent));
    await AsyncStorage.setItem('timer_run_language', lang);
  },

  getRecentLanguages: () => {
    const { recentLanguages } = get();
    const now = Date.now();
    const NINETY_DAYS_MS = 90 * 24 * 60 * 60 * 1000;
    
    // Filter out expired languages (except favorites)
    return recentLanguages.filter(l => 
      l.isFavorite || (now - l.lastUsed < NINETY_DAYS_MS)
    );
  },

  setShowLanguageSelector: (show: boolean) => {
    set({ showLanguageSelector: show });
  },

  setTheme: async (theme: ColorTheme) => {
    set({ theme });
    await AsyncStorage.setItem('timer_run_theme', theme.id);
  },

  setMode: async (mode: AppMode) => {
    set({ mode });
    await AsyncStorage.setItem('timer_run_mode', mode);
  },

  setSoundEnabled: async (enabled: boolean) => {
    set({ soundEnabled: enabled });
    await AsyncStorage.setItem('timer_run_sound', enabled ? 'true' : 'false');
  },

  setSelectedRingtone: async (ringtone: Ringtone) => {
    set({ selectedRingtone: ringtone });
    await AsyncStorage.setItem('timer_run_ringtone', ringtone.id);
  },

  setHasSeenOnboarding: async (seen: boolean) => {
    set({ hasSeenOnboarding: seen, isFirstLaunch: !seen });
    await AsyncStorage.setItem('timer_run_onboarding', seen ? 'true' : 'false');
  },

  setGdprConsent: async (consent: boolean) => {
    set({ gdprConsent: consent });
    await AsyncStorage.setItem('timer_run_gdpr', consent ? 'true' : 'false');
  },

  setAttStatus: async (status: AppState['attStatus']) => {
    set({ attStatus: status });
    await AsyncStorage.setItem('timer_run_att', status);
  },

  t: (key: keyof typeof translations['en']) => {
    const { language } = get();
    return translations[language]?.[key] || translations['en'][key] || key;
  },

  getActiveTheme: () => {
    const { mode, theme } = get();
    if (mode === 'light') {
      // Find equivalent light theme or return first light theme
      const lightTheme = lightThemes.find(lt => lt.id.includes(theme.id.split('-')[0]));
      return lightTheme || lightThemes[0];
    }
    return theme;
  },

  loadSettings: async () => {
    try {
      const [savedLang, savedThemeId, savedSound, savedRingtoneId, savedMode, savedOnboarding, savedGdpr, savedAtt, savedFavLang, savedRecentLangs] = await Promise.all([
        AsyncStorage.getItem('timer_run_language'),
        AsyncStorage.getItem('timer_run_theme'),
        AsyncStorage.getItem('timer_run_sound'),
        AsyncStorage.getItem('timer_run_ringtone'),
        AsyncStorage.getItem('timer_run_mode'),
        AsyncStorage.getItem('timer_run_onboarding'),
        AsyncStorage.getItem('timer_run_gdpr'),
        AsyncStorage.getItem('timer_run_att'),
        AsyncStorage.getItem('timer_run_favorite_language'),
        AsyncStorage.getItem('timer_run_recent_languages')
      ]);

      const updates: Partial<AppState> = { isLoading: false };

      // Load recent languages
      if (savedRecentLangs) {
        try {
          updates.recentLanguages = JSON.parse(savedRecentLangs);
        } catch (e) {
          updates.recentLanguages = [];
        }
      }

      // Load favorite language
      if (savedFavLang && savedFavLang in translations) {
        updates.favoriteLanguage = savedFavLang as LanguageCode;
        updates.showLanguageSelector = false; // User already selected a favorite
      }

      // Auto-detect language if not set
      if (savedLang && savedLang in translations) {
        updates.language = savedLang as LanguageCode;
        // If we have a saved language but no favorite, don't show selector
        // User may have just not set a favorite yet
      } else if (savedFavLang && savedFavLang in translations) {
        // Use favorite if no language saved
        updates.language = savedFavLang as LanguageCode;
      } else {
        // First launch - show language selector
        const detectedLang = getDeviceLanguage();
        updates.language = detectedLang;
        updates.showLanguageSelector = true; // Show selector on first launch
        await AsyncStorage.setItem('timer_run_language', detectedLang);
      }

      if (savedThemeId) {
        const foundTheme = [...darkThemes, ...lightThemes].find(t => t.id === savedThemeId);
        if (foundTheme) {
          updates.theme = foundTheme;
        }
      }

      if (savedMode) {
        updates.mode = savedMode as AppMode;
      }

      if (savedSound !== null) {
        updates.soundEnabled = savedSound === 'true';
      }

      if (savedRingtoneId) {
        const foundRingtone = ringtones.find(r => r.id === savedRingtoneId);
        if (foundRingtone) {
          updates.selectedRingtone = foundRingtone;
        }
      }

      updates.hasSeenOnboarding = savedOnboarding === 'true';
      updates.isFirstLaunch = savedOnboarding !== 'true';
      
      if (savedGdpr !== null) {
        updates.gdprConsent = savedGdpr === 'true';
      }

      if (savedAtt) {
        updates.attStatus = savedAtt as AppState['attStatus'];
      }

      set(updates);
    } catch (error) {
      console.error('Error loading settings:', error);
      set({ isLoading: false });
    }
  },

  clearAllData: async () => {
    try {
      const keys = [
        'timer_run_language',
        'timer_run_theme',
        'timer_run_mode',
        'timer_run_sound',
        'timer_run_ringtone',
        'timer_run_onboarding',
        'timer_run_gdpr',
        'timer_run_att',
        'timer_run_workout_sets',
        'timer_run_saved_times',
        'timer_run_custom_ringtones',
        'timer_run_alert_settings',
        'timer_run_keep_awake'
      ];
      await AsyncStorage.multiRemove(keys);
      
      // Reset to defaults
      set({
        language: getDeviceLanguage(),
        theme: darkThemes[0],
        mode: 'dark',
        soundEnabled: true,
        selectedRingtone: ringtones[0],
        hasSeenOnboarding: false,
        gdprConsent: null,
        attStatus: 'not-determined',
        isFirstLaunch: true
      });
    } catch (error) {
      console.error('Error clearing data:', error);
    }
  }
}));
