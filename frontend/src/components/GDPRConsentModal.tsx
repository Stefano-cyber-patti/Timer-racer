import React from 'react';
import { View, Text, TouchableOpacity, Modal, StyleSheet, ScrollView, Linking } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '../store/appStore';

interface GDPRConsentModalProps {
  visible: boolean;
  onConsent: (accepted: boolean) => void;
}

export const GDPRConsentModal: React.FC<GDPRConsentModalProps> = ({ visible, onConsent }) => {
  const { theme, t } = useAppStore();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
    >
      <View style={styles.overlay}>
        <View style={[styles.container, { backgroundColor: theme.background }]}>
          <View style={styles.header}>
            <Ionicons name="shield-checkmark" size={48} color={theme.primary} />
            <Text style={[styles.title, { color: theme.primary }]}>
              {t('privacyConsent') || 'Privacy & Data Consent'}
            </Text>
          </View>

          <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
            <Text style={[styles.text, { color: theme.primary + 'CC' }]}>
              {t('gdprMessage') || 'We value your privacy. Timer Run collects and processes data to provide you with personalized ads and improve your experience.'}
            </Text>

            <View style={styles.infoSection}>
              <View style={styles.infoItem}>
                <Ionicons name="analytics-outline" size={24} color={theme.primary} />
                <View style={styles.infoText}>
                  <Text style={[styles.infoTitle, { color: theme.primary }]}>
                    {t('analytics') || 'Analytics'}
                  </Text>
                  <Text style={[styles.infoDesc, { color: theme.primary + '99' }]}>
                    {t('analyticsDesc') || 'Usage data to improve the app'}
                  </Text>
                </View>
              </View>

              <View style={styles.infoItem}>
                <Ionicons name="megaphone-outline" size={24} color={theme.primary} />
                <View style={styles.infoText}>
                  <Text style={[styles.infoTitle, { color: theme.primary }]}>
                    {t('personalizedAds') || 'Personalized Ads'}
                  </Text>
                  <Text style={[styles.infoDesc, { color: theme.primary + '99' }]}>
                    {t('adsDesc') || 'Google AdMob for relevant advertisements'}
                  </Text>
                </View>
              </View>

              <View style={styles.infoItem}>
                <Ionicons name="cloud-outline" size={24} color={theme.primary} />
                <View style={styles.infoText}>
                  <Text style={[styles.infoTitle, { color: theme.primary }]}>
                    {t('dataStorage') || 'Data Storage'}
                  </Text>
                  <Text style={[styles.infoDesc, { color: theme.primary + '99' }]}>
                    {t('dataDesc') || 'Your timer history and preferences'}
                  </Text>
                </View>
              </View>
            </View>

            <TouchableOpacity
              onPress={() => Linking.openURL('https://policies.google.com/privacy')}
            >
              <Text style={[styles.link, { color: theme.primary }]}>
                {t('googlePrivacy') || 'Google Privacy Policy'} →
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => Linking.openURL('https://timer-run-privacy.vercel.app')}
              style={{ marginTop: 8 }}
            >
              <Text style={[styles.link, { color: theme.primary }]}>
                Timer Run Privacy Policy →
              </Text>
            </TouchableOpacity>
          </ScrollView>

          <View style={styles.buttons}>
            <TouchableOpacity
              style={[styles.button, styles.declineButton, { borderColor: theme.primary + '50' }]}
              onPress={() => onConsent(false)}
            >
              <Text style={[styles.buttonText, { color: theme.primary }]}>
                {t('declineOptional') || 'Decline Optional'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.button, styles.acceptButton, { backgroundColor: theme.primary }]}
              onPress={() => onConsent(true)}
            >
              <Text style={[styles.buttonText, { color: theme.background }]}>
                {t('acceptAll') || 'Accept All'}
              </Text>
            </TouchableOpacity>
          </View>

          <Text style={[styles.footnote, { color: theme.primary + '60' }]}>
            {t('gdprFootnote') || 'You can change these settings anytime in Settings → Privacy'}
          </Text>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  container: {
    width: '100%',
    maxWidth: 400,
    borderRadius: 24,
    padding: 24,
    maxHeight: '85%',
  },
  header: {
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    marginTop: 12,
    textAlign: 'center',
  },
  content: {
    maxHeight: 300,
  },
  text: {
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 20,
    textAlign: 'center',
  },
  infoSection: {
    gap: 16,
    marginBottom: 20,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  infoText: {
    flex: 1,
  },
  infoTitle: {
    fontSize: 15,
    fontWeight: '600',
  },
  infoDesc: {
    fontSize: 13,
    marginTop: 2,
  },
  link: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 20,
    textDecorationLine: 'underline',
  },
  buttons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  button: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  declineButton: {
    borderWidth: 1,
  },
  acceptButton: {},
  buttonText: {
    fontSize: 15,
    fontWeight: '600',
  },
  footnote: {
    fontSize: 12,
    textAlign: 'center',
    marginTop: 16,
  },
});
