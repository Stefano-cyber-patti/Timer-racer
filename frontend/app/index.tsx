import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView, ScrollView, ActivityIndicator, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '../src/store/appStore';
import { useWorkoutStore } from '../src/store/workoutStore';
import { LanguageSelector } from '../src/components/LanguageSelector';
import { Logo } from '../src/components/Logo';
import { GDPRConsentModal } from '../src/components/GDPRConsentModal';
import { ModeSelector } from '../src/components/ModeSelector';
import { ClockDisplay } from '../src/components/ClockDisplay';
import { FlashlightButton } from '../src/components/FlashlightButton';
import { AdBanner } from '../src/components/AdBanner';
import { Greeting } from '../src/components/Greeting';
import { GlobalSearchBar } from '../src/components/GlobalSearchBar';
import { FirstLaunchLanguageModal } from '../src/components/FirstLaunchLanguageModal';

const USE_CASES = [
  { icon: 'fitness', color: '#F97316', key: 'improveWorkout' },
  { icon: 'restaurant', color: '#10B981', key: 'improveKitchen' },
  { icon: 'book', color: '#8B5CF6', key: 'improveStudy' },
];

export default function HomeScreen() {
  const router = useRouter();
  const { theme, t, isLoading, loadSettings, isFirstLaunch, gdprConsent, setGdprConsent, setHasSeenOnboarding, mode, language, showLanguageSelector, setShowLanguageSelector, favoriteLanguage } = useAppStore();
  const { loadWorkoutData, savedTimes, workoutSets } = useWorkoutStore();
  
  const [showGDPR, setShowGDPR] = useState(false);
  const [showLanguageModal, setShowLanguageModal] = useState(false);
  const [currentUseCase, setCurrentUseCase] = useState(0);

  useEffect(() => {
    loadSettings();
    loadWorkoutData();
  }, []);

  // Rotate use cases
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentUseCase(prev => (prev + 1) % USE_CASES.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  // Handle ATT and GDPR on first launch
  useEffect(() => {
    const handleFirstLaunch = async () => {
      if (!isLoading && isFirstLaunch) {        
        // Show Language selector if no favorite is set
        if (!favoriteLanguage && showLanguageSelector) {
          setShowLanguageModal(true);
        }
        
        // Show GDPR if not consented
        if (gdprConsent === null) {
          setShowGDPR(true);
        }
        
        setHasSeenOnboarding(true);
      }
    };
    
    handleFirstLaunch();
  }, [isLoading, isFirstLaunch, gdprConsent, showLanguageSelector, favoriteLanguage]);

  // Show language modal when showLanguageSelector flag is set
  useEffect(() => {
    if (showLanguageSelector && !favoriteLanguage && !isLoading) {
      setShowLanguageModal(true);
    }
  }, [showLanguageSelector, favoriteLanguage, isLoading]);

  const handleGDPRConsent = (accepted: boolean) => {
    setGdprConsent(accepted);
    setShowGDPR(false);
  };

  if (isLoading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  const useCase = USE_CASES[currentUseCase];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.logoContainer}>
          <Logo size={36} showBackground={false} />
          <Text style={[styles.appTitle, { color: theme.primary }]}>
            {t('appName')}
          </Text>
        </View>
        <View style={styles.headerRight}>
          <ClockDisplay compact />
          <FlashlightButton />
          <ModeSelector />
          <TouchableOpacity
            style={[styles.iconButton, { borderColor: theme.primary }]}
            onPress={() => router.push('/history')}
          >
            <Ionicons name="time-outline" size={20} color={theme.primary} />
            {savedTimes.length > 0 && (
              <View style={[styles.badge, { backgroundColor: theme.primary }]}>
                <Text style={[styles.badgeText, { color: theme.background }]}>
                  {savedTimes.length > 99 ? '99+' : savedTimes.length}
                </Text>
              </View>
            )}
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.iconButton, { borderColor: theme.primary }]}
            onPress={() => router.push('/settings')}
          >
            <Ionicons name="settings-outline" size={20} color={theme.primary} />
          </TouchableOpacity>
          <LanguageSelector />
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Global Search Bar */}
        <GlobalSearchBar />

        {/* Greeting */}
        <View style={styles.greetingSection}>
          <Greeting />
        </View>

        {/* Welcome Section with rotating use case */}
        <View style={[styles.welcomeSection, { backgroundColor: useCase.color + '15', borderColor: useCase.color + '40' }]}>
          <View style={[styles.welcomeIcon, { backgroundColor: useCase.color + '25' }]}>
            <Ionicons name={useCase.icon as any} size={32} color={useCase.color} />
          </View>
          <Text style={[styles.welcomeTitle, { color: theme.primary }]}>
            {t(useCase.key as any) || useCase.key}
          </Text>
          <Text style={[styles.welcomeSubtitle, { color: theme.primary + '80' }]}>
            {t('welcomeMessage') || 'Your personal timing companion'}
          </Text>
          <View style={styles.dots}>
            {USE_CASES.map((_, index) => (
              <View
                key={index}
                style={[
                  styles.dot,
                  { backgroundColor: index === currentUseCase ? useCase.color : theme.primary + '30' }
                ]}
              />
            ))}
          </View>
        </View>

        {/* Timer Cards */}
        <View style={styles.cardsGrid}>
          {/* Standard Timer Card */}
          <TouchableOpacity
            style={[styles.timerCard, { backgroundColor: '#3B82F6' + '20', borderColor: '#3B82F6' }]}
            onPress={() => router.push('/standard-timer')}
            activeOpacity={0.8}
          >
            <View style={[styles.cardIcon, { backgroundColor: '#3B82F6' + '30' }]}>
              <Ionicons name="time-outline" size={32} color="#3B82F6" />
            </View>
            <Text style={[styles.cardTitle, { color: theme.primary }]}>
              {t('standardTimer')}
            </Text>
            <Text style={[styles.cardDescription, { color: theme.primary + '70' }]}>
              H : M : S
            </Text>
          </TouchableOpacity>

          {/* Runner Timer Card */}
          <TouchableOpacity
            style={[styles.timerCard, { backgroundColor: '#10B981' + '20', borderColor: '#10B981' }]}
            onPress={() => router.push('/runner-timer')}
            activeOpacity={0.8}
          >
            <View style={[styles.cardIcon, { backgroundColor: '#10B981' + '30' }]}>
              <Ionicons name="fitness-outline" size={32} color="#10B981" />
            </View>
            <Text style={[styles.cardTitle, { color: theme.primary }]}>
              {t('runnerTimer')}
            </Text>
            <Text style={[styles.cardDescription, { color: theme.primary + '70' }]}>
              H : M : S . MS
            </Text>
          </TouchableOpacity>
        </View>

        {/* Workout Sets Card - Full Width */}
        <TouchableOpacity
          style={[styles.workoutCard, { backgroundColor: '#F97316' + '15', borderColor: '#F97316' }]}
          onPress={() => router.push('/workout')}
          activeOpacity={0.8}
        >
          <View style={[styles.workoutIcon, { backgroundColor: '#F97316' + '25' }]}>
            <Ionicons name="barbell-outline" size={36} color="#F97316" />
          </View>
          <View style={styles.workoutText}>
            <Text style={[styles.workoutTitle, { color: theme.primary }]}>
              Workout Sets
            </Text>
            <Text style={[styles.workoutDescription, { color: theme.primary + '70' }]}>
              HIIT, Tabata, Pomodoro & custom intervals
            </Text>
            {workoutSets.length > 0 && (
              <Text style={[styles.workoutMeta, { color: '#F97316' }]}>
                {workoutSets.length} workout{workoutSets.length > 1 ? 's' : ''} saved
              </Text>
            )}
          </View>
          <Ionicons name="chevron-forward" size={24} color="#F97316" />
        </TouchableOpacity>

        {/* Multiple Timers Card - NEW */}
        <TouchableOpacity
          style={[styles.workoutCard, { backgroundColor: '#6366F1' + '15', borderColor: '#6366F1' }]}
          onPress={() => router.push('/multiple-timers')}
          activeOpacity={0.8}
        >
          <View style={[styles.workoutIcon, { backgroundColor: '#6366F1' + '25' }]}>
            <Ionicons name="layers-outline" size={36} color="#6366F1" />
          </View>
          <View style={styles.workoutText}>
            <View style={styles.proTitleRow}>
              <Text style={[styles.workoutTitle, { color: theme.primary }]}>
                {language === 'it' ? 'Timer Multipli' : 'Multiple Timers'}
              </Text>
              <View style={[styles.proBadge, { backgroundColor: '#6366F1' }]}>
                <Text style={[styles.proBadgeText, { color: '#fff' }]}>NEW</Text>
              </View>
            </View>
            <Text style={[styles.workoutDescription, { color: theme.primary + '70' }]}>
              {language === 'it' ? '2+ timer/cronometri simultanei' : '2+ simultaneous timers/stopwatches'}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={24} color="#6366F1" />
        </TouchableOpacity>

        {/* To Cook Card */}
        <TouchableOpacity
          style={[styles.workoutCard, { backgroundColor: '#10B981' + '15', borderColor: '#10B981' }]}
          onPress={() => router.push('/cooking')}
          activeOpacity={0.8}
        >
          <View style={[styles.workoutIcon, { backgroundColor: '#10B981' + '25' }]}>
            <Ionicons name="restaurant-outline" size={36} color="#10B981" />
          </View>
          <View style={styles.workoutText}>
            <Text style={[styles.workoutTitle, { color: theme.primary }]}>
              To Cook
            </Text>
            <Text style={[styles.workoutDescription, { color: theme.primary + '70' }]}>
              {language === 'it' ? '50+ piatti famosi, pasta, uova, carne' : '50+ famous dishes, pasta, eggs, meat'}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={24} color="#10B981" />
        </TouchableOpacity>

        {/* Multi Timer Kitchen */}
        <TouchableOpacity
          style={[styles.workoutCard, { backgroundColor: '#EC4899' + '15', borderColor: '#EC4899' }]}
          onPress={() => router.push('/multi-timer')}
          activeOpacity={0.8}
        >
          <View style={[styles.workoutIcon, { backgroundColor: '#EC4899' + '25' }]}>
            <Ionicons name="grid-outline" size={36} color="#EC4899" />
          </View>
          <View style={styles.workoutText}>
            <View style={styles.proTitleRow}>
              <Text style={[styles.workoutTitle, { color: theme.primary }]}>
                {language === 'it' ? 'Multi Timer Cucina' : 'Kitchen Multi Timer'}
              </Text>
              <View style={[styles.proBadge, { backgroundColor: '#EC4899' }]}>
                <Text style={[styles.proBadgeText, { color: '#fff' }]}>NEW</Text>
              </View>
            </View>
            <Text style={[styles.workoutDescription, { color: theme.primary + '70' }]}>
              {language === 'it' ? 'Pasta + sugo + verdure insieme' : 'Pasta + sauce + veggies together'}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={24} color="#EC4899" />
        </TouchableOpacity>

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <Text style={[styles.sectionTitle, { color: theme.primary }]}>Quick Actions</Text>
          <View style={styles.actionsRow}>
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: '#F97316' + '15', borderColor: '#F97316' + '40' }]}
              onPress={() => router.push('/alarm')}
            >
              <Ionicons name="alarm-outline" size={22} color="#F97316" />
              <Text style={[styles.actionText, { color: theme.primary }]}>
                {language === 'it' ? 'Sveglia' : 'Alarm'}
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: theme.primary + '10', borderColor: theme.primary + '30' }]}
              onPress={() => router.push('/full-history')}
            >
              <Ionicons name="time-outline" size={22} color={theme.primary} />
              <Text style={[styles.actionText, { color: theme.primary }]}>
                {language === 'it' ? 'Cronologia' : 'History'}
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: theme.primary + '10', borderColor: theme.primary + '30' }]}
              onPress={() => router.push('/settings')}
            >
              <Ionicons name="options-outline" size={22} color={theme.primary} />
              <Text style={[styles.actionText, { color: theme.primary }]}>{t('settings')}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Weather Pro Card */}
        <TouchableOpacity
          style={[styles.weatherProCard, { backgroundColor: '#3B82F6' + '15', borderColor: '#3B82F6' }]}
          onPress={() => router.push('/weather-pro')}
          activeOpacity={0.8}
        >
          <View style={[styles.workoutIcon, { backgroundColor: '#3B82F6' + '25' }]}>
            <Ionicons name="partly-sunny-outline" size={32} color="#3B82F6" />
          </View>
          <View style={styles.workoutText}>
            <View style={styles.proTitleRow}>
              <Text style={[styles.workoutTitle, { color: theme.primary }]}>
                {language === 'it' ? 'Meteo & Consigli' : 'Weather & Suggestions'}
              </Text>
              <View style={[styles.proBadge, { backgroundColor: '#3B82F6' }]}>
                <Text style={[styles.proBadgeText, { color: '#fff' }]}>PRO</Text>
              </View>
            </View>
            <Text style={[styles.workoutDescription, { color: theme.primary + '70' }]}>
              {language === 'it' ? 'Attività e piatti in base al meteo' : 'Activities & dishes based on weather'}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={24} color="#3B82F6" />
        </TouchableOpacity>

        {/* Store Card - NEW */}
        <TouchableOpacity
          style={[styles.weatherProCard, { backgroundColor: '#EC4899' + '15', borderColor: '#EC4899' }]}
          onPress={() => router.push('/store')}
          activeOpacity={0.8}
        >
          <View style={[styles.workoutIcon, { backgroundColor: '#EC4899' + '25' }]}>
            <Ionicons name="storefront-outline" size={32} color="#EC4899" />
          </View>
          <View style={styles.workoutText}>
            <View style={styles.proTitleRow}>
              <Text style={[styles.workoutTitle, { color: theme.primary }]}>
                {language === 'it' ? 'Store - Planner PDF' : 'Store - PDF Planners'}
              </Text>
              <View style={[styles.proBadge, { backgroundColor: '#EC4899' }]}>
                <Text style={[styles.proBadgeText, { color: '#fff' }]}>€0.99</Text>
              </View>
            </View>
            <Text style={[styles.workoutDescription, { color: theme.primary + '70' }]}>
              {language === 'it' ? '26 planner workout in 3 lingue' : '26 workout planners in 3 languages'}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={24} color="#EC4899" />
        </TouchableOpacity>

        {/* Running Stats Card - NEW */}
        <TouchableOpacity
          style={[styles.weatherProCard, { backgroundColor: '#FFD700' + '15', borderColor: '#FFD700' }]}
          onPress={() => router.push('/running-stats')}
          activeOpacity={0.8}
        >
          <View style={[styles.workoutIcon, { backgroundColor: '#FFD700' + '25' }]}>
            <Ionicons name="trophy-outline" size={32} color="#B8860B" />
          </View>
          <View style={styles.workoutText}>
            <View style={styles.proTitleRow}>
              <Text style={[styles.workoutTitle, { color: theme.primary }]}>
                {language === 'it' ? 'Record & Statistiche' : 'Records & Stats'}
              </Text>
              <View style={[styles.proBadge, { backgroundColor: '#FFD700' }]}>
                <Text style={[styles.proBadgeText, { color: '#000' }]}>NEW</Text>
              </View>
            </View>
            <Text style={[styles.workoutDescription, { color: theme.primary + '70' }]}>
              {language === 'it' ? 'Record mondiali, tempi fitness, calorie' : 'World records, fitness times, calories'}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={24} color="#B8860B" />
        </TouchableOpacity>

        {/* Weekly Stats Card - NEW */}
        <TouchableOpacity
          style={[styles.weatherProCard, { backgroundColor: '#8B5CF6' + '15', borderColor: '#8B5CF6' }]}
          onPress={() => router.push('/weekly-stats')}
          activeOpacity={0.8}
        >
          <View style={[styles.workoutIcon, { backgroundColor: '#8B5CF6' + '25' }]}>
            <Ionicons name="bar-chart-outline" size={32} color="#8B5CF6" />
          </View>
          <View style={styles.workoutText}>
            <View style={styles.proTitleRow}>
              <Text style={[styles.workoutTitle, { color: theme.primary }]}>
                {language === 'it' ? 'Statistiche Settimanali' : 'Weekly Stats'}
              </Text>
              <View style={[styles.proBadge, { backgroundColor: '#8B5CF6' }]}>
                <Text style={[styles.proBadgeText, { color: '#fff' }]}>NEW</Text>
              </View>
            </View>
            <Text style={[styles.workoutDescription, { color: theme.primary + '70' }]}>
              {language === 'it' ? 'Grafici e progressi settimanali' : 'Weekly charts and progress'}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={24} color="#8B5CF6" />
        </TouchableOpacity>

        {/* Pro Features Card */}
        <TouchableOpacity
          style={[styles.proCard, { backgroundColor: theme.primary + '08', borderColor: theme.primary + '30' }]}
          onPress={() => router.push('/pro')}
          activeOpacity={0.8}
        >
          <View style={[styles.proIcon, { backgroundColor: theme.primary + '15' }]}>
            <Ionicons name="star" size={28} color={theme.primary} />
          </View>
          <View style={styles.proText}>
            <View style={styles.proTitleRow}>
              <Text style={[styles.proTitle, { color: theme.primary }]}>
                {t('proFeatures')}
              </Text>
              <View style={[styles.proBadge, { backgroundColor: theme.primary }]}>
                <Text style={[styles.proBadgeText, { color: theme.background }]}>PRO</Text>
              </View>
            </View>
            <Text style={[styles.proDescription, { color: theme.primary + '60' }]}>
              {t('graphs')} • {t('categories')} • Cloud Sync
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={22} color={theme.primary + '50'} />
        </TouchableOpacity>

        {/* Ad Banner */}
        <AdBanner />
      </ScrollView>

      {/* GDPR Consent Modal */}
      <GDPRConsentModal
        visible={showGDPR}
        onConsent={handleGDPRConsent}
      />

      {/* First Launch Language Modal */}
      <FirstLaunchLanguageModal
        visible={showLanguageModal}
        onClose={() => {
          setShowLanguageModal(false);
          setShowLanguageSelector(false);
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  appTitle: {
    fontSize: 22,
    fontWeight: 'bold',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconButton: {
    padding: 8,
    borderRadius: 20,
    borderWidth: 1,
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: 'bold',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  greetingSection: {
    paddingVertical: 8,
    marginBottom: 8,
  },
  welcomeSection: {
    alignItems: 'center',
    padding: 24,
    borderRadius: 20,
    borderWidth: 1,
    marginBottom: 16,
  },
  welcomeIcon: {
    width: 64,
    height: 64,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  welcomeTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 4,
    textAlign: 'center',
  },
  welcomeSubtitle: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 12,
  },
  dots: {
    flexDirection: 'row',
    gap: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  cardsGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  timerCard: {
    flex: 1,
    padding: 20,
    borderRadius: 20,
    borderWidth: 1.5,
    alignItems: 'center',
  },
  cardIcon: {
    width: 60,
    height: 60,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    marginBottom: 4,
    textAlign: 'center',
  },
  cardDescription: {
    fontSize: 12,
  },
  workoutCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 18,
    borderRadius: 20,
    borderWidth: 1.5,
    marginBottom: 20,
    gap: 14,
  },
  workoutIcon: {
    width: 64,
    height: 64,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  workoutText: {
    flex: 1,
  },
  workoutTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  workoutDescription: {
    fontSize: 13,
  },
  workoutMeta: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 4,
  },
  quickActions: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    opacity: 0.8,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  actionButton: {
    flex: 1,
    alignItems: 'center',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    gap: 6,
  },
  actionText: {
    fontSize: 12,
    fontWeight: '600',
  },
  weatherProCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 18,
    borderRadius: 20,
    borderWidth: 1.5,
    marginBottom: 16,
    gap: 14,
  },
  proCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderStyle: 'dashed',
    marginBottom: 16,
    gap: 12,
  },
  proIcon: {
    width: 50,
    height: 50,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  proText: {
    flex: 1,
  },
  proTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  proTitle: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  proBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  proBadgeText: {
    fontSize: 10,
    fontWeight: 'bold',
  },
  proDescription: {
    fontSize: 12,
  },
  adBanner: {
    padding: 20,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    marginBottom: 30,
  },
  adText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  adSubtext: {
    fontSize: 10,
    marginTop: 2,
  },
});
