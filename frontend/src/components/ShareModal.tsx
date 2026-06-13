import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Modal, StyleSheet, Alert, Linking, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import * as Sharing from 'expo-sharing';
import QRCode from 'react-native-qrcode-svg';
import { useAppStore } from '../store/appStore';

interface ShareModalProps {
  visible: boolean;
  onClose: () => void;
  timeString: string;
  timerType: 'standard' | 'runner';
}

export const ShareModal: React.FC<ShareModalProps> = ({
  visible,
  onClose,
  timeString,
  timerType
}) => {
  const { theme, t } = useAppStore();
  const [showQR, setShowQR] = useState(false);

  const shareText = `Timer Run - ${timerType === 'standard' ? t('standardTimer') : t('runnerTimer')}: ${timeString}`;
  const shareUrl = `timerrun://share?time=${encodeURIComponent(timeString)}&type=${timerType}`;

  const handleCopyLink = async () => {
    await Clipboard.setStringAsync(shareText);
    Alert.alert('', t('timeCopied'));
  };

  const handleShare = async (platform?: string) => {
    const message = shareText;
    
    if (platform) {
      let url = '';
      switch (platform) {
        case 'whatsapp':
          url = `whatsapp://send?text=${encodeURIComponent(message)}`;
          break;
        case 'telegram':
          url = `tg://msg?text=${encodeURIComponent(message)}`;
          break;
        case 'twitter':
          url = `twitter://post?text=${encodeURIComponent(message)}`;
          break;
        case 'facebook':
          url = `fb://share?quote=${encodeURIComponent(message)}`;
          break;
        case 'linkedin':
          url = `linkedin://shareArticle?mini=true&summary=${encodeURIComponent(message)}`;
          break;
      }
      
      const canOpen = await Linking.canOpenURL(url);
      if (canOpen) {
        await Linking.openURL(url);
      } else {
        // Fallback to web URLs
        let webUrl = '';
        switch (platform) {
          case 'whatsapp':
            webUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
            break;
          case 'telegram':
            webUrl = `https://t.me/share/url?text=${encodeURIComponent(message)}`;
            break;
          case 'twitter':
            webUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(message)}`;
            break;
          case 'facebook':
            webUrl = `https://www.facebook.com/sharer/sharer.php?quote=${encodeURIComponent(message)}`;
            break;
          case 'linkedin':
            webUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent('Timer Run App')}`;
            break;
        }
        if (webUrl) {
          await Linking.openURL(webUrl);
        }
      }
    } else {
      // Native share
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(shareText, {
          dialogTitle: t('shareTime'),
          mimeType: 'text/plain'
        }).catch(() => {
          // User cancelled or error
        });
      }
    }
  };

  const socialPlatforms = [
    { id: 'whatsapp', name: 'WhatsApp', icon: 'logo-whatsapp', color: '#25D366' },
    { id: 'telegram', name: 'Telegram', icon: 'paper-plane', color: '#0088cc' },
    { id: 'twitter', name: 'X', icon: 'logo-twitter', color: '#1DA1F2' },
    { id: 'facebook', name: 'Facebook', icon: 'logo-facebook', color: '#1877F2' },
    { id: 'linkedin', name: 'LinkedIn', icon: 'logo-linkedin', color: '#0A66C2' },
  ];

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableOpacity
        style={styles.modalOverlay}
        activeOpacity={1}
        onPress={onClose}
      >
        <View style={[styles.modalContent, { backgroundColor: theme.background }]}>
          <View style={styles.modalHeader}>
            <Text style={[styles.modalTitle, { color: theme.primary }]}>
              {t('shareTime')}
            </Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color={theme.primary} />
            </TouchableOpacity>
          </View>

          {/* Time Display */}
          <View style={[styles.timeDisplay, { borderColor: theme.primary }]}>
            <Text style={[styles.timeText, { color: theme.primary }]}>
              {timeString}
            </Text>
          </View>

          {/* QR Code Section */}
          {showQR ? (
            <View style={styles.qrContainer}>
              <QRCode
                value={shareUrl}
                size={150}
                color={theme.primary}
                backgroundColor={theme.background}
              />
              <TouchableOpacity
                style={[styles.qrButton, { borderColor: theme.primary }]}
                onPress={() => setShowQR(false)}
              >
                <Text style={[styles.qrButtonText, { color: theme.primary }]}>
                  {t('cancel')}
                </Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              {/* Action Buttons */}
              <View style={styles.actionRow}>
                <TouchableOpacity
                  style={[styles.actionButton, { backgroundColor: theme.primary }]}
                  onPress={handleCopyLink}
                >
                  <Ionicons name="copy-outline" size={22} color={theme.background} />
                  <Text style={[styles.actionText, { color: theme.background }]}>
                    {t('copyLink')}
                  </Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={[styles.actionButton, { backgroundColor: theme.primary }]}
                  onPress={() => setShowQR(true)}
                >
                  <Ionicons name="qr-code-outline" size={22} color={theme.background} />
                  <Text style={[styles.actionText, { color: theme.background }]}>
                    {t('qrCode')}
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Social Platforms */}
              <View style={styles.socialGrid}>
                {socialPlatforms.map((platform) => (
                  <TouchableOpacity
                    key={platform.id}
                    style={[styles.socialButton, { backgroundColor: platform.color }]}
                    onPress={() => handleShare(platform.id)}
                  >
                    <Ionicons name={platform.icon as any} size={24} color="#fff" />
                    <Text style={styles.socialText}>{platform.name}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Native Share */}
              <TouchableOpacity
                style={[styles.nativeShareButton, { borderColor: theme.primary }]}
                onPress={() => handleShare()}
              >
                <Ionicons name="share-outline" size={22} color={theme.primary} />
                <Text style={[styles.nativeShareText, { color: theme.primary }]}>
                  {t('share')}
                </Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </TouchableOpacity>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    width: '100%',
    maxWidth: 360,
    borderRadius: 20,
    padding: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  timeDisplay: {
    alignItems: 'center',
    padding: 16,
    borderWidth: 2,
    borderRadius: 12,
    marginBottom: 20,
  },
  timeText: {
    fontSize: 28,
    fontWeight: 'bold',
    fontVariant: ['tabular-nums'],
  },
  qrContainer: {
    alignItems: 'center',
    paddingVertical: 20,
    gap: 20,
  },
  qrButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
  },
  qrButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  actionRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 14,
    borderRadius: 12,
    gap: 8,
  },
  actionText: {
    fontSize: 14,
    fontWeight: '600',
  },
  socialGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 16,
  },
  socialButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    gap: 6,
  },
  socialText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  nativeShareButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 14,
    borderRadius: 12,
    borderWidth: 2,
    gap: 8,
  },
  nativeShareText: {
    fontSize: 16,
    fontWeight: '600',
  },
});
