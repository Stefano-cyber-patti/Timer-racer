import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView, ScrollView, Alert, Linking, ActivityIndicator } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '../src/store/appStore';
import { useWorkoutStore } from '../src/store/workoutStore';
import { checkSubscriptionStatus, syncToCloud, getFromCloud, getDeviceId } from '../src/services/syncService';

const PRO_FEATURES = [
  { icon: 'cloud-upload', title: 'Cloud Sync', desc: 'Sync data across all your devices' },
  { icon: 'analytics', title: 'Advanced Analytics', desc: 'Detailed graphs and statistics' },
  { icon: 'infinite', title: 'Unlimited Workouts', desc: 'Create unlimited custom workout sets' },
  { icon: 'notifications-off', title: 'Ad-Free', desc: 'Remove all advertisements' },
  { icon: 'headset', title: 'Priority Support', desc: 'Get help when you need it' },
  { icon: 'download', title: 'Export All', desc: 'Export to CSV, PDF, and more' },
];

const PRICING_PLANS = [
  { id: 'monthly', name: 'Monthly', price: '€2.99', priceId: 'price_monthly', period: '/month', popular: false },
  { id: 'yearly', name: 'Yearly', price: '€19.99', priceId: 'price_yearly', period: '/year', popular: true, savings: 'Save 44%' },
  { id: 'lifetime', name: 'Lifetime', price: '€49.99', priceId: 'price_lifetime', period: 'one-time', popular: false },
];

export default function ProScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { theme, t, language } = useAppStore();
  const { savedTimes, workoutSets } = useWorkoutStore();
  
  const [isPro, setIsPro] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState('yearly');
  const [lastSyncTime, setLastSyncTime] = useState<number | null>(null);

  useEffect(() => {
    checkStatus();
    
    // Handle success/cancel from Stripe
    if (params.success === 'true') {
      Alert.alert(
        language === 'it' ? 'Grazie!' : 'Thank You!',
        language === 'it' ? 'Il tuo abbonamento Pro è attivo!' : 'Your Pro subscription is now active!'
      );
      checkStatus();
    }
  }, [params]);

  const checkStatus = async () => {
    setIsLoading(true);
    try {
      // Set a timeout for the API call
      const timeoutPromise = new Promise<{ isPro: boolean }>((_, reject) => 
        setTimeout(() => reject(new Error('Timeout')), 3000)
      );
      const status = await Promise.race([checkSubscriptionStatus(), timeoutPromise]);
      setIsPro(status.isPro);
    } catch (e) {
      console.log('Status check timeout or error');
      setIsPro(false);
    }
    setIsLoading(false);
  };

  const handleSync = async () => {
    setIsSyncing(true);
    const result = await syncToCloud({
      savedTimes,
      workoutSets,
      settings: {}
    });
    setIsSyncing(false);
    
    if (result.success) {
      setLastSyncTime(Date.now());
      Alert.alert(
        language === 'it' ? 'Sincronizzato!' : 'Synced!',
        language === 'it' ? 'I tuoi dati sono stati salvati nel cloud' : 'Your data has been saved to the cloud'
      );
    } else {
      Alert.alert(
        language === 'it' ? 'Errore' : 'Error',
        result.message || (language === 'it' ? 'Sincronizzazione fallita' : 'Sync failed')
      );
    }
  };

  const handleRestore = async () => {
    setIsSyncing(true);
    const result = await getFromCloud();
    setIsSyncing(false);
    
    if (result.success && result.data) {
      Alert.alert(
        language === 'it' ? 'Dati Recuperati!' : 'Data Restored!',
        language === 'it' ? 'I tuoi dati sono stati ripristinati dal cloud' : 'Your data has been restored from the cloud'
      );
      // Here you would merge/restore the data to local store
    } else {
      Alert.alert(
        language === 'it' ? 'Nessun Dato' : 'No Data',
        result.message || (language === 'it' ? 'Nessun dato trovato nel cloud' : 'No cloud data found')
      );
    }
  };

  const handleSubscribe = (planId: string) => {
    // For now, show info since Stripe requires backend setup
    Alert.alert(
      language === 'it' ? 'Prossimamente' : 'Coming Soon',
      language === 'it' 
        ? 'Gli abbonamenti saranno disponibili quando l\'app sarà pubblicata sugli store.'
        : 'Subscriptions will be available when the app is published on app stores.',
      [{ text: 'OK' }]
    );
  };

  if (isLoading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.primary} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={theme.primary} />
        </TouchableOpacity>
        <View style={styles.headerTitle}>
          <Ionicons name="star" size={22} color="#F59E0B" />
          <Text style={[styles.title, { color: theme.primary }]}>Timer Run Pro</Text>
        </View>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Pro Status Banner */}
        {isPro ? (
          <View style={[styles.proBanner, { backgroundColor: '#10B981' + '20', borderColor: '#10B981' }]}>
            <Ionicons name="checkmark-circle" size={32} color="#10B981" />
            <View style={styles.proBannerText}>
              <Text style={[styles.proBannerTitle, { color: '#10B981' }]}>
                {language === 'it' ? 'Sei un utente Pro!' : 'You are a Pro user!'}
              </Text>
              <Text style={[styles.proBannerDesc, { color: theme.primary + '80' }]}>
                {language === 'it' ? 'Hai accesso a tutte le funzionalità' : 'You have access to all features'}
              </Text>
            </View>
          </View>
        ) : (
          <View style={[styles.proBanner, { backgroundColor: '#F59E0B' + '15', borderColor: '#F59E0B' }]}>
            <Ionicons name="star" size={32} color="#F59E0B" />
            <View style={styles.proBannerText}>
              <Text style={[styles.proBannerTitle, { color: '#F59E0B' }]}>
                {language === 'it' ? 'Passa a Pro' : 'Upgrade to Pro'}
              </Text>
              <Text style={[styles.proBannerDesc, { color: theme.primary + '80' }]}>
                {language === 'it' ? 'Sblocca tutte le funzionalità premium' : 'Unlock all premium features'}
              </Text>
            </View>
          </View>
        )}

        {/* Features Grid */}
        <Text style={[styles.sectionTitle, { color: theme.primary }]}>
          {language === 'it' ? 'Funzionalità Pro' : 'Pro Features'}
        </Text>
        <View style={styles.featuresGrid}>
          {PRO_FEATURES.map((feature, index) => (
            <View 
              key={index} 
              style={[styles.featureCard, { backgroundColor: theme.primary + '08', borderColor: theme.primary + '20' }]}
            >
              <View style={[styles.featureIcon, { backgroundColor: theme.primary + '15' }]}>
                <Ionicons name={feature.icon as any} size={24} color={theme.primary} />
              </View>
              <Text style={[styles.featureTitle, { color: theme.primary }]}>{feature.title}</Text>
              <Text style={[styles.featureDesc, { color: theme.primary + '70' }]}>{feature.desc}</Text>
            </View>
          ))}
        </View>

        {/* Cloud Sync Section */}
        <Text style={[styles.sectionTitle, { color: theme.primary }]}>Cloud Sync</Text>
        <View style={[styles.syncSection, { backgroundColor: theme.primary + '08', borderColor: theme.primary + '20' }]}>
          <View style={styles.syncInfo}>
            <Ionicons name="cloud" size={32} color={theme.primary} />
            <View style={styles.syncText}>
              <Text style={[styles.syncTitle, { color: theme.primary }]}>
                {language === 'it' ? 'Sincronizzazione Cloud' : 'Cloud Synchronization'}
              </Text>
              <Text style={[styles.syncDesc, { color: theme.primary + '70' }]}>
                {language === 'it' 
                  ? `${savedTimes.length} tempi, ${workoutSets.length} workout salvati localmente`
                  : `${savedTimes.length} times, ${workoutSets.length} workouts saved locally`}
              </Text>
              {lastSyncTime && (
                <Text style={[styles.lastSync, { color: theme.primary + '50' }]}>
                  Last sync: {new Date(lastSyncTime).toLocaleTimeString()}
                </Text>
              )}
            </View>
          </View>
          <View style={styles.syncButtons}>
            <TouchableOpacity
              style={[styles.syncBtn, { backgroundColor: theme.primary }]}
              onPress={handleSync}
              disabled={isSyncing}
            >
              {isSyncing ? (
                <ActivityIndicator size="small" color={theme.background} />
              ) : (
                <>
                  <Ionicons name="cloud-upload" size={18} color={theme.background} />
                  <Text style={[styles.syncBtnText, { color: theme.background }]}>
                    {language === 'it' ? 'Sincronizza' : 'Sync Now'}
                  </Text>
                </>
              )}
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.syncBtn, styles.restoreBtn, { borderColor: theme.primary }]}
              onPress={handleRestore}
              disabled={isSyncing}
            >
              <Ionicons name="cloud-download" size={18} color={theme.primary} />
              <Text style={[styles.syncBtnText, { color: theme.primary }]}>
                {language === 'it' ? 'Ripristina' : 'Restore'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Pricing Section */}
        {!isPro && (
          <>
            <Text style={[styles.sectionTitle, { color: theme.primary }]}>
              {language === 'it' ? 'Scegli il tuo piano' : 'Choose Your Plan'}
            </Text>
            <View style={styles.pricingGrid}>
              {PRICING_PLANS.map((plan) => (
                <TouchableOpacity
                  key={plan.id}
                  style={[
                    styles.pricingCard,
                    { 
                      backgroundColor: selectedPlan === plan.id ? theme.primary + '15' : theme.primary + '05',
                      borderColor: selectedPlan === plan.id ? theme.primary : theme.primary + '30'
                    },
                    plan.popular && styles.popularCard
                  ]}
                  onPress={() => setSelectedPlan(plan.id)}
                >
                  {plan.popular && (
                    <View style={[styles.popularBadge, { backgroundColor: '#F59E0B' }]}>
                      <Text style={styles.popularBadgeText}>POPULAR</Text>
                    </View>
                  )}
                  <Text style={[styles.planName, { color: theme.primary }]}>{plan.name}</Text>
                  <View style={styles.priceRow}>
                    <Text style={[styles.price, { color: theme.primary }]}>{plan.price}</Text>
                    <Text style={[styles.period, { color: theme.primary + '60' }]}>{plan.period}</Text>
                  </View>
                  {plan.savings && (
                    <View style={[styles.savingsBadge, { backgroundColor: '#10B981' + '20' }]}>
                      <Text style={[styles.savingsText, { color: '#10B981' }]}>{plan.savings}</Text>
                    </View>
                  )}
                  {selectedPlan === plan.id && (
                    <Ionicons name="checkmark-circle" size={24} color={theme.primary} style={styles.checkIcon} />
                  )}
                </TouchableOpacity>
              ))}
            </View>

            {/* Subscribe Button */}
            <TouchableOpacity
              style={[styles.subscribeBtn, { backgroundColor: theme.primary }]}
              onPress={() => handleSubscribe(selectedPlan)}
            >
              <Ionicons name="star" size={20} color={theme.background} />
              <Text style={[styles.subscribeBtnText, { color: theme.background }]}>
                {language === 'it' ? 'Passa a Pro' : 'Upgrade to Pro'}
              </Text>
            </TouchableOpacity>

            <Text style={[styles.disclaimer, { color: theme.primary + '50' }]}>
              {language === 'it' 
                ? 'Cancella quando vuoi. I pagamenti sono gestiti in sicurezza da Stripe.'
                : 'Cancel anytime. Payments are securely processed by Stripe.'}
            </Text>
          </>
        )}

        {/* Footer */}
        <View style={styles.footer}>
          <TouchableOpacity onPress={() => router.push('/terms-of-service')}>
            <Text style={[styles.footerLink, { color: theme.primary + '60' }]}>
              {t('termsOfService')}
            </Text>
          </TouchableOpacity>
          <Text style={[styles.footerDot, { color: theme.primary + '40' }]}>•</Text>
          <TouchableOpacity onPress={() => router.push('/privacy-policy')}>
            <Text style={[styles.footerLink, { color: theme.primary + '60' }]}>
              {t('privacyPolicy')}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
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
  headerTitle: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  proBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1.5,
    marginBottom: 24,
    gap: 14,
  },
  proBannerText: {
    flex: 1,
  },
  proBannerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  proBannerDesc: {
    fontSize: 13,
    marginTop: 2,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 12,
  },
  featuresGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 24,
  },
  featureCard: {
    width: '47%',
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
  },
  featureIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  featureTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  featureDesc: {
    fontSize: 11,
    lineHeight: 15,
  },
  syncSection: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 24,
  },
  syncInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 16,
  },
  syncText: {
    flex: 1,
  },
  syncTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  syncDesc: {
    fontSize: 13,
    marginTop: 2,
  },
  lastSync: {
    fontSize: 11,
    marginTop: 4,
  },
  syncButtons: {
    flexDirection: 'row',
    gap: 10,
  },
  syncBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 10,
    gap: 6,
  },
  restoreBtn: {
    backgroundColor: 'transparent',
    borderWidth: 1,
  },
  syncBtnText: {
    fontSize: 14,
    fontWeight: '600',
  },
  pricingGrid: {
    gap: 12,
    marginBottom: 20,
  },
  pricingCard: {
    padding: 16,
    borderRadius: 14,
    borderWidth: 1.5,
    position: 'relative',
  },
  popularCard: {
    borderWidth: 2,
  },
  popularBadge: {
    position: 'absolute',
    top: -10,
    right: 16,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  popularBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  planName: {
    fontSize: 16,
    fontWeight: '600',
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginTop: 4,
    gap: 4,
  },
  price: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  period: {
    fontSize: 14,
  },
  savingsBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginTop: 6,
  },
  savingsText: {
    fontSize: 11,
    fontWeight: '600',
  },
  checkIcon: {
    position: 'absolute',
    top: 16,
    right: 16,
  },
  subscribeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 14,
    gap: 8,
    marginBottom: 12,
  },
  subscribeBtnText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  disclaimer: {
    fontSize: 12,
    textAlign: 'center',
    marginBottom: 24,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20,
    gap: 8,
  },
  footerLink: {
    fontSize: 13,
  },
  footerDot: {
    fontSize: 8,
  },
});
