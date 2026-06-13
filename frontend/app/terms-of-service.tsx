import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '../src/store/appStore';
import { termsOfService } from '../src/data/legalTexts';

export default function TermsOfServiceScreen() {
  const router = useRouter();
  const { theme, t, language } = useAppStore();

  // Use Italian text if Italian is selected, otherwise English
  const content = language === 'it' ? termsOfService.it : termsOfService.en;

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
          {t('termsOfService')}
        </Text>
        
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={[styles.iconContainer, { backgroundColor: theme.primary + '15' }]}>
          <Ionicons name="document-text" size={48} color={theme.primary} />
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
  legalText: {
    fontSize: 14,
    lineHeight: 22,
    opacity: 0.9,
  },
  bottomPadding: {
    height: 40,
  },
});
