import React from 'react';
import { 
  View, 
  Text, 
  ScrollView, 
  StyleSheet, 
  SafeAreaView, 
  TouchableOpacity,
  Linking
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '../src/store/appStore';

export default function PrivacyPolicyScreen() {
  const router = useRouter();
  const { theme, language } = useAppStore();
  const isItalian = language === 'it';

  const sections = isItalian ? [
    {
      title: '1. Introduzione',
      content: 'Benvenuto in Timer Run. Ci impegniamo a proteggere la tua privacy e i tuoi dati personali. Questa Privacy Policy spiega come raccogliamo, utilizziamo e proteggiamo le tue informazioni.'
    },
    {
      title: '2. Dati che Raccogliamo',
      content: '• Dati Timer: tempi di allenamento, record, timer cucina\n• Preferenze: lingua, tema, notifiche\n• Note vocali: registrazioni audio opzionali\n• Acquisti: record degli acquisti in-app (gestiti da Google Play)\n• Dati dispositivo: tipo, sistema operativo, identificatori'
    },
    {
      title: '3. Come Utilizziamo i Dati',
      content: '• Fornire le funzionalità dell\'app\n• Elaborare acquisti in-app\n• Mostrare pubblicità\n• Migliorare l\'esperienza utente\n• Inviare notifiche (se abilitate)\n• Analizzare l\'utilizzo per migliorare l\'app'
    },
    {
      title: '4. Pubblicità',
      content: 'Utilizziamo Google AdMob per mostrare annunci. AdMob può utilizzare cookie e tecnologie simili per mostrare annunci basati sulle tue visite precedenti. Puoi disattivare la pubblicità personalizzata nelle impostazioni del dispositivo.'
    },
    {
      title: '5. I Tuoi Diritti (GDPR)',
      content: '• Diritto di accesso ai tuoi dati\n• Diritto di rettifica\n• Diritto alla cancellazione ("diritto all\'oblio")\n• Diritto alla portabilità dei dati\n• Diritto di opposizione\n• Diritto di revocare il consenso\n\nPer eliminare i tuoi dati: Impostazioni > Privacy > Elimina tutti i miei dati'
    },
    {
      title: '6. Sicurezza dei Dati',
      content: 'La maggior parte dei tuoi dati è memorizzata localmente sul dispositivo. Implementiamo misure tecniche e organizzative appropriate per proteggere i tuoi dati personali.'
    },
    {
      title: '7. Minori',
      content: 'L\'app non è destinata a minori di 13 anni. Non raccogliamo consapevolmente informazioni personali da minori di 13 anni.'
    },
    {
      title: '8. Contattaci',
      content: 'Per domande sulla Privacy Policy:\n\nEmail: stefano.patti.aziendale@gmail.com'
    }
  ] : [
    {
      title: '1. Introduction',
      content: 'Welcome to Timer Run. We are committed to protecting your privacy and personal data. This Privacy Policy explains how we collect, use, and safeguard your information.'
    },
    {
      title: '2. Information We Collect',
      content: '• Timer Data: workout times, lap records, cooking timers\n• Preferences: language, theme, notifications\n• Voice Notes: optional audio recordings\n• Purchase Info: in-app purchase records (via Google Play)\n• Device Info: type, OS, identifiers'
    },
    {
      title: '3. How We Use Your Data',
      content: '• Provide app functionality\n• Process in-app purchases\n• Display advertisements\n• Improve user experience\n• Send notifications (if enabled)\n• Analyze usage to improve the app'
    },
    {
      title: '4. Advertising',
      content: 'We use Google AdMob to display ads. AdMob may use cookies and similar technologies to serve ads based on your prior visits. You can opt out of personalized advertising in your device settings.'
    },
    {
      title: '5. Your Rights (GDPR)',
      content: '• Right to access your data\n• Right to rectification\n• Right to erasure ("right to be forgotten")\n• Right to data portability\n• Right to object\n• Right to withdraw consent\n\nTo delete your data: Settings > Privacy > Delete All My Data'
    },
    {
      title: '6. Data Security',
      content: 'Most of your data is stored locally on your device. We implement appropriate technical and organizational measures to protect your personal data.'
    },
    {
      title: '7. Children\'s Privacy',
      content: 'The app is not intended for children under 13. We do not knowingly collect personal information from children under 13.'
    },
    {
      title: '8. Contact Us',
      content: 'For questions about this Privacy Policy:\n\nEmail: stefano.patti.aziendale@gmail.com'
    }
  ];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: theme.primary + '20' }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={theme.primary} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Ionicons name="shield-checkmark-outline" size={24} color={theme.primary} />
          <Text style={[styles.headerTitle, { color: theme.primary }]}>
            {isItalian ? 'Privacy Policy' : 'Privacy Policy'}
          </Text>
        </View>
        <View style={{ width: 32 }} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Last Updated */}
        <View style={[styles.updatedBanner, { backgroundColor: theme.primary + '10' }]}>
          <Ionicons name="time-outline" size={16} color={theme.primary} />
          <Text style={[styles.updatedText, { color: theme.primary + '80' }]}>
            {isItalian ? 'Ultimo aggiornamento: 1 Giugno 2026' : 'Last Updated: June 1, 2026'}
          </Text>
        </View>

        {/* Sections */}
        {sections.map((section, index) => (
          <View key={index} style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.primary }]}>
              {section.title}
            </Text>
            <Text style={[styles.sectionContent, { color: theme.primary + '90' }]}>
              {section.content}
            </Text>
          </View>
        ))}

        {/* Links */}
        <View style={styles.linksSection}>
          <Text style={[styles.linksTitle, { color: theme.primary }]}>
            {isItalian ? 'Link Utili' : 'Useful Links'}
          </Text>
          
          <TouchableOpacity 
            style={[styles.linkBtn, { borderColor: theme.primary + '30' }]}
            onPress={() => Linking.openURL('https://policies.google.com/privacy')}
          >
            <Ionicons name="logo-google" size={20} color="#4285F4" />
            <Text style={[styles.linkText, { color: theme.primary }]}>
              Google Privacy Policy
            </Text>
            <Ionicons name="open-outline" size={18} color={theme.primary + '60'} />
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.linkBtn, { borderColor: theme.primary + '30' }]}
            onPress={() => Linking.openURL('https://support.google.com/admob/answer/6128543')}
          >
            <Ionicons name="megaphone-outline" size={20} color="#FBBC05" />
            <Text style={[styles.linkText, { color: theme.primary }]}>
              AdMob Privacy
            </Text>
            <Ionicons name="open-outline" size={18} color={theme.primary + '60'} />
          </TouchableOpacity>
        </View>

        {/* Contact */}
        <View style={[styles.contactBox, { backgroundColor: theme.primary + '08' }]}>
          <Ionicons name="mail-outline" size={24} color={theme.primary} />
          <Text style={[styles.contactTitle, { color: theme.primary }]}>
            {isItalian ? 'Hai domande?' : 'Have questions?'}
          </Text>
          <TouchableOpacity 
            style={[styles.contactBtn, { backgroundColor: theme.primary }]}
            onPress={() => Linking.openURL('mailto:stefano.patti.aziendale@gmail.com')}
          >
            <Text style={[styles.contactBtnText, { color: theme.background }]}>
              {isItalian ? 'Contattaci' : 'Contact Us'}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 40 }} />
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
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  backBtn: {
    padding: 4,
  },
  headerCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
  },
  updatedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 10,
    marginTop: 16,
    gap: 8,
  },
  updatedText: {
    fontSize: 13,
  },
  section: {
    marginTop: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  sectionContent: {
    fontSize: 14,
    lineHeight: 22,
  },
  linksSection: {
    marginTop: 24,
  },
  linksTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  linkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 10,
    gap: 12,
  },
  linkText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
  },
  contactBox: {
    alignItems: 'center',
    padding: 24,
    borderRadius: 16,
    marginTop: 24,
  },
  contactTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 8,
    marginBottom: 16,
  },
  contactBtn: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 10,
  },
  contactBtnText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
