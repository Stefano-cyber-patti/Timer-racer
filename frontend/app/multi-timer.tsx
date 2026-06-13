import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TextInput,
  Modal,
  Vibration,
  Platform
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '../src/store/appStore';
import { useWorkoutStore } from '../src/store/workoutStore';
import { playRingtone } from '../src/utils/soundPlayer';

interface KitchenTimer {
  id: string;
  name: string;
  duration: number; // total seconds
  remaining: number; // remaining seconds
  isRunning: boolean;
  color: string;
  icon: string;
}

const COLORS = ['#EF4444', '#F97316', '#10B981', '#3B82F6', '#8B5CF6', '#EC4899'];
const ICONS = ['restaurant', 'pizza', 'cafe', 'wine', 'fish', 'nutrition'];

export default function MultiTimerScreen() {
  const router = useRouter();
  const { theme, language, soundEnabled, selectedRingtone } = useAppStore();
  const { alertSettings } = useWorkoutStore();
  
  const [timers, setTimers] = useState<KitchenTimer[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTimerName, setNewTimerName] = useState('');
  const [newTimerMinutes, setNewTimerMinutes] = useState('5');
  const [newTimerSeconds, setNewTimerSeconds] = useState('0');
  const [selectedColor, setSelectedColor] = useState(COLORS[0]);
  const [selectedIcon, setSelectedIcon] = useState(ICONS[0]);
  
  const intervalsRef = useRef<{ [key: string]: NodeJS.Timeout }>({});

  const t = {
    title: language === 'it' ? 'Multi Timer Cucina' : 'Kitchen Multi Timer',
    addTimer: language === 'it' ? 'Aggiungi Timer' : 'Add Timer',
    name: language === 'it' ? 'Nome' : 'Name',
    minutes: language === 'it' ? 'Minuti' : 'Minutes',
    seconds: language === 'it' ? 'Secondi' : 'Seconds',
    color: language === 'it' ? 'Colore' : 'Color',
    icon: language === 'it' ? 'Icona' : 'Icon',
    create: language === 'it' ? 'Crea' : 'Create',
    cancel: language === 'it' ? 'Annulla' : 'Cancel',
    noTimers: language === 'it' ? 'Nessun timer attivo' : 'No active timers',
    tapToAdd: language === 'it' ? 'Tocca + per aggiungere un timer' : 'Tap + to add a timer',
    done: language === 'it' ? 'Pronto!' : 'Done!',
    pasta: 'Pasta',
    sauce: language === 'it' ? 'Sugo' : 'Sauce',
    vegetables: language === 'it' ? 'Verdure' : 'Vegetables',
    meat: language === 'it' ? 'Carne' : 'Meat',
    rice: language === 'it' ? 'Riso' : 'Rice',
    eggs: language === 'it' ? 'Uova' : 'Eggs',
  };

  // Quick presets
  const presets = [
    { name: t.pasta, minutes: 10, color: '#F97316', icon: 'restaurant' },
    { name: t.sauce, minutes: 15, color: '#EF4444', icon: 'pizza' },
    { name: t.vegetables, minutes: 8, color: '#10B981', icon: 'nutrition' },
    { name: t.meat, minutes: 20, color: '#8B5CF6', icon: 'fish' },
    { name: t.rice, minutes: 18, color: '#3B82F6', icon: 'cafe' },
    { name: t.eggs, minutes: 7, color: '#EC4899', icon: 'wine' },
  ];

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const triggerAlert = useCallback((timer: KitchenTimer) => {
    if (soundEnabled) {
      playRingtone(selectedRingtone, true);
    }
    if (alertSettings.vibration) {
      Vibration.vibrate([0, 500, 200, 500, 200, 500]);
    }
    // Flash torch if enabled for cooking
    if (alertSettings.flashlightOnCooking && Platform.OS !== 'web') {
      // Torch flash would be handled here on native
    }
  }, [soundEnabled, selectedRingtone, alertSettings]);

  const startTimer = useCallback((id: string) => {
    setTimers(prev => prev.map(timer => {
      if (timer.id === id && !timer.isRunning && timer.remaining > 0) {
        return { ...timer, isRunning: true };
      }
      return timer;
    }));
  }, []);

  const pauseTimer = useCallback((id: string) => {
    setTimers(prev => prev.map(timer => {
      if (timer.id === id) {
        return { ...timer, isRunning: false };
      }
      return timer;
    }));
  }, []);

  const resetTimer = useCallback((id: string) => {
    setTimers(prev => prev.map(timer => {
      if (timer.id === id) {
        return { ...timer, remaining: timer.duration, isRunning: false };
      }
      return timer;
    }));
  }, []);

  const deleteTimer = useCallback((id: string) => {
    if (intervalsRef.current[id]) {
      clearInterval(intervalsRef.current[id]);
      delete intervalsRef.current[id];
    }
    setTimers(prev => prev.filter(timer => timer.id !== id));
  }, []);

  const addTimer = useCallback((name: string, minutes: number, seconds: number, color: string, icon: string) => {
    const totalSeconds = minutes * 60 + seconds;
    if (totalSeconds <= 0) return;

    const newTimer: KitchenTimer = {
      id: Date.now().toString(),
      name: name || `Timer ${timers.length + 1}`,
      duration: totalSeconds,
      remaining: totalSeconds,
      isRunning: false,
      color,
      icon
    };

    setTimers(prev => [...prev, newTimer]);
    setShowAddModal(false);
    setNewTimerName('');
    setNewTimerMinutes('5');
    setNewTimerSeconds('0');
  }, [timers.length]);

  const addPreset = useCallback((preset: typeof presets[0]) => {
    addTimer(preset.name, preset.minutes, 0, preset.color, preset.icon);
  }, [addTimer]);

  // Timer tick effect
  useEffect(() => {
    timers.forEach(timer => {
      if (timer.isRunning && !intervalsRef.current[timer.id]) {
        intervalsRef.current[timer.id] = setInterval(() => {
          setTimers(prev => prev.map(t => {
            if (t.id === timer.id && t.isRunning) {
              if (t.remaining <= 1) {
                // Timer finished
                clearInterval(intervalsRef.current[timer.id]);
                delete intervalsRef.current[timer.id];
                triggerAlert(t);
                return { ...t, remaining: 0, isRunning: false };
              }
              return { ...t, remaining: t.remaining - 1 };
            }
            return t;
          }));
        }, 1000);
      } else if (!timer.isRunning && intervalsRef.current[timer.id]) {
        clearInterval(intervalsRef.current[timer.id]);
        delete intervalsRef.current[timer.id];
      }
    });

    return () => {
      Object.values(intervalsRef.current).forEach(clearInterval);
    };
  }, [timers, triggerAlert]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      Object.values(intervalsRef.current).forEach(clearInterval);
    };
  }, []);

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

      {/* Quick Presets */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.presetsScroll}>
        {presets.map((preset, index) => (
          <TouchableOpacity
            key={index}
            style={[styles.presetBtn, { backgroundColor: preset.color + '20', borderColor: preset.color }]}
            onPress={() => addPreset(preset)}
          >
            <Ionicons name={preset.icon as any} size={18} color={preset.color} />
            <Text style={[styles.presetText, { color: preset.color }]}>{preset.name}</Text>
            <Text style={[styles.presetTime, { color: preset.color + '80' }]}>{preset.minutes}m</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Timers Grid */}
      <ScrollView style={styles.timersContainer} showsVerticalScrollIndicator={false}>
        {timers.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="timer-outline" size={64} color={theme.primary + '30'} />
            <Text style={[styles.emptyText, { color: theme.primary + '50' }]}>{t.noTimers}</Text>
            <Text style={[styles.emptyHint, { color: theme.primary + '30' }]}>{t.tapToAdd}</Text>
          </View>
        ) : (
          <View style={styles.timersGrid}>
            {timers.map((timer) => (
              <View
                key={timer.id}
                style={[
                  styles.timerCard,
                  { 
                    backgroundColor: timer.remaining === 0 ? '#10B98120' : timer.color + '15',
                    borderColor: timer.remaining === 0 ? '#10B981' : timer.color
                  }
                ]}
              >
                {/* Delete button */}
                <TouchableOpacity
                  style={styles.deleteBtn}
                  onPress={() => deleteTimer(timer.id)}
                >
                  <Ionicons name="close" size={18} color={theme.primary + '50'} />
                </TouchableOpacity>

                <View style={[styles.timerIcon, { backgroundColor: timer.color + '25' }]}>
                  <Ionicons 
                    name={timer.remaining === 0 ? 'checkmark-circle' : timer.icon as any} 
                    size={28} 
                    color={timer.remaining === 0 ? '#10B981' : timer.color} 
                  />
                </View>

                <Text style={[styles.timerName, { color: theme.primary }]} numberOfLines={1}>
                  {timer.remaining === 0 ? t.done : timer.name}
                </Text>

                <Text style={[
                  styles.timerTime, 
                  { color: timer.remaining === 0 ? '#10B981' : timer.color }
                ]}>
                  {formatTime(timer.remaining)}
                </Text>

                {/* Progress bar */}
                <View style={[styles.progressBar, { backgroundColor: timer.color + '20' }]}>
                  <View 
                    style={[
                      styles.progressFill, 
                      { 
                        backgroundColor: timer.remaining === 0 ? '#10B981' : timer.color,
                        width: `${((timer.duration - timer.remaining) / timer.duration) * 100}%`
                      }
                    ]} 
                  />
                </View>

                {/* Controls */}
                <View style={styles.timerControls}>
                  {timer.remaining > 0 ? (
                    <>
                      <TouchableOpacity
                        style={[styles.controlBtn, { backgroundColor: timer.color }]}
                        onPress={() => timer.isRunning ? pauseTimer(timer.id) : startTimer(timer.id)}
                      >
                        <Ionicons 
                          name={timer.isRunning ? 'pause' : 'play'} 
                          size={20} 
                          color="#fff" 
                        />
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[styles.controlBtn, { backgroundColor: theme.primary + '20' }]}
                        onPress={() => resetTimer(timer.id)}
                      >
                        <Ionicons name="refresh" size={18} color={theme.primary} />
                      </TouchableOpacity>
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
            ))}
          </View>
        )}
        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Add Timer Modal */}
      <Modal visible={showAddModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: theme.background }]}>
            <Text style={[styles.modalTitle, { color: theme.primary }]}>{t.addTimer}</Text>

            {/* Name Input */}
            <Text style={[styles.inputLabel, { color: theme.primary + '80' }]}>{t.name}</Text>
            <TextInput
              style={[styles.input, { backgroundColor: theme.primary + '10', color: theme.primary, borderColor: theme.primary + '30' }]}
              value={newTimerName}
              onChangeText={setNewTimerName}
              placeholder="Pasta, Sugo, etc."
              placeholderTextColor={theme.primary + '50'}
            />

            {/* Time Inputs */}
            <View style={styles.timeInputs}>
              <View style={styles.timeInputGroup}>
                <Text style={[styles.inputLabel, { color: theme.primary + '80' }]}>{t.minutes}</Text>
                <TextInput
                  style={[styles.timeInput, { backgroundColor: theme.primary + '10', color: theme.primary, borderColor: theme.primary + '30' }]}
                  value={newTimerMinutes}
                  onChangeText={setNewTimerMinutes}
                  keyboardType="numeric"
                  maxLength={3}
                />
              </View>
              <View style={styles.timeInputGroup}>
                <Text style={[styles.inputLabel, { color: theme.primary + '80' }]}>{t.seconds}</Text>
                <TextInput
                  style={[styles.timeInput, { backgroundColor: theme.primary + '10', color: theme.primary, borderColor: theme.primary + '30' }]}
                  value={newTimerSeconds}
                  onChangeText={setNewTimerSeconds}
                  keyboardType="numeric"
                  maxLength={2}
                />
              </View>
            </View>

            {/* Color Selection */}
            <Text style={[styles.inputLabel, { color: theme.primary + '80' }]}>{t.color}</Text>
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

            {/* Icon Selection */}
            <Text style={[styles.inputLabel, { color: theme.primary + '80' }]}>{t.icon}</Text>
            <View style={styles.iconPicker}>
              {ICONS.map((icon) => (
                <TouchableOpacity
                  key={icon}
                  style={[
                    styles.iconBtn,
                    { backgroundColor: theme.primary + '10' },
                    selectedIcon === icon && { backgroundColor: selectedColor + '30' }
                  ]}
                  onPress={() => setSelectedIcon(icon)}
                >
                  <Ionicons 
                    name={icon as any} 
                    size={24} 
                    color={selectedIcon === icon ? selectedColor : theme.primary + '60'} 
                  />
                </TouchableOpacity>
              ))}
            </View>

            {/* Buttons */}
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: theme.primary + '15' }]}
                onPress={() => setShowAddModal(false)}
              >
                <Text style={[styles.modalBtnText, { color: theme.primary }]}>{t.cancel}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: selectedColor }]}
                onPress={() => addTimer(
                  newTimerName,
                  parseInt(newTimerMinutes) || 0,
                  parseInt(newTimerSeconds) || 0,
                  selectedColor,
                  selectedIcon
                )}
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
  presetsScroll: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  presetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    marginRight: 10,
    gap: 6,
  },
  presetText: {
    fontSize: 13,
    fontWeight: '600',
  },
  presetTime: {
    fontSize: 11,
  },
  timersContainer: {
    flex: 1,
    paddingHorizontal: 16,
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
  timersGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  timerCard: {
    width: '47%',
    padding: 16,
    borderRadius: 16,
    borderWidth: 2,
    alignItems: 'center',
  },
  deleteBtn: {
    position: 'absolute',
    top: 8,
    right: 8,
    padding: 4,
  },
  timerIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  timerName: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  timerTime: {
    fontSize: 28,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  progressBar: {
    width: '100%',
    height: 4,
    borderRadius: 2,
    marginTop: 12,
    marginBottom: 12,
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
  timerControls: {
    flexDirection: 'row',
    gap: 8,
    width: '100%',
  },
  controlBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 10,
    gap: 6,
  },
  restartText: {
    color: '#fff',
    fontSize: 13,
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
  timeInputs: {
    flexDirection: 'row',
    gap: 16,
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
    gap: 12,
  },
  colorBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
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
  iconPicker: {
    flexDirection: 'row',
    gap: 10,
  },
  iconBtn: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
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
