import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  StyleSheet,
  ScrollView,
  Dimensions
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '../store/appStore';
import { translations, LanguageCode, languageNames, languageFlags } from '../i18n/translations';

interface LanguageDropdownProps {
  compact?: boolean;
}

export const LanguageDropdown: React.FC<LanguageDropdownProps> = ({ compact = false }) => {
  const { 
    theme, 
    language, 
    setLanguage, 
    favoriteLanguage, 
    setFavoriteLanguage,
    getRecentLanguages 
  } = useAppStore();
  
  const [showDropdown, setShowDropdown] = useState(false);

  const recentLanguages = getRecentLanguages();
  const allLanguages = Object.keys(translations) as LanguageCode[];
  
  // Sort languages: favorite first, then recent, then others
  const sortedLanguages = useMemo(() => {
    const recent = recentLanguages.map(r => r.code);
    return allLanguages.sort((a, b) => {
      if (a === favoriteLanguage) return -1;
      if (b === favoriteLanguage) return 1;
      const aRecent = recent.indexOf(a);
      const bRecent = recent.indexOf(b);
      if (aRecent >= 0 && bRecent < 0) return -1;
      if (bRecent >= 0 && aRecent < 0) return 1;
      if (aRecent >= 0 && bRecent >= 0) return aRecent - bRecent;
      return 0;
    });
  }, [allLanguages, favoriteLanguage, recentLanguages]);

  const handleSelectLanguage = (lang: LanguageCode) => {
    setLanguage(lang);
    setShowDropdown(false);
  };

  const handleToggleFavorite = (lang: LanguageCode, e: any) => {
    e.stopPropagation();
    if (favoriteLanguage === lang) {
      // Can't unfavorite the current favorite, but can change it
      return;
    }
    setFavoriteLanguage(lang);
  };

  const currentFlag = languageFlags[language] || '🌐';
  const currentName = languageNames[language] || language;

  // Calculate days remaining for recent languages
  const getDaysRemaining = (lastUsed: number) => {
    const now = Date.now();
    const NINETY_DAYS_MS = 90 * 24 * 60 * 60 * 1000;
    const remaining = Math.ceil((NINETY_DAYS_MS - (now - lastUsed)) / (24 * 60 * 60 * 1000));
    return Math.max(0, remaining);
  };

  return (
    <>
      {/* Dropdown Trigger */}
      <TouchableOpacity
        style={[
          styles.trigger,
          compact && styles.triggerCompact,
          { backgroundColor: theme.primary + '15', borderColor: theme.primary + '30' }
        ]}
        onPress={() => setShowDropdown(true)}
      >
        <Text style={styles.flag}>{currentFlag}</Text>
        {!compact && (
          <>
            <Text style={[styles.languageName, { color: theme.primary }]} numberOfLines={1}>
              {currentName}
            </Text>
            {favoriteLanguage === language && (
              <Ionicons name="star" size={14} color="#F59E0B" />
            )}
          </>
        )}
        <Ionicons name="chevron-down" size={16} color={theme.primary} />
      </TouchableOpacity>

      {/* Dropdown Modal */}
      <Modal visible={showDropdown} transparent animationType="fade">
        <TouchableOpacity 
          style={styles.overlay} 
          activeOpacity={1}
          onPress={() => setShowDropdown(false)}
        >
          <View style={[styles.dropdown, { backgroundColor: theme.background }]}>
            <View style={styles.dropdownHeader}>
              <Text style={[styles.dropdownTitle, { color: theme.primary }]}>
                {language === 'it' ? 'Seleziona Lingua' : 'Select Language'}
              </Text>
              <TouchableOpacity onPress={() => setShowDropdown(false)}>
                <Ionicons name="close" size={24} color={theme.primary} />
              </TouchableOpacity>
            </View>

            {/* Recent Languages Section */}
            {recentLanguages.length > 0 && (
              <View style={styles.section}>
                <Text style={[styles.sectionTitle, { color: theme.primary + '60' }]}>
                  {language === 'it' ? 'Usate di recente' : 'Recently used'}
                </Text>
                {recentLanguages.slice(0, 5).map((recent) => {
                  const langCode = recent.code;
                  const isSelected = language === langCode;
                  const isFavorite = favoriteLanguage === langCode;
                  const daysRemaining = getDaysRemaining(recent.lastUsed);
                  
                  return (
                    <TouchableOpacity
                      key={langCode}
                      style={[
                        styles.languageItem,
                        isSelected && { backgroundColor: theme.primary + '15' }
                      ]}
                      onPress={() => handleSelectLanguage(langCode)}
                    >
                      <Text style={styles.itemFlag}>{languageFlags[langCode]}</Text>
                      <View style={styles.itemInfo}>
                        <Text style={[styles.itemName, { color: theme.primary }]}>
                          {languageNames[langCode]}
                        </Text>
                        {!isFavorite && (
                          <Text style={[styles.itemMeta, { color: theme.primary + '50' }]}>
                            {daysRemaining} {language === 'it' ? 'giorni rimanenti' : 'days remaining'}
                          </Text>
                        )}
                      </View>
                      <TouchableOpacity
                        onPress={(e) => handleToggleFavorite(langCode, e)}
                        style={styles.starBtn}
                      >
                        <Ionicons 
                          name={isFavorite ? 'star' : 'star-outline'} 
                          size={20} 
                          color={isFavorite ? '#F59E0B' : theme.primary + '40'} 
                        />
                      </TouchableOpacity>
                      {isSelected && (
                        <Ionicons name="checkmark-circle" size={20} color={theme.primary} />
                      )}
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}

            {/* All Languages Section */}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: theme.primary + '60' }]}>
                {language === 'it' ? 'Tutte le lingue' : 'All languages'}
              </Text>
              <ScrollView style={styles.allLanguages} showsVerticalScrollIndicator={false}>
                {sortedLanguages.map((langCode) => {
                  const isSelected = language === langCode;
                  const isFavorite = favoriteLanguage === langCode;
                  const isRecent = recentLanguages.some(r => r.code === langCode);
                  
                  return (
                    <TouchableOpacity
                      key={langCode}
                      style={[
                        styles.languageItem,
                        isSelected && { backgroundColor: theme.primary + '15' }
                      ]}
                      onPress={() => handleSelectLanguage(langCode)}
                    >
                      <Text style={styles.itemFlag}>{languageFlags[langCode]}</Text>
                      <View style={styles.itemInfo}>
                        <Text style={[styles.itemName, { color: theme.primary }]}>
                          {languageNames[langCode]}
                        </Text>
                      </View>
                      <TouchableOpacity
                        onPress={(e) => handleToggleFavorite(langCode, e)}
                        style={styles.starBtn}
                      >
                        <Ionicons 
                          name={isFavorite ? 'star' : 'star-outline'} 
                          size={20} 
                          color={isFavorite ? '#F59E0B' : theme.primary + '40'} 
                        />
                      </TouchableOpacity>
                      {isSelected && (
                        <Ionicons name="checkmark-circle" size={20} color={theme.primary} />
                      )}
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>

            {/* Info about 90 days */}
            <View style={[styles.infoBox, { backgroundColor: theme.primary + '08' }]}>
              <Ionicons name="information-circle-outline" size={18} color={theme.primary + '60'} />
              <Text style={[styles.infoText, { color: theme.primary + '60' }]}>
                {language === 'it' 
                  ? 'Le lingue usate rimangono per 90 giorni. La preferita (⭐) rimane sempre.'
                  : 'Used languages are kept for 90 days. Favorite (⭐) stays forever.'}
              </Text>
            </View>
          </View>
        </TouchableOpacity>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    gap: 8,
  },
  triggerCompact: {
    paddingHorizontal: 8,
    paddingVertical: 6,
    gap: 4,
  },
  flag: {
    fontSize: 18,
  },
  languageName: {
    fontSize: 14,
    fontWeight: '500',
    maxWidth: 100,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  dropdown: {
    width: '85%',
    maxHeight: '80%',
    borderRadius: 20,
    padding: 20,
  },
  dropdownHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  dropdownTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  section: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  allLanguages: {
    maxHeight: 250,
  },
  languageItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    marginBottom: 4,
  },
  itemFlag: {
    fontSize: 24,
    marginRight: 12,
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: 15,
    fontWeight: '500',
  },
  itemMeta: {
    fontSize: 11,
    marginTop: 2,
  },
  starBtn: {
    padding: 8,
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 10,
    gap: 8,
  },
  infoText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 16,
  },
});
