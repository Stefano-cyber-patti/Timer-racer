import { Platform } from 'react-native';
import * as Speech from 'expo-speech';
import { useAppStore } from '../store/appStore';

// Voice Coach - Annunci vocali durante il timer
export interface VoiceCoachSettings {
  enabled: boolean;
  language: 'it' | 'en';
  announceStart: boolean;
  announceHalfway: boolean;
  announceLast30: boolean;
  announceLast10: boolean;
  announceCountdown: boolean; // 5, 4, 3, 2, 1
  announceEnd: boolean;
  announceLaps: boolean;
  announceNewRecord: boolean;
}

export const defaultVoiceCoachSettings: VoiceCoachSettings = {
  enabled: false,
  language: 'en',
  announceStart: true,
  announceHalfway: true,
  announceLast30: true,
  announceLast10: true,
  announceCountdown: true,
  announceEnd: true,
  announceLaps: true,
  announceNewRecord: true
};

// Voice messages in multiple languages
const voiceMessages = {
  en: {
    start: "Timer started. Let's go!",
    halfway: "Halfway there! Keep going!",
    last30: "30 seconds remaining!",
    last10: "Last 10 seconds!",
    countdown5: "5",
    countdown4: "4",
    countdown3: "3",
    countdown2: "2",
    countdown1: "1",
    end: "Time's up! Great job!",
    lap: (num: number) => `Lap ${num} recorded!`,
    newRecord: "New personal record! Congratulations!",
    pause: "Timer paused",
    resume: "Timer resumed",
    reset: "Timer reset"
  },
  it: {
    start: "Timer avviato. Andiamo!",
    halfway: "A metà strada! Continua così!",
    last30: "30 secondi rimanenti!",
    last10: "Ultimi 10 secondi!",
    countdown5: "5",
    countdown4: "4",
    countdown3: "3",
    countdown2: "2",
    countdown1: "1",
    end: "Tempo scaduto! Ottimo lavoro!",
    lap: (num: number) => `Giro ${num} registrato!`,
    newRecord: "Nuovo record personale! Congratulazioni!",
    pause: "Timer in pausa",
    resume: "Timer ripreso",
    reset: "Timer azzerato"
  }
};

class VoiceCoach {
  private settings: VoiceCoachSettings = defaultVoiceCoachSettings;
  private isSpeaking: boolean = false;
  private lastAnnouncement: string = '';
  private lastAnnouncementTime: number = 0;

  setSettings(settings: Partial<VoiceCoachSettings>) {
    this.settings = { ...this.settings, ...settings };
  }

  getSettings(): VoiceCoachSettings {
    return this.settings;
  }

  private async speak(text: string, force: boolean = false) {
    if (!this.settings.enabled) return;
    if (Platform.OS === 'web') return; // Speech not fully supported on web
    
    // Prevent duplicate announcements within 1 second
    const now = Date.now();
    if (!force && text === this.lastAnnouncement && now - this.lastAnnouncementTime < 1000) {
      return;
    }
    
    this.lastAnnouncement = text;
    this.lastAnnouncementTime = now;

    try {
      // Stop any current speech
      if (this.isSpeaking) {
        await Speech.stop();
      }

      this.isSpeaking = true;
      await Speech.speak(text, {
        language: this.settings.language === 'it' ? 'it-IT' : 'en-US',
        pitch: 1.0,
        rate: 1.1,
        onDone: () => {
          this.isSpeaking = false;
        },
        onError: () => {
          this.isSpeaking = false;
        }
      });
    } catch (error) {
      console.log('Speech error:', error);
      this.isSpeaking = false;
    }
  }

  private getMessages() {
    return voiceMessages[this.settings.language] || voiceMessages.en;
  }

  // Announce timer start
  announceStart() {
    if (this.settings.announceStart) {
      this.speak(this.getMessages().start);
    }
  }

  // Announce halfway point
  announceHalfway() {
    if (this.settings.announceHalfway) {
      this.speak(this.getMessages().halfway);
    }
  }

  // Announce 30 seconds remaining
  announceLast30() {
    if (this.settings.announceLast30) {
      this.speak(this.getMessages().last30);
    }
  }

  // Announce 10 seconds remaining
  announceLast10() {
    if (this.settings.announceLast10) {
      this.speak(this.getMessages().last10);
    }
  }

  // Announce countdown (5, 4, 3, 2, 1)
  announceCountdown(seconds: number) {
    if (this.settings.announceCountdown && seconds >= 1 && seconds <= 5) {
      const key = `countdown${seconds}` as keyof typeof voiceMessages.en;
      this.speak(this.getMessages()[key] as string, true);
    }
  }

  // Announce timer end
  announceEnd() {
    if (this.settings.announceEnd) {
      this.speak(this.getMessages().end);
    }
  }

  // Announce lap recorded
  announceLap(lapNumber: number) {
    if (this.settings.announceLaps) {
      this.speak(this.getMessages().lap(lapNumber));
    }
  }

  // Announce new record
  announceNewRecord() {
    if (this.settings.announceNewRecord) {
      this.speak(this.getMessages().newRecord, true);
    }
  }

  // Announce pause
  announcePause() {
    this.speak(this.getMessages().pause);
  }

  // Announce resume
  announceResume() {
    this.speak(this.getMessages().resume);
  }

  // Check remaining time and announce accordingly
  checkAndAnnounce(remainingSeconds: number, totalSeconds: number) {
    // Halfway point
    if (remainingSeconds === Math.floor(totalSeconds / 2)) {
      this.announceHalfway();
    }
    // 30 seconds
    else if (remainingSeconds === 30) {
      this.announceLast30();
    }
    // 10 seconds
    else if (remainingSeconds === 10) {
      this.announceLast10();
    }
    // Countdown 5-1
    else if (remainingSeconds <= 5 && remainingSeconds >= 1) {
      this.announceCountdown(remainingSeconds);
    }
    // End
    else if (remainingSeconds === 0) {
      this.announceEnd();
    }
  }

  // Stop speaking
  async stop() {
    if (this.isSpeaking) {
      try {
        await Speech.stop();
        this.isSpeaking = false;
      } catch (error) {
        console.log('Stop speech error:', error);
      }
    }
  }
}

// Singleton instance
export const voiceCoach = new VoiceCoach();

// Hook for using voice coach in components
export const useVoiceCoach = () => {
  return voiceCoach;
};
