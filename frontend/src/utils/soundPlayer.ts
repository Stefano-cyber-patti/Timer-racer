import { setAudioModeAsync } from 'expo-audio';
import { Ringtone } from '../store/appStore';

// Sound management for timer alerts
// Using expo-audio (replacing deprecated expo-av)

export const playRingtone = async (ringtone: Ringtone, soundEnabled: boolean): Promise<void> => {
  if (!soundEnabled) return;

  try {
    // Set audio mode for best experience
    await setAudioModeAsync({
      playsInSilentMode: true,
      shouldRouteThroughEarpiece: false,
    });

    // Use haptics as primary feedback since we don't have actual audio files
    // In production, you would load actual audio assets
    try {
      const Haptics = require('expo-haptics');
      
      // Different haptic patterns for different ringtones
      switch (ringtone.id) {
        case 'beep-short':
          await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          break;
        case 'beep-long':
          await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
          await new Promise(resolve => setTimeout(resolve, 100));
          await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
          break;
        case 'bell':
          await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          break;
        case 'chime':
          await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          await new Promise(resolve => setTimeout(resolve, 150));
          await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          break;
        case 'alarm':
          for (let i = 0; i < 3; i++) {
            await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
            await new Promise(resolve => setTimeout(resolve, 100));
          }
          break;
        case 'buzzer':
          await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
          break;
        case 'whistle':
          await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          await new Promise(resolve => setTimeout(resolve, 50));
          await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          break;
        case 'horn':
          await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          await new Promise(resolve => setTimeout(resolve, 200));
          await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          break;
        case 'digital':
          await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Rigid);
          await new Promise(resolve => setTimeout(resolve, 100));
          await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Rigid);
          break;
        case 'soft-alert':
          await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft);
          break;
        case 'triple-beep':
          for (let i = 0; i < 3; i++) {
            await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            await new Promise(resolve => setTimeout(resolve, 100));
          }
          break;
        case 'siren':
          await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          await new Promise(resolve => setTimeout(resolve, 150));
          await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
          break;
        case 'gong':
          await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
          await new Promise(resolve => setTimeout(resolve, 300));
          await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          break;
        case 'xylophone':
          await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          await new Promise(resolve => setTimeout(resolve, 80));
          await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          await new Promise(resolve => setTimeout(resolve, 80));
          await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          break;
        case 'classic-ring':
          for (let i = 0; i < 2; i++) {
            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            await new Promise(resolve => setTimeout(resolve, 200));
          }
          break;
        default:
          await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    } catch (hapticError) {
      // Haptics not available, silently fail
      console.log('Haptics not available');
    }

  } catch (error) {
    console.error('Error playing sound:', error);
  }
};

export const stopSound = async (): Promise<void> => {
  // No-op for now since we're using haptics
  // In production with actual audio files, this would stop playback
};
