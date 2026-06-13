import React, { useState, useRef, useEffect, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView, FlatList, Vibration } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useAppStore } from '../src/store/appStore';
import { useWorkoutStore } from '../src/store/workoutStore';
import { useBackgroundTimer } from '../src/hooks/useBackgroundTimer';
import { TimerDisplay } from '../src/components/TimerDisplay';
import { ModeToggle } from '../src/components/ModeToggle';
import { ShareModal } from '../src/components/ShareModal';
import { TimeInputModal } from '../src/components/TimeInputModal';
import { SaveTimeModal } from '../src/components/SaveTimeModal';
import { AlertSettingsModal } from '../src/components/AlertSettingsModal';
import { LanguageSelector } from '../src/components/LanguageSelector';
import { ThemeSelector } from '../src/components/ThemeSelector';
import { playRingtone } from '../src/utils/soundPlayer';

interface Lap {
  lap: number;
  time: number;
  formattedTime: string;
}

export default function RunnerTimerScreen() {
  const router = useRouter();
  const { theme, t, soundEnabled, selectedRingtone } = useAppStore();
  const { alertSettings, keepScreenAwake } = useWorkoutStore();
  
  const [mode, setMode] = useState<'stopwatch' | 'countdown'>('stopwatch');
  const [showShareModal, setShowShareModal] = useState(false);
  const [showTimeInput, setShowTimeInput] = useState(false);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [showAlertSettings, setShowAlertSettings] = useState(false);
  const [laps, setLaps] = useState<Lap[]>([]);
  const [alertTriggered, setAlertTriggered] = useState(false);
  
  const lastLapTimeRef = useRef<number>(0);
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
    milliseconds,
    isRunning,
    start,
    stop,
    reset: resetTimer,
    setCountdownTime,
    formatTime,
    getTotalMs,
    countdownTarget
  } = useBackgroundTimer({
    id: 'runner-timer',
    showMilliseconds: true,
    mode,
    onCountdownEnd: handleCountdownEnd,
    onTimerStart: handleTimerStart
  });

  // Keep screen awake during timer (skip on web to avoid errors)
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
        } catch (e) {
          // Ignore errors
        }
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

  const recordLap = useCallback(() => {
    if (!isRunning || mode !== 'stopwatch') return;
    
    const currentTime = getTotalMs();
    const lapTime = currentTime - lastLapTimeRef.current;
    lastLapTimeRef.current = currentTime;
    
    const formatLapTime = (ms: number) => {
      const totalSeconds = Math.floor(ms / 1000);
      const h = Math.floor(totalSeconds / 3600);
      const m = Math.floor((totalSeconds % 3600) / 60);
      const s = totalSeconds % 60;
      const msVal = ms % 1000;
      const pad = (n: number, d: number = 2) => n.toString().padStart(d, '0');
      return `${pad(h)}:${pad(m)}:${pad(s)}.${pad(msVal, 3)}`;
    };
    
    const newLap: Lap = {
      lap: laps.length + 1,
      time: lapTime,
      formattedTime: formatLapTime(lapTime)
    };
    
    setLaps(prev => [newLap, ...prev]);
  }, [isRunning, mode, laps.length, getTotalMs]);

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

  const reset = useCallback(() => {
    resetTimer();
    setLaps([]);
    lastLapTimeRef.current = 0;
    setAlertTriggered(false);
  }, [resetTimer]);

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
          {t('runnerTimer')}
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
          milliseconds={milliseconds}
          showMilliseconds={true}
        />
      </View>

      {/* Laps Display */}
      {laps.length > 0 && (
        <View style={[styles.lapsContainer, { borderColor: theme.primary + '30' }]}>
          <Text style={[styles.lapsTitle, { color: theme.primary }]}>
            Laps ({laps.length})
          </Text>
          <FlatList
            data={laps}
            keyExtractor={(item) => item.lap.toString()}
            style={styles.lapsList}
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => (
              <View style={styles.lapItem}>
                <Text style={[styles.lapNumber, { color: theme.primary + '70' }]}>
                  Lap {item.lap}
                </Text>
                <Text style={[styles.lapTime, { color: theme.primary }]}>
                  {item.formattedTime}
                </Text>
              </View>
            )}
          />
        </View>
      )}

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
      <View style={styles.controlsContainer}>
        {/* Lap Button (Stopwatch mode) */}
        {mode === 'stopwatch' && (
          <TouchableOpacity
            style={[styles.controlButton, { backgroundColor: theme.primary + '20', borderColor: theme.primary }]}
            onPress={recordLap}
            disabled={!isRunning}
          >
            <Ionicons name="flag" size={24} color={isRunning ? theme.primary : theme.primary + '40'} />
            <Text style={[styles.controlText, { color: isRunning ? theme.primary : theme.primary + '40' }]}>
              Lap
            </Text>
          </TouchableOpacity>
        )}

        {/* Main Control */}
        {!isRunning ? (
          <TouchableOpacity
            style={[styles.mainButton, { backgroundColor: theme.primary }]}
            onPress={start}
          >
            <Ionicons name="play" size={32} color={theme.background} />
            <Text style={[styles.mainButtonText, { color: theme.background }]}>
              {t('start')}
            </Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={[styles.mainButton, { backgroundColor: '#EF4444' }]}
            onPress={stop}
          >
            <Ionicons name="pause" size={32} color="#fff" />
            <Text style={[styles.mainButtonText, { color: '#fff' }]}>
              {t('stop')}
            </Text>
          </TouchableOpacity>
        )}

        {/* Reset Button */}
        <TouchableOpacity
          style={[styles.controlButton, { borderColor: theme.primary }]}
          onPress={reset}
        >
          <Ionicons name="refresh" size={24} color={theme.primary} />
          <Text style={[styles.controlText, { color: theme.primary }]}>
            {t('reset')}
          </Text>
        </TouchableOpacity>
      </View>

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

      {/* Modals */}
      <ShareModal
        visible={showShareModal}
        onClose={() => setShowShareModal(false)}
        timeString={getFormattedTime()}
        timerType="runner"
      />

      <TimeInputModal
        visible={showTimeInput}
        onClose={() => setShowTimeInput(false)}
        onSetTime={handleSetTime}
        showMilliseconds={true}
      />

      <SaveTimeModal
        visible={showSaveModal}
        onClose={() => setShowSaveModal(false)}
        time={getTotalMs()}
        formattedTime={getFormattedTime()}
        timerType="runner"
        laps={laps.length > 0 ? laps : undefined}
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
    paddingVertical: 12,
  },
  timerContainer: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  lapsContainer: {
    marginHorizontal: 20,
    maxHeight: 150,
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  lapsTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  lapsList: {
    maxHeight: 100,
  },
  lapItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  lapNumber: {
    fontSize: 13,
  },
  lapTime: {
    fontSize: 14,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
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
  controlsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 16,
  },
  controlButton: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 16,
    borderWidth: 2,
    minWidth: 80,
    gap: 4,
  },
  controlText: {
    fontSize: 12,
    fontWeight: '600',
  },
  mainButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 50,
    gap: 8,
    minWidth: 140,
  },
  mainButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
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
});
