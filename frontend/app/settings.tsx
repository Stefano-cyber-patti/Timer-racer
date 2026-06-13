import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView, ScrollView, Switch, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore, ringtones } from '../src/store/appStore';
import { useWorkoutStore } from '../src/store/workoutStore';
import { LanguageDropdown } from '../src/components/LanguageDropdown';
import { ThemeSelector } from '../src/components/ThemeSelector';
import { ModeSelector } from '../src/components/ModeSelector';
import { Logo } from '../src/components/Logo';
import { DeleteAccountModal } from '../src/components/DeleteAccountModal';
import { GDPRConsentModal } from '../src/components/GDPRConsentModal';
import { playRingtone } from '../src/utils/soundPlayer';

export default function SettingsScreen() {
  const router = useRouter();
  const { theme, t, soundEnabled, setSoundEnabled, selectedRingtone, gdprConsent, setGdprConsent, mode, language } = useAppStore();
  const { alertSettings, setAlertSettings, keepScreenAwake, setKeepScreenAwake } = useWorkoutStore();
  
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showGDPRModal, setShowGDPRModal] = useState(false);

  const handleTestSound = async () => {
    await playRingtone(selectedRingtone, true);
  };

  const handleAccountDeleted = () => {
    setShowDeleteModal(false);
    router.replace('/');
  };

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
          {t('settings')}
        </Text>
        
        <View style={styles.headerRight}>
          <ModeSelector />
          <ThemeSelector />
          <LanguageDropdown compact />
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* App Info */}
        <View style={[styles.appInfo, { borderColor: theme.primary + '30' }]}>
          <Logo size={80} />
          <Text style={[styles.appName, { color: theme.primary }]}>Timer Run</Text>
          <Text style={[styles.version, { color: theme.primary + '80' }]}>{t('version')} 3.2.0</Text>
          <View style={[styles.modeBadge, { backgroundColor: theme.primary + '20' }]}>
            <Ionicons 
              name={mode === 'light' ? 'sunny' : mode === 'dark' ? 'moon' : 'phone-portrait'} 
              size={14} 
              color={theme.primary} 
            />
            <Text style={[styles.modeBadgeText, { color: theme.primary }]}>
              {t(mode === 'light' ? 'lightMode' : mode === 'dark' ? 'darkMode' : 'systemMode') || mode}
            </Text>
          </View>
        </View>

        {/* Audio Settings Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.primary }]}>
            {t('audioSettings')}
          </Text>
          
          {/* Sound Toggle */}
          <View style={[styles.settingRow, { borderColor: theme.primary + '20' }]}>
            <View style={styles.settingLeft}>
              <Ionicons 
                name={soundEnabled ? "volume-high-outline" : "volume-mute-outline"} 
                size={24} 
                color={theme.primary} 
              />
              <Text style={[styles.settingLabel, { color: theme.primary }]}>
                {t('sound')}
              </Text>
            </View>
            <Switch
              value={soundEnabled}
              onValueChange={setSoundEnabled}
              trackColor={{ false: theme.primary + '30', true: theme.primary + '60' }}
              thumbColor={soundEnabled ? theme.primary : theme.primary + '50'}
            />
          </View>

          {/* Ringtone Selection */}
          <TouchableOpacity
            style={[styles.settingRow, { borderColor: theme.primary + '20' }]}
            onPress={() => router.push('/ringtones')}
          >
            <View style={styles.settingLeft}>
              <Ionicons name="musical-notes-outline" size={24} color={theme.primary} />
              <View>
                <Text style={[styles.settingLabel, { color: theme.primary }]}>
                  {t('ringtone')}
                </Text>
                <Text style={[styles.settingValue, { color: theme.primary + '60' }]}>
                  {selectedRingtone.name}
                </Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color={theme.primary + '60'} />
          </TouchableOpacity>

          {/* Test Sound */}
          <TouchableOpacity
            style={[styles.testButton, { backgroundColor: theme.primary + '15', borderColor: theme.primary + '40' }]}
            onPress={handleTestSound}
            disabled={!soundEnabled}
          >
            <Ionicons name="play" size={18} color={soundEnabled ? theme.primary : theme.primary + '40'} />
            <Text style={[styles.testText, { color: soundEnabled ? theme.primary : theme.primary + '40' }]}>
              {t('testSound')}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Alert Settings */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.primary }]}>
            Alert Settings
          </Text>
          
          <View style={[styles.settingRow, { borderColor: theme.primary + '20' }]}>
            <View style={styles.settingLeft}>
              <Ionicons name="notifications-outline" size={24} color={theme.primary} />
              <Text style={[styles.settingLabel, { color: theme.primary }]}>
                Enable Alerts
              </Text>
            </View>
            <Switch
              value={alertSettings.enabled}
              onValueChange={(value) => setAlertSettings({ enabled: value })}
              trackColor={{ false: theme.primary + '30', true: theme.primary + '60' }}
              thumbColor={alertSettings.enabled ? theme.primary : theme.primary + '50'}
            />
          </View>

          <View style={[styles.settingRow, { borderColor: theme.primary + '20' }]}>
            <View style={styles.settingLeft}>
              <Ionicons name="play-circle-outline" size={24} color={theme.primary} />
              <View>
                <Text style={[styles.settingLabel, { color: theme.primary }]}>
                  Alert on Timer Start
                </Text>
                <Text style={[styles.settingHint, { color: theme.primary + '50' }]}>
                  Sound/vibrate when timer begins
                </Text>
              </View>
            </View>
            <Switch
              value={alertSettings.alertOnStart}
              onValueChange={(value) => setAlertSettings({ alertOnStart: value })}
              trackColor={{ false: theme.primary + '30', true: theme.primary + '60' }}
              thumbColor={alertSettings.alertOnStart ? theme.primary : theme.primary + '50'}
              disabled={!alertSettings.enabled}
            />
          </View>

          <View style={[styles.settingRow, { borderColor: theme.primary + '20' }]}>
            <View style={styles.settingLeft}>
              <Ionicons name="volume-medium-outline" size={24} color={theme.primary} />
              <Text style={[styles.settingLabel, { color: theme.primary }]}>
                Alert Sound
              </Text>
            </View>
            <Switch
              value={alertSettings.sound}
              onValueChange={(value) => setAlertSettings({ sound: value })}
              trackColor={{ false: theme.primary + '30', true: theme.primary + '60' }}
              thumbColor={alertSettings.sound ? theme.primary : theme.primary + '50'}
              disabled={!alertSettings.enabled}
            />
          </View>

          <View style={[styles.settingRow, { borderColor: theme.primary + '20' }]}>
            <View style={styles.settingLeft}>
              <Ionicons name="phone-portrait-outline" size={24} color={theme.primary} />
              <Text style={[styles.settingLabel, { color: theme.primary }]}>
                Alert Vibration
              </Text>
            </View>
            <Switch
              value={alertSettings.vibration}
              onValueChange={(value) => setAlertSettings({ vibration: value })}
              trackColor={{ false: theme.primary + '30', true: theme.primary + '60' }}
              thumbColor={alertSettings.vibration ? theme.primary : theme.primary + '50'}
              disabled={!alertSettings.enabled}
            />
          </View>

          {/* Vibration Pattern */}
          {alertSettings.vibration && (
            <View style={[styles.vibrationRow, { backgroundColor: theme.primary + '08' }]}>
              <Text style={[styles.vibrationLabel, { color: theme.primary }]}>
                Vibration Pattern
              </Text>
              <View style={styles.vibrationButtons}>
                {(['short', 'medium', 'long', 'pulse'] as const).map((pattern) => (
                  <TouchableOpacity
                    key={pattern}
                    style={[
                      styles.vibrationBtn,
                      { borderColor: theme.primary + '40' },
                      alertSettings.vibrationPattern === pattern && { backgroundColor: theme.primary, borderColor: theme.primary }
                    ]}
                    onPress={() => setAlertSettings({ vibrationPattern: pattern })}
                  >
                    <Text style={[
                      styles.vibrationBtnText,
                      { color: alertSettings.vibrationPattern === pattern ? theme.background : theme.primary }
                    ]}>
                      {pattern.charAt(0).toUpperCase() + pattern.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          {/* Vibration Intensity */}
          {alertSettings.vibration && (
            <View style={[styles.vibrationRow, { backgroundColor: theme.primary + '08', marginTop: 8 }]}>
              <Text style={[styles.vibrationLabel, { color: theme.primary }]}>
                Vibration Intensity
              </Text>
              <View style={styles.vibrationButtons}>
                {(['low', 'medium', 'high'] as const).map((intensity) => (
                  <TouchableOpacity
                    key={intensity}
                    style={[
                      styles.intensityBtn,
                      { borderColor: theme.primary + '40' },
                      alertSettings.vibrationIntensity === intensity && { backgroundColor: theme.primary, borderColor: theme.primary }
                    ]}
                    onPress={() => setAlertSettings({ vibrationIntensity: intensity })}
                  >
                    <Ionicons 
                      name={intensity === 'low' ? 'remove' : intensity === 'medium' ? 'reorder-two' : 'reorder-four'} 
                      size={16} 
                      color={alertSettings.vibrationIntensity === intensity ? theme.background : theme.primary} 
                    />
                    <Text style={[
                      styles.vibrationBtnText,
                      { color: alertSettings.vibrationIntensity === intensity ? theme.background : theme.primary }
                    ]}>
                      {intensity.charAt(0).toUpperCase() + intensity.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          {/* Flashlight Settings */}
          <View style={[styles.vibrationRow, { backgroundColor: '#FCD34D20', marginTop: 12 }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
              <Ionicons name="flashlight" size={20} color="#F59E0B" />
              <Text style={[styles.vibrationLabel, { color: '#B45309', marginLeft: 8, marginBottom: 0 }]}>
                {language === 'it' ? 'Torcia Automatica' : 'Auto Flashlight'}
              </Text>
            </View>
            
            <View style={[styles.settingRow, { borderColor: '#F59E0B30', marginBottom: 8, paddingVertical: 8 }]}>
              <View style={styles.settingLeft}>
                <Text style={[styles.settingLabel, { color: '#B45309', fontSize: 13 }]}>
                  {language === 'it' ? 'Lampeggia a fine timer' : 'Flash on timer end'}
                </Text>
              </View>
              <Switch
                value={alertSettings.flashlightOnEnd}
                onValueChange={(value) => setAlertSettings({ flashlightOnEnd: value })}
                trackColor={{ false: '#F59E0B30', true: '#F59E0B60' }}
                thumbColor={alertSettings.flashlightOnEnd ? '#F59E0B' : '#F59E0B50'}
              />
            </View>

            <View style={[styles.settingRow, { borderColor: '#F59E0B30', paddingVertical: 8 }]}>
              <View style={styles.settingLeft}>
                <Ionicons name="restaurant" size={16} color="#B45309" style={{ marginRight: 8 }} />
                <Text style={[styles.settingLabel, { color: '#B45309', fontSize: 13 }]}>
                  {language === 'it' ? 'Lampeggia per cottura' : 'Flash for cooking'}
                </Text>
              </View>
              <Switch
                value={alertSettings.flashlightOnCooking}
                onValueChange={(value) => setAlertSettings({ flashlightOnCooking: value })}
                trackColor={{ false: '#F59E0B30', true: '#F59E0B60' }}
                thumbColor={alertSettings.flashlightOnCooking ? '#F59E0B' : '#F59E0B50'}
              />
            </View>
          </View>

          <View style={[styles.alertTimeRow, { backgroundColor: theme.primary + '08' }]}>
            <Text style={[styles.alertTimeLabel, { color: theme.primary }]}>
              Alert {alertSettings.alertTime}s before end
            </Text>
            <View style={styles.alertTimeButtons}>
              {[5, 10, 15, 30].map((time) => (
                <TouchableOpacity
                  key={time}
                  style={[
                    styles.alertTimeBtn,
                    { borderColor: theme.primary + '40' },
                    alertSettings.alertTime === time && { backgroundColor: theme.primary, borderColor: theme.primary }
                  ]}
                  onPress={() => setAlertSettings({ alertTime: time })}
                >
                  <Text style={[
                    styles.alertTimeBtnText,
                    { color: alertSettings.alertTime === time ? theme.background : theme.primary }
                  ]}>
                    {time}s
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        {/* Voice Coach Settings */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.primary }]}>
            {language === 'it' ? 'Voice Coach' : 'Voice Coach'}
          </Text>

          <View style={[styles.settingRow, { borderColor: theme.primary + '20' }]}>
            <View style={styles.settingLeft}>
              <Ionicons name="mic-outline" size={24} color={theme.primary} />
              <View>
                <Text style={[styles.settingLabel, { color: theme.primary }]}>
                  {language === 'it' ? 'Abilita Voice Coach' : 'Enable Voice Coach'}
                </Text>
                <Text style={[styles.settingHint, { color: theme.primary + '50' }]}>
                  {language === 'it' ? 'Annunci vocali durante il timer' : 'Voice announcements during timer'}
                </Text>
              </View>
            </View>
            <Switch
              value={alertSettings.voiceCoachEnabled}
              onValueChange={(value) => setAlertSettings({ voiceCoachEnabled: value })}
              trackColor={{ false: theme.primary + '30', true: theme.primary + '60' }}
              thumbColor={alertSettings.voiceCoachEnabled ? theme.primary : theme.primary + '50'}
            />
          </View>

          {alertSettings.voiceCoachEnabled && (
            <View style={[styles.voiceCoachOptions, { backgroundColor: theme.primary + '08' }]}>
              <View style={styles.voiceOption}>
                <Text style={[styles.voiceOptionText, { color: theme.primary }]}>
                  {language === 'it' ? 'Annuncia inizio' : 'Announce start'}
                </Text>
                <Switch
                  value={alertSettings.voiceAnnounceStart}
                  onValueChange={(value) => setAlertSettings({ voiceAnnounceStart: value })}
                  trackColor={{ false: theme.primary + '30', true: theme.primary + '60' }}
                  thumbColor={alertSettings.voiceAnnounceStart ? theme.primary : theme.primary + '50'}
                />
              </View>
              <View style={styles.voiceOption}>
                <Text style={[styles.voiceOptionText, { color: theme.primary }]}>
                  {language === 'it' ? 'Annuncia metà tempo' : 'Announce halfway'}
                </Text>
                <Switch
                  value={alertSettings.voiceAnnounceHalfway}
                  onValueChange={(value) => setAlertSettings({ voiceAnnounceHalfway: value })}
                  trackColor={{ false: theme.primary + '30', true: theme.primary + '60' }}
                  thumbColor={alertSettings.voiceAnnounceHalfway ? theme.primary : theme.primary + '50'}
                />
              </View>
              <View style={styles.voiceOption}>
                <Text style={[styles.voiceOptionText, { color: theme.primary }]}>
                  {language === 'it' ? 'Annuncia 30 secondi' : 'Announce 30 seconds'}
                </Text>
                <Switch
                  value={alertSettings.voiceAnnounceLast30}
                  onValueChange={(value) => setAlertSettings({ voiceAnnounceLast30: value })}
                  trackColor={{ false: theme.primary + '30', true: theme.primary + '60' }}
                  thumbColor={alertSettings.voiceAnnounceLast30 ? theme.primary : theme.primary + '50'}
                />
              </View>
              <View style={styles.voiceOption}>
                <Text style={[styles.voiceOptionText, { color: theme.primary }]}>
                  {language === 'it' ? 'Countdown finale (5,4,3,2,1)' : 'Final countdown (5,4,3,2,1)'}
                </Text>
                <Switch
                  value={alertSettings.voiceAnnounceCountdown}
                  onValueChange={(value) => setAlertSettings({ voiceAnnounceCountdown: value })}
                  trackColor={{ false: theme.primary + '30', true: theme.primary + '60' }}
                  thumbColor={alertSettings.voiceAnnounceCountdown ? theme.primary : theme.primary + '50'}
                />
              </View>
              <View style={styles.voiceOption}>
                <Text style={[styles.voiceOptionText, { color: theme.primary }]}>
                  {language === 'it' ? 'Annuncia fine' : 'Announce end'}
                </Text>
                <Switch
                  value={alertSettings.voiceAnnounceEnd}
                  onValueChange={(value) => setAlertSettings({ voiceAnnounceEnd: value })}
                  trackColor={{ false: theme.primary + '30', true: theme.primary + '60' }}
                  thumbColor={alertSettings.voiceAnnounceEnd ? theme.primary : theme.primary + '50'}
                />
              </View>
            </View>
          )}
        </View>

        {/* Display Settings */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.primary }]}>
            Display
          </Text>
          
          <View style={[styles.settingRow, { borderColor: theme.primary + '20' }]}>
            <View style={styles.settingLeft}>
              <Ionicons name="sunny-outline" size={24} color={theme.primary} />
              <View>
                <Text style={[styles.settingLabel, { color: theme.primary }]}>
                  Keep Screen Awake
                </Text>
                <Text style={[styles.settingHint, { color: theme.primary + '50' }]}>
                  During active timer
                </Text>
              </View>
            </View>
            <Switch
              value={keepScreenAwake}
              onValueChange={setKeepScreenAwake}
              trackColor={{ false: theme.primary + '30', true: theme.primary + '60' }}
              thumbColor={keepScreenAwake ? theme.primary : theme.primary + '50'}
            />
          </View>
        </View>

        {/* Appearance Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.primary }]}>
            {t('appearance')}
          </Text>
          
          <View style={[styles.settingRow, { borderColor: theme.primary + '20' }]}>
            <View style={styles.settingLeft}>
              <Ionicons name="language-outline" size={24} color={theme.primary} />
              <Text style={[styles.settingLabel, { color: theme.primary }]}>
                {t('language')}
              </Text>
            </View>
            <LanguageDropdown />
          </View>

          <View style={[styles.settingRow, { borderColor: theme.primary + '20' }]}>
            <View style={styles.settingLeft}>
              <Ionicons name="color-palette-outline" size={24} color={theme.primary} />
              <Text style={[styles.settingLabel, { color: theme.primary }]}>
                {t('theme')}
              </Text>
            </View>
            <ThemeSelector />
          </View>

          <View style={[styles.settingRow, { borderColor: theme.primary + '20' }]}>
            <View style={styles.settingLeft}>
              <Ionicons name={mode === 'light' ? 'sunny-outline' : 'moon-outline'} size={24} color={theme.primary} />
              <Text style={[styles.settingLabel, { color: theme.primary }]}>
                {t('selectMode') || 'Display Mode'}
              </Text>
            </View>
            <ModeSelector />
          </View>
        </View>

        {/* Privacy Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.primary }]}>
            {t('privacy') || 'Privacy'}
          </Text>
          
          <TouchableOpacity
            style={[styles.settingRow, { borderColor: theme.primary + '20' }]}
            onPress={() => setShowGDPRModal(true)}
          >
            <View style={styles.settingLeft}>
              <Ionicons name="shield-checkmark-outline" size={24} color={theme.primary} />
              <View>
                <Text style={[styles.settingLabel, { color: theme.primary }]}>
                  {t('privacyConsent') || 'Data Consent'}
                </Text>
                <Text style={[styles.settingValue, { color: gdprConsent ? '#10B981' : '#F97316' }]}>
                  {gdprConsent ? 'Accepted' : 'Not Set'}
                </Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color={theme.primary + '60'} />
          </TouchableOpacity>
        </View>

        {/* Legal Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.primary }]}>
            {t('legal')}
          </Text>
          
          <TouchableOpacity
            style={[styles.legalRow, { borderColor: theme.primary + '20' }]}
            onPress={() => router.push('/privacy-policy')}
          >
            <View style={styles.settingLeft}>
              <Ionicons name="document-text-outline" size={24} color={theme.primary} />
              <Text style={[styles.settingLabel, { color: theme.primary }]}>
                {t('privacyPolicy')}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={theme.primary + '60'} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.legalRow, { borderColor: theme.primary + '20' }]}
            onPress={() => router.push('/terms-of-service')}
          >
            <View style={styles.settingLeft}>
              <Ionicons name="newspaper-outline" size={24} color={theme.primary} />
              <Text style={[styles.settingLabel, { color: theme.primary }]}>
                {t('termsOfService')}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={theme.primary + '60'} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.legalRow, { borderColor: theme.primary + '20' }]}
            onPress={() => router.push('/privacy-policy')}
          >
            <View style={styles.settingLeft}>
              <Ionicons name="shield-checkmark-outline" size={24} color={theme.primary} />
              <Text style={[styles.settingLabel, { color: theme.primary }]}>
                Privacy Policy
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={theme.primary + '60'} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.legalRow, { borderColor: theme.primary + '20' }]}
            onPress={() => router.push('/disclaimer')}
          >
            <View style={styles.settingLeft}>
              <Ionicons name="warning-outline" size={24} color={theme.primary} />
              <Text style={[styles.settingLabel, { color: theme.primary }]}>
                {t('disclaimer')}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={theme.primary + '60'} />
          </TouchableOpacity>
        </View>

        {/* Account Section - Danger Zone */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: '#EF4444' }]}>
            {t('dangerZone') || 'Danger Zone'}
          </Text>
          
          <TouchableOpacity
            style={[styles.dangerRow, { backgroundColor: '#EF444410', borderColor: '#EF4444' }]}
            onPress={() => setShowDeleteModal(true)}
          >
            <View style={styles.settingLeft}>
              <Ionicons name="trash-outline" size={24} color="#EF4444" />
              <View>
                <Text style={[styles.settingLabel, { color: '#EF4444' }]}>
                  {t('deleteAccount') || 'Delete Account'}
                </Text>
                <Text style={[styles.settingHint, { color: '#EF444490' }]}>
                  Permanently delete all data
                </Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#EF444460" />
          </TouchableOpacity>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: theme.primary + '50' }]}>
            © 2025 Timer Run. All rights reserved.
          </Text>
          <Text style={[styles.footerText, { color: theme.primary + '40' }]}>
            Made with care for athletes worldwide
          </Text>
        </View>
      </ScrollView>

      {/* Modals */}
      <DeleteAccountModal
        visible={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onDeleted={handleAccountDeleted}
      />
      
      <GDPRConsentModal
        visible={showGDPRModal}
        onConsent={(accepted) => {
          setGdprConsent(accepted);
          setShowGDPRModal(false);
        }}
      />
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
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  appInfo: {
    alignItems: 'center',
    paddingVertical: 24,
    borderBottomWidth: 1,
    marginBottom: 24,
  },
  appName: {
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 12,
  },
  version: {
    fontSize: 14,
    marginTop: 4,
  },
  modeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginTop: 8,
    gap: 4,
  },
  modeBadgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 12,
    opacity: 0.8,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: '500',
  },
  settingValue: {
    fontSize: 13,
    marginTop: 2,
  },
  settingHint: {
    fontSize: 12,
    marginTop: 2,
  },
  testButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    gap: 6,
    alignSelf: 'center',
    marginTop: 12,
  },
  testText: {
    fontSize: 14,
    fontWeight: '600',
  },
  alertTimeRow: {
    padding: 14,
    borderRadius: 12,
    marginTop: 12,
  },
  alertTimeLabel: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 10,
  },
  alertTimeButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  alertTimeBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1,
  },
  alertTimeBtnText: {
    fontSize: 13,
    fontWeight: '600',
  },
  vibrationRow: {
    padding: 14,
    borderRadius: 12,
    marginTop: 12,
  },
  vibrationLabel: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 10,
  },
  vibrationButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  vibrationBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1,
  },
  vibrationBtnText: {
    fontSize: 12,
    fontWeight: '600',
  },
  intensityBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1,
    gap: 4,
  },
  voiceCoachOptions: {
    padding: 14,
    borderRadius: 12,
    marginTop: 12,
  },
  voiceOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  voiceOptionText: {
    fontSize: 14,
  },
  legalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  dangerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 24,
    paddingBottom: 40,
  },
  footerText: {
    fontSize: 12,
    marginBottom: 4,
  },
});
