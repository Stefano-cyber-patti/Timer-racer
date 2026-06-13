import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Modal,
  TextInput,
  Vibration,
  Alert
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAppStore } from '../src/store/appStore';
import { useWorkoutStore } from '../src/store/workoutStore';
import { playRingtone } from '../src/utils/soundPlayer';

interface ActiveTimer {
  id: string;
  name: string;
  type: 'stopwatch' | 'countdown';
  category: 'sport' | 'cooking' | 'general';
  color: string;
  // Timer state
  isRunning: boolean;
  startedAt: number;
  pausedElapsed: number;
  countdownTarget: number; // only for countdown
  // Display
  displayTime: string;
  totalMs: number;
}

const COLORS = ['#3B82F6', '#10B981', '#F97316', '#EF4444', '#8B5CF6', '#EC4899', '#14B8A6', '#F59E0B'];
const STORAGE_KEY = 'timer_run_multi_timers';

export default function MultipleTimersScreen() {
  const router = useRouter();
  const { theme, language, soundEnabled, selectedRingtone } = useAppStore();
  const { alertSettings } = useWorkoutStore();
  
  const [timers, setTimers] = useState<ActiveTimer[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTimerName, setNewTimerName] = useState('');
  const [newTimerType, setNewTimerType] = useState<'stopwatch' | 'countdown'>('stopwatch');
  const [newTimerCategory, setNewTimerCategory] = useState<'sport' | 'cooking' | 'general'>('general');
  const [countdownMinutes, setCountdownMinutes] = useState('5');
  const [countdownSeconds, setCountdownSeconds] = useState('0');
  const [selectedColor, setSelectedColor] = useState(COLORS[0]);
  
  const intervalsRef = useRef<{ [key: string]: NodeJS.Timeout }>({});

  const t = {
    title: language === 'it' ? 'Timer Multipli' : 'Multiple Timers',
    addTimer: language === 'it' ? 'Aggiungi Timer' : 'Add Timer',
    stopwatch: language === 'it' ? 'Cronometro' : 'Stopwatch',
    countdown: language === 'it' ? 'Conto alla rovescia' : 'Countdown',
    name: language === 'it' ? 'Nome' : 'Name',
    category: language === 'it' ? 'Categoria' : 'Category',
    sport: language === 'it' ? 'Sport' : 'Sport',
    cooking: language === 'it' ? 'Cucina' : 'Cooking',
    general: language === 'it' ? 'Generale' : 'General',
    minutes: language === 'it' ? 'Minuti' : 'Minutes',
    seconds: language === 'it' ? 'Secondi' : 'Seconds',
    create: language === 'it' ? 'Crea' : 'Create',
    cancel: language === 'it' ? 'Annulla' : 'Cancel',
    noTimers: language === 'it' ? 'Nessun timer attivo' : 'No active timers',
    tapToAdd: language === 'it' ? 'Tocca + per aggiungere timer' : 'Tap + to add timers',
    startAll: language === 'it' ? 'Avvia Tutti' : 'Start All',
    pauseAll: language === 'it' ? 'Pausa Tutti' : 'Pause All',
    stopAll: language === 'it' ? 'Ferma Tutti' : 'Stop All',
    resetAll: language === 'it' ? 'Reset Tutti' : 'Reset All',
    save: language === 'it' ? 'Salva' : 'Save',
    done: language === 'it' ? 'Completato!' : 'Done!',
  };

  // Load timers from storage
  useEffect(() => {
    loadTimers();
    return () => {
      // Cleanup intervals
      Object.values(intervalsRef.current).forEach(clearInterval);
    };
  }, []);

  // Save timers to storage whenever they change
  useEffect(() => {
    saveTimers();
  }, [timers]);

  const loadTimers = async () => {
    try {
      const saved = await AsyncStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        // Recalculate times if any were running
        const updated = parsed.map((timer: ActiveTimer) => {
          if (timer.isRunning) {
            const elapsed = timer.pausedElapsed + (Date.now() - timer.startedAt);
            return {
              ...timer,
              totalMs: timer.type === 'countdown' ? Math.max(0, timer.countdownTarget - elapsed) : elapsed,
              displayTime: formatTime(timer.type === 'countdown' ? Math.max(0, timer.countdownTarget - elapsed) : elapsed)
            };
          }
          return timer;
        });
        setTimers(updated);
        // Restart intervals for running timers
        updated.forEach((timer: ActiveTimer) => {
          if (timer.isRunning) {
            startTimerInterval(timer.id);
          }
        });
      }
    } catch (e) {
      console.error('Failed to load timers:', e);
    }
  };

  const saveTimers = async () => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(timers));
    } catch (e) {
      console.error('Failed to save timers:', e);
    }
  };

  const formatTime = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    const milliseconds = Math.floor((ms % 1000) / 10);
    
    if (hours > 0) {
      return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}.${milliseconds.toString().padStart(2, '0')}`;
  };

  const triggerAlert = useCallback((timer: ActiveTimer) => {
    if (soundEnabled) {
      playRingtone(selectedRingtone, true);
    }
    if (alertSettings.vibration) {
      Vibration.vibrate([0, 500, 200, 500]);
    }
  }, [soundEnabled, selectedRingtone, alertSettings]);

  const startTimerInterval = useCallback((id: string) => {
    if (intervalsRef.current[id]) {
      clearInterval(intervalsRef.current[id]);
    }

    intervalsRef.current[id] = setInterval(() => {
      setTimers(prev => prev.map(timer => {
        if (timer.id === id && timer.isRunning) {
          const elapsed = timer.pausedElapsed + (Date.now() - timer.startedAt);
          
          if (timer.type === 'countdown') {
            const remaining = timer.countdownTarget - elapsed;
            if (remaining <= 0) {
              // Timer finished
              clearInterval(intervalsRef.current[id]);
              delete intervalsRef.current[id];
              triggerAlert(timer);
              // Save to history
              saveToHistory(timer, timer.countdownTarget);
              return {
                ...timer,
                isRunning: false,
                totalMs: 0,
                displayTime: t.done
              };
            }
            return {
              ...timer,
              totalMs: remaining,
              displayTime: formatTime(remaining)
            };
          } else {
            return {
              ...timer,
              totalMs: elapsed,
              displayTime: formatTime(elapsed)
            };
          }
        }
        return timer;
      }));
    }, 50);
  }, [triggerAlert, t.done]);

  const saveToHistory = async (timer: ActiveTimer, timeMs: number) => {
    try {
      const historyKey = 'timer_run_history';
      const existing = await AsyncStorage.getItem(historyKey);
      const history = existing ? JSON.parse(existing) : [];
      
      const entry = {
        id: Date.now().toString(),
        name: timer.name,
        category: timer.category,
        type: timer.type,
        time: timeMs,
        formattedTime: formatTime(timeMs),
        date: new Date().toISOString(),
        color: timer.color
      };
      
      history.unshift(entry);
      // Keep only last 500 entries
      if (history.length > 500) {
        history.pop();
      }
      
      await AsyncStorage.setItem(historyKey, JSON.stringify(history));
    } catch (e) {
      console.error('Failed to save to history:', e);
    }
  };

  const addTimer = () => {
    const countdownMs = (parseInt(countdownMinutes) || 0) * 60000 + (parseInt(countdownSeconds) || 0) * 1000;
    
    if (newTimerType === 'countdown' && countdownMs <= 0) {
      Alert.alert('Error', language === 'it' ? 'Imposta un tempo valido' : 'Set a valid time');
      return;
    }

    const newTimer: ActiveTimer = {
      id: Date.now().toString(),
      name: newTimerName || `${t[newTimerType]} ${timers.length + 1}`,
      type: newTimerType,
      category: newTimerCategory,
      color: selectedColor,
      isRunning: false,
      startedAt: 0,
      pausedElapsed: 0,
      countdownTarget: countdownMs,
      displayTime: newTimerType === 'countdown' ? formatTime(countdownMs) : '00:00.00',
      totalMs: newTimerType === 'countdown' ? countdownMs : 0
    };

    setTimers(prev => [...prev, newTimer]);
    setShowAddModal(false);
    resetForm();
  };

  const resetForm = () => {
    setNewTimerName('');
    setNewTimerType('stopwatch');
    setNewTimerCategory('general');
    setCountdownMinutes('5');
    setCountdownSeconds('0');
    setSelectedColor(COLORS[Math.floor(Math.random() * COLORS.length)]);
  };

  // Individual timer controls
  const startTimer = (id: string) => {
    setTimers(prev => prev.map(timer => {
      if (timer.id === id && !timer.isRunning) {
        startTimerInterval(id);
        return {
          ...timer,
          isRunning: true,
          startedAt: Date.now()
        };
      }
      return timer;
    }));
  };

  const pauseTimer = (id: string) => {
    setTimers(prev => prev.map(timer => {
      if (timer.id === id && timer.isRunning) {
        if (intervalsRef.current[id]) {
          clearInterval(intervalsRef.current[id]);
          delete intervalsRef.current[id];
        }
        return {
          ...timer,
          isRunning: false,
          pausedElapsed: timer.pausedElapsed + (Date.now() - timer.startedAt)
        };
      }
      return timer;
    }));
  };

  const resetTimer = (id: string) => {
    if (intervalsRef.current[id]) {
      clearInterval(intervalsRef.current[id]);
      delete intervalsRef.current[id];
    }
    setTimers(prev => prev.map(timer => {
      if (timer.id === id) {
        return {
          ...timer,
          isRunning: false,
          startedAt: 0,
          pausedElapsed: 0,
          totalMs: timer.type === 'countdown' ? timer.countdownTarget : 0,
          displayTime: timer.type === 'countdown' ? formatTime(timer.countdownTarget) : '00:00.00'
        };
      }
      return timer;
    }));
  };

  const deleteTimer = (id: string) => {
    if (intervalsRef.current[id]) {
      clearInterval(intervalsRef.current[id]);
      delete intervalsRef.current[id];
    }
    setTimers(prev => prev.filter(t => t.id !== id));
  };

  const saveTimer = async (timer: ActiveTimer) => {
    await saveToHistory(timer, timer.totalMs);
    Alert.alert(
      language === 'it' ? 'Salvato!' : 'Saved!',
      language === 'it' ? 'Tempo salvato nella cronologia' : 'Time saved to history'
    );
  };

  // Global controls
  const startAll = () => {
    timers.forEach(timer => {
      if (!timer.isRunning && (timer.type === 'stopwatch' || timer.totalMs > 0)) {
        startTimer(timer.id);
      }
    });
  };

  const pauseAll = () => {
    timers.forEach(timer => {
      if (timer.isRunning) {
        pauseTimer(timer.id);
      }
    });
  };

  const resetAll = () => {
    timers.forEach(timer => {
      resetTimer(timer.id);
    });
  };

  const hasRunningTimers = timers.some(t => t.isRunning);
  const hasPausedTimers = timers.some(t => !t.isRunning && t.pausedElapsed > 0);

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'sport': return 'fitness';
      case 'cooking': return 'restaurant';
      default: return 'timer';
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={theme.primary} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: theme.primary }]}>{t.title}</Text>
        <TouchableOpacity 
          style={[styles.addBtn, { backgroundColor: theme.primary }]}
          onPress={() => setShowAddModal(true)}
        >
          <Ionicons name="add" size={24} color={theme.background} />
        </TouchableOpacity>
      </View>

      {/* Global Controls */}
      {timers.length > 0 && (
        <View style={[styles.globalControls, { borderColor: theme.primary + '20' }]}>
          <TouchableOpacity
            style={[styles.globalBtn, { backgroundColor: '#10B98120' }]}
            onPress={startAll}
            disabled={timers.every(t => t.isRunning)}
          >
            <Ionicons name="play" size={18} color="#10B981" />
            <Text style={[styles.globalBtnText, { color: '#10B981' }]}>{t.startAll}</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.globalBtn, { backgroundColor: '#F59E0B20' }]}
            onPress={pauseAll}
            disabled={!hasRunningTimers}
          >
            <Ionicons name="pause" size={18} color="#F59E0B" />
            <Text style={[styles.globalBtnText, { color: '#F59E0B' }]}>{t.pauseAll}</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.globalBtn, { backgroundColor: '#EF444420' }]}
            onPress={resetAll}
          >
            <Ionicons name="refresh" size={18} color="#EF4444" />
            <Text style={[styles.globalBtnText, { color: '#EF4444' }]}>{t.resetAll}</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Timers List */}
      <ScrollView style={styles.timersList} showsVerticalScrollIndicator={false}>
        {timers.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="layers-outline" size={64} color={theme.primary + '30'} />
            <Text style={[styles.emptyText, { color: theme.primary + '50' }]}>{t.noTimers}</Text>
            <Text style={[styles.emptyHint, { color: theme.primary + '30' }]}>{t.tapToAdd}</Text>
          </View>
        ) : (
          timers.map((timer) => (
            <View
              key={timer.id}
              style={[
                styles.timerCard,
                { 
                  backgroundColor: timer.color + '10',
                  borderColor: timer.color,
                  borderLeftWidth: 4
                }
              ]}
            >
              {/* Timer Header */}
              <View style={styles.timerHeader}>
                <View style={styles.timerInfo}>
                  <Ionicons 
                    name={getCategoryIcon(timer.category) as any} 
                    size={20} 
                    color={timer.color} 
                  />
                  <Text style={[styles.timerName, { color: theme.primary }]} numberOfLines={1}>
                    {timer.name}
                  </Text>
                  <View style={[styles.typeBadge, { backgroundColor: timer.color + '30' }]}>
                    <Text style={[styles.typeBadgeText, { color: timer.color }]}>
                      {timer.type === 'stopwatch' ? '⏱️' : '⏳'}
                    </Text>
                  </View>
                </View>
                <TouchableOpacity onPress={() => deleteTimer(timer.id)}>
                  <Ionicons name="close-circle" size={24} color={theme.primary + '40'} />
                </TouchableOpacity>
              </View>

              {/* Timer Display */}
              <Text style={[
                styles.timerDisplay, 
                { color: timer.displayTime === t.done ? '#10B981' : timer.color }
              ]}>
                {timer.displayTime}
              </Text>

              {/* Timer Controls */}
              <View style={styles.timerControls}>
                {timer.displayTime !== t.done ? (
                  <>
                    <TouchableOpacity
                      style={[styles.controlBtn, { backgroundColor: timer.isRunning ? '#F59E0B' : '#10B981' }]}
                      onPress={() => timer.isRunning ? pauseTimer(timer.id) : startTimer(timer.id)}
                    >
                      <Ionicons name={timer.isRunning ? 'pause' : 'play'} size={20} color="#fff" />
                    </TouchableOpacity>
                    
                    <TouchableOpacity
                      style={[styles.controlBtn, { backgroundColor: theme.primary + '20' }]}
                      onPress={() => resetTimer(timer.id)}
                    >
                      <Ionicons name="refresh" size={20} color={theme.primary} />
                    </TouchableOpacity>

                    {timer.type === 'stopwatch' && timer.totalMs > 0 && (
                      <TouchableOpacity
                        style={[styles.controlBtn, { backgroundColor: '#3B82F620' }]}
                        onPress={() => saveTimer(timer)}
                      >
                        <Ionicons name="save" size={20} color="#3B82F6" />
                      </TouchableOpacity>
                    )}
                  </>
                ) : (
                  <TouchableOpacity
                    style={[styles.controlBtn, { backgroundColor: '#10B981', flex: 1 }]}
                    onPress={() => resetTimer(timer.id)}
                  >
                    <Ionicons name="refresh" size={20} color="#fff" />
                    <Text style={styles.restartText}>Restart</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          ))
        )}
        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Add Timer Modal */}
      <Modal visible={showAddModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: theme.background }]}>
            <Text style={[styles.modalTitle, { color: theme.primary }]}>{t.addTimer}</Text>

            {/* Timer Type */}
            <View style={styles.typeSelector}>
              <TouchableOpacity
                style={[
                  styles.typeBtn,
                  { borderColor: theme.primary + '30' },
                  newTimerType === 'stopwatch' && { backgroundColor: theme.primary, borderColor: theme.primary }
                ]}
                onPress={() => setNewTimerType('stopwatch')}
              >
                <Text style={{ fontSize: 20 }}>⏱️</Text>
                <Text style={[
                  styles.typeBtnText,
                  { color: newTimerType === 'stopwatch' ? theme.background : theme.primary }
                ]}>{t.stopwatch}</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[
                  styles.typeBtn,
                  { borderColor: theme.primary + '30' },
                  newTimerType === 'countdown' && { backgroundColor: theme.primary, borderColor: theme.primary }
                ]}
                onPress={() => setNewTimerType('countdown')}
              >
                <Text style={{ fontSize: 20 }}>⏳</Text>
                <Text style={[
                  styles.typeBtnText,
                  { color: newTimerType === 'countdown' ? theme.background : theme.primary }
                ]}>{t.countdown}</Text>
              </TouchableOpacity>
            </View>

            {/* Name */}
            <Text style={[styles.inputLabel, { color: theme.primary + '80' }]}>{t.name}</Text>
            <TextInput
              style={[styles.input, { backgroundColor: theme.primary + '10', color: theme.primary, borderColor: theme.primary + '30' }]}
              value={newTimerName}
              onChangeText={setNewTimerName}
              placeholder={language === 'it' ? 'Nome timer...' : 'Timer name...'}
              placeholderTextColor={theme.primary + '50'}
            />

            {/* Category */}
            <Text style={[styles.inputLabel, { color: theme.primary + '80' }]}>{t.category}</Text>
            <View style={styles.categorySelector}>
              {(['sport', 'cooking', 'general'] as const).map((cat) => (
                <TouchableOpacity
                  key={cat}
                  style={[
                    styles.categoryBtn,
                    { borderColor: theme.primary + '30' },
                    newTimerCategory === cat && { backgroundColor: selectedColor, borderColor: selectedColor }
                  ]}
                  onPress={() => setNewTimerCategory(cat)}
                >
                  <Ionicons 
                    name={getCategoryIcon(cat) as any} 
                    size={18} 
                    color={newTimerCategory === cat ? '#fff' : theme.primary} 
                  />
                  <Text style={[
                    styles.categoryBtnText,
                    { color: newTimerCategory === cat ? '#fff' : theme.primary }
                  ]}>{t[cat]}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Countdown Time */}
            {newTimerType === 'countdown' && (
              <View style={styles.timeInputs}>
                <View style={styles.timeInputGroup}>
                  <Text style={[styles.inputLabel, { color: theme.primary + '80' }]}>{t.minutes}</Text>
                  <TextInput
                    style={[styles.timeInput, { backgroundColor: theme.primary + '10', color: theme.primary, borderColor: theme.primary + '30' }]}
                    value={countdownMinutes}
                    onChangeText={setCountdownMinutes}
                    keyboardType="numeric"
                    maxLength={3}
                  />
                </View>
                <View style={styles.timeInputGroup}>
                  <Text style={[styles.inputLabel, { color: theme.primary + '80' }]}>{t.seconds}</Text>
                  <TextInput
                    style={[styles.timeInput, { backgroundColor: theme.primary + '10', color: theme.primary, borderColor: theme.primary + '30' }]}
                    value={countdownSeconds}
                    onChangeText={setCountdownSeconds}
                    keyboardType="numeric"
                    maxLength={2}
                  />
                </View>
              </View>
            )}

            {/* Color */}
            <Text style={[styles.inputLabel, { color: theme.primary + '80' }]}>Color</Text>
            <View style={styles.colorPicker}>
              {COLORS.map((color) => (
                <TouchableOpacity
                  key={color}
                  style={[
                    styles.colorBtn,
                    { backgroundColor: color },
                    selectedColor === color && styles.colorBtnSelected
                  ]}
                  onPress={() => setSelectedColor(color)}
                />
              ))}
            </View>

            {/* Buttons */}
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: theme.primary + '15' }]}
                onPress={() => { setShowAddModal(false); resetForm(); }}
              >
                <Text style={[styles.modalBtnText, { color: theme.primary }]}>{t.cancel}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: selectedColor }]}
                onPress={addTimer}
              >
                <Text style={[styles.modalBtnText, { color: '#fff' }]}>{t.create}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
  },
  backBtn: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
  },
  addBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  globalControls: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
    borderBottomWidth: 1,
  },
  globalBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 10,
    gap: 6,
  },
  globalBtnText: {
    fontSize: 12,
    fontWeight: '600',
  },
  timersList: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16,
  },
  emptyHint: {
    fontSize: 14,
    marginTop: 8,
  },
  timerCard: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
  },
  timerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  timerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 8,
  },
  timerName: {
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
  },
  typeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  typeBadgeText: {
    fontSize: 12,
  },
  timerDisplay: {
    fontSize: 42,
    fontWeight: '700',
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
    marginBottom: 16,
  },
  timerControls: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
  },
  controlBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
    gap: 8,
  },
  restartText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 20,
    textAlign: 'center',
  },
  typeSelector: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  typeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    gap: 8,
  },
  typeBtnText: {
    fontSize: 14,
    fontWeight: '600',
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '500',
    marginBottom: 8,
    marginTop: 12,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
  },
  categorySelector: {
    flexDirection: 'row',
    gap: 10,
  },
  categoryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    gap: 6,
  },
  categoryBtnText: {
    fontSize: 12,
    fontWeight: '600',
  },
  timeInputs: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 8,
  },
  timeInputGroup: {
    flex: 1,
  },
  timeInput: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    fontSize: 20,
    textAlign: 'center',
    fontWeight: '600',
  },
  colorPicker: {
    flexDirection: 'row',
    gap: 10,
    flexWrap: 'wrap',
  },
  colorBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
  },
  colorBtnSelected: {
    borderWidth: 3,
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 24,
  },
  modalBtn: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  modalBtnText: {
    fontSize: 16,
    fontWeight: '600',
  },
});
