import React, { useState, useRef, useEffect, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView, Vibration } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useAppStore } from '../src/store/appStore';
import { useWorkoutStore } from '../src/store/workoutStore';
import { useBackgroundTimer } from '../src/hooks/useBackgroundTimer';
import { TimerDisplay } from '../src/components/TimerDisplay';
import { TimerControls } from '../src/components/TimerControls';
import { ModeToggle } from '../src/components/ModeToggle';
import { ShareModal } from '../src/components/ShareModal';
import { TimeInputModal } from '../src/components/TimeInputModal';
import { SaveTimeModal } from '../src/components/SaveTimeModal';
import { AlertSettingsModal } from '../src/components/AlertSettingsModal';
import { LanguageSelector } from '../src/components/LanguageSelector';
import { ThemeSelector } from '../src/components/ThemeSelector';
import { playRingtone } from '../src/utils/soundPlayer';

export default function StandardTimerScreen() {
  const router = useRouter();
  const { theme, t, soundEnabled, selectedRingtone } = useAppStore();
  const { alertSettings, keepScreenAwake } = useWorkoutStore();
  
  const [mode, setMode] = useState<'stopwatch' | 'countdown'>('stopwatch');
  const [showShareModal, setShowShareModal] = useState(false);
  const [showTimeInput, setShowTimeInput] = useState(false);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [showAlertSettings, setShowAlertSettings] = useState(false);
  const [alertTriggered, setAlertTriggered] = useState(false);
  
  const keepAwakeActive = useRef(false);
  const lastAlertCheckRef = useRef(0);

  // Callback for countdown end
  const handleCountdownEnd = useCallback(() => {
    if (soundEnabled) {
      playRingtone(selectedRingtone, true);
    }
    Vibration.vibrate([0, 500, 200, 500]);
  }, [soundEnabled, selectedRingtone]);

  // Callback for timer start (alertOnStart feature)
  const handleTimerStart = useCallback(() => {
    if (alertSettings.enabled && alertSettings.alertOnStart) {
      if (alertSettings.sound && soundEnabled) {
        playRingtone(selectedRingtone, true);
      }
      if (alertSettings.vibration) {
        // Use the selected vibration pattern
        const patterns = {
          short: [0, 100],
          medium: [0, 200, 100, 200],
          long: [0, 400, 200, 400],
          pulse: [0, 100, 50, 100, 50, 100],
        };
        Vibration.vibrate(patterns[alertSettings.vibrationPattern] || patterns.medium);
      }
    }
  }, [alertSettings, soundEnabled, selectedRingtone]);

  // Use background-aware timer hook
  const {
    hours,
    minutes,
    seconds,
    isRunning,
    start,
    stop,
    reset,
    setCountdownTime,
    formatTime,
    getTotalMs,
    countdownTarget
  } = useBackgroundTimer({
    id: 'standard-timer',
    showMilliseconds: false,
    mode,
    onCountdownEnd: handleCountdownEnd,
    onTimerStart: handleTimerStart
  });

  // Keep screen awake during timer
  useEffect(() => {
    const activate = async () => {
      if (isRunning && keepScreenAwake) {
        try {
          await activateKeepAwakeAsync();
          keepAwakeActive.current = true;
        } catch (e) {
          // Ignore errors on web
        }
      } else if (keepAwakeActive.current) {
        try {
          deactivateKeepAwake();
          keepAwakeActive.current = false;
        } catch (e) {}
      }
    };
    activate();
    
    return () => {
      if (keepAwakeActive.current) {
        try {
          deactivateKeepAwake();
        } catch (e) {}
      }
    };
  }, [isRunning, keepScreenAwake]);

  // Check for alert time in countdown mode
  useEffect(() => {
    if (mode === 'countdown' && isRunning && alertSettings.enabled && !alertTriggered) {
      const remainingSeconds = hours * 3600 + minutes * 60 + seconds;
      if (remainingSeconds === alertSettings.alertTime && lastAlertCheckRef.current !== remainingSeconds) {
        lastAlertCheckRef.current = remainingSeconds;
        if (alertSettings.sound && soundEnabled) {
          playRingtone(selectedRingtone, true);
        }
        if (alertSettings.vibration) {
          Vibration.vibrate([0, 200, 100, 200]);
        }
        setAlertTriggered(true);
      }
    }
  }, [hours, minutes, seconds, mode, isRunning, alertSettings, alertTriggered, soundEnabled, selectedRingtone]);

  const handleModeChange = (newMode: 'stopwatch' | 'countdown') => {
    reset();
    setMode(newMode);
    setAlertTriggered(false);
    if (newMode === 'countdown') {
      setShowTimeInput(true);
    }
  };

  const handleSetTime = (h: number, m: number, s: number) => {
    setCountdownTime(h, m, s);
    setAlertTriggered(false);
  };

  const handleReset = () => {
    reset();
    setAlertTriggered(false);
  };

  const getFormattedTime = () => {
    return formatTime();
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={theme.primary} />
        </TouchableOpacity>
        
        <Text style={[styles.title, { color: theme.primary }]}>
          {t('standardTimer')}
        </Text>
        
        <View style={styles.headerRight}>
          <TouchableOpacity onPress={() => setShowAlertSettings(true)}>
            <Ionicons name="notifications-outline" size={20} color={theme.primary} />
          </TouchableOpacity>
          <ThemeSelector />
          <LanguageSelector />
        </View>
      </View>

      {/* Mode Toggle */}
      <View style={styles.modeContainer}>
        <ModeToggle mode={mode} onModeChange={handleModeChange} />
      </View>

      {/* Timer Display */}
      <View style={styles.timerContainer}>
        <TimerDisplay
          hours={hours}
          minutes={minutes}
          seconds={seconds}
          showMilliseconds={false}
        />
      </View>

      {/* Set Time Button (Countdown mode) */}
      {mode === 'countdown' && !isRunning && (
        <TouchableOpacity
          style={[styles.setTimeButton, { borderColor: theme.primary }]}
          onPress={() => setShowTimeInput(true)}
        >
          <Ionicons name="options-outline" size={20} color={theme.primary} />
          <Text style={[styles.setTimeText, { color: theme.primary }]}>
            {t('setTime')}
          </Text>
        </TouchableOpacity>
      )}

      {/* Timer Controls */}
      <TimerControls
        isRunning={isRunning}
        onStart={start}
        onStop={stop}
        onReset={handleReset}
      />

      {/* Action Buttons */}
      <View style={styles.actionButtons}>
        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: theme.primary + '15', borderColor: theme.primary }]}
          onPress={() => setShowSaveModal(true)}
        >
          <Ionicons name="bookmark-outline" size={20} color={theme.primary} />
          <Text style={[styles.actionText, { color: theme.primary }]}>Save</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: theme.primary + '15', borderColor: theme.primary }]}
          onPress={() => setShowShareModal(true)}
        >
          <Ionicons name="share-social-outline" size={20} color={theme.primary} />
          <Text style={[styles.actionText, { color: theme.primary }]}>{t('share')}</Text>
        </TouchableOpacity>
      </View>

      {/* Ad Banner */}
      <View style={[styles.adBanner, { backgroundColor: theme.primary + '10', borderColor: theme.primary + '30' }]}>
        <Text style={[styles.adText, { color: theme.primary + '60' }]}>AD BANNER</Text>
      </View>

      {/* Modals */}
      <ShareModal
        visible={showShareModal}
        onClose={() => setShowShareModal(false)}
        timeString={getFormattedTime()}
        timerType="standard"
      />

      <TimeInputModal
        visible={showTimeInput}
        onClose={() => setShowTimeInput(false)}
        onSetTime={handleSetTime}
      />

      <SaveTimeModal
        visible={showSaveModal}
        onClose={() => setShowSaveModal(false)}
        time={getTotalMs()}
        formattedTime={getFormattedTime()}
        timerType="standard"
      />

      <AlertSettingsModal
        visible={showAlertSettings}
        onClose={() => setShowAlertSettings(false)}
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
    gap: 12,
  },
  modeContainer: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  timerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  setTimeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    gap: 8,
    marginBottom: 16,
  },
  setTimeText: {
    fontSize: 14,
    fontWeight: '600',
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    paddingVertical: 16,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    gap: 6,
  },
  actionText: {
    fontSize: 14,
    fontWeight: '600',
  },
  adBanner: {
    margin: 16,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  adText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
});
