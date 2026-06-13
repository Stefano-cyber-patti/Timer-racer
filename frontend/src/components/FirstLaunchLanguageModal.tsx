import React from 'react';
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

interface FirstLaunchLanguageModalProps {
  visible: boolean;
  onClose: () => void;
}

export const FirstLaunchLanguageModal: React.FC<FirstLaunchLanguageModalProps> = ({ visible, onClose }) => {
  const { theme, setLanguage, setFavoriteLanguage, language } = useAppStore();
  
  const allLanguages = Object.keys(translations) as LanguageCode[];

  const handleSelectLanguage = (lang: LanguageCode) => {
    setLanguage(lang);
    setFavoriteLanguage(lang);
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={[styles.container, { backgroundColor: theme.background }]}>
          {/* Welcome Icon */}
          <View style={[styles.welcomeIcon, { backgroundColor: theme.primary + '15' }]}>
            <Ionicons name="globe-outline" size={48} color={theme.primary} />
          </View>
          
          {/* Title */}
          <Text style={[styles.title, { color: theme.primary }]}>
            Benvenuto! / Welcome!
          </Text>
          <Text style={[styles.subtitle, { color: theme.primary + '70' }]}>
            Scegli la tua lingua preferita{"\n"}Choose your preferred language
          </Text>

          {/* Language Grid */}
          <ScrollView style={styles.languageList} showsVerticalScrollIndicator={false}>
            <View style={styles.languageGrid}>
              {allLanguages.map((lang) => {
                const isSelected = language === lang;
                const flag = languageFlags[lang] || '🌐';
                const name = languageNames[lang] || lang;
                return (
                  <TouchableOpacity
                    key={lang}
                    style={[
                      styles.languageItem,
                      { 
                        borderColor: isSelected ? '#F97316' : 'rgba(255,255,255,0.3)',
                        backgroundColor: isSelected ? 'rgba(249,115,22,0.2)' : 'rgba(255,255,255,0.05)'
                      }
                    ]}
                    onPress={() => handleSelectLanguage(lang)}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.flag}>{flag}</Text>
                    <Text style={styles.langName}>{name}</Text>
                    {isSelected && (
                      <Ionicons name="checkmark-circle" size={18} color="#F97316" />
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          </ScrollView>

          {/* Tip */}
          <View style={[styles.tipBox, { backgroundColor: '#F59E0B' + '15' }]}>
            <Ionicons name="star" size={16} color="#F59E0B" />
            <Text style={[styles.tipText, { color: '#B45309' }]}>
              {language === 'it' 
                ? 'Questa sarà la tua lingua preferita (stella ⭐)'
                : 'This will be your favorite language (star ⭐)'}
            </Text>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const { width } = Dimensions.get('window');
const ITEM_WIDTH = (width * 0.85 - 48) / 2;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    width: '85%',
    maxHeight: '80%',
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
  },
  welcomeIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
    color: '#FFFFFF',
  },
  subtitle: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 20,
    color: '#FFFFFF99',
  },
  languageList: {
    width: '100%',
    maxHeight: 280,
  },
  languageGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  languageItem: {
    width: '48%',
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 14,
    borderWidth: 1.5,
    marginBottom: 10,
  },
  flag: {
    fontSize: 22,
    marginRight: 8,
  },
  langName: {
    flex: 1,
    fontSize: 13,
    fontWeight: '500',
    color: '#FFFFFF',
  },
  tipBox: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    gap: 8,
    marginTop: 16,
    width: '100%',
  },
  tipText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 16,
  },
});
