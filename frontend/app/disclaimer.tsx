import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '../src/store/appStore';
import { disclaimer } from '../src/data/legalTexts';

export default function DisclaimerScreen() {
  const router = useRouter();
  const { theme, t, language } = useAppStore();

  // Use Italian text if Italian is selected, otherwise English
  const content = language === 'it' ? disclaimer.it : disclaimer.en;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={24} color={theme.primary} />
        </TouchableOpacity>
        
        <Text style={[styles.title, { color: theme.primary }]}>
          {t('disclaimer')}
        </Text>
        
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={[styles.iconContainer, { backgroundColor: theme.primary + '15' }]}>
          <Ionicons name="warning" size={48} color={theme.primary} />
        </View>
        
        <View style={[styles.warningBanner, { backgroundColor: theme.primary + '10', borderColor: theme.primary + '30' }]}>
          <Ionicons name="information-circle" size={20} color={theme.primary} />
          <Text style={[styles.warningText, { color: theme.primary }]}>
            {language === 'it' 
              ? 'Si prega di leggere attentamente prima di utilizzare l\'app'
              : 'Please read carefully before using the app'
            }
          </Text>
        </View>
        
        <Text style={[styles.legalText, { color: theme.primary }]}>
          {content}
        </Text>
        
        <View style={styles.bottomPadding} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: {
    padding: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 8,
    flex: 1,
  },
  placeholder: {
    width: 40,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  iconContainer: {
    alignSelf: 'center',
    padding: 20,
    borderRadius: 50,
    marginVertical: 24,
  },
  warningBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 20,
    gap: 10,
  },
  warningText: {
    fontSize: 13,
    fontWeight: '500',
    flex: 1,
  },
  legalText: {
    fontSize: 14,
    lineHeight: 22,
    opacity: 0.9,
  },
  bottomPadding: {
    height: 40,
  },
});
