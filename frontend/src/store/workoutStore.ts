import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Timer item in a workout set
export interface TimerItem {
  id: string;
  type: 'countdown' | 'pause';
  duration: number; // in seconds
  name: string;
  color?: string;
}

// Workout Set
export interface WorkoutSet {
  id: string;
  name: string;
  items: TimerItem[];
  rounds: number;
  createdAt: number;
}

// Saved time record with notes
export interface SavedTime {
  id: string;
  time: number; // in milliseconds
  formattedTime: string;
  timerType: 'standard' | 'runner' | 'workout';
  date: number;
  note?: string;
  voiceNoteUri?: string;
  category?: string;
  laps?: { lap: number; time: number; formattedTime: string }[];
}

// Alert settings with more options
export interface AlertSettings {
  enabled: boolean;
  alertTime: number; // seconds before end
  sound: boolean;
  vibration: boolean;
  // New options
  alertOnStart: boolean; // Alert when timer starts
  vibrationPattern: 'short' | 'medium' | 'long' | 'pulse'; // Vibration pattern
  vibrationIntensity: 'low' | 'medium' | 'high'; // Intensity (conceptual, not all devices support)
  flashlightOnEnd: boolean; // Flash torch when timer ends
  flashlightOnCooking: boolean; // Flash torch for cooking timers
  // Voice Coach
  voiceCoachEnabled: boolean;
  voiceAnnounceStart: boolean;
  voiceAnnounceHalfway: boolean;
  voiceAnnounceLast30: boolean;
  voiceAnnounceLast10: boolean;
  voiceAnnounceCountdown: boolean;
  voiceAnnounceEnd: boolean;
}

// Vibration patterns (duration arrays in ms)
export const vibrationPatterns = {
  short: [0, 100],
  medium: [0, 200, 100, 200],
  long: [0, 400, 200, 400],
  pulse: [0, 100, 50, 100, 50, 100],
};

// Custom ringtone
export interface CustomRingtone {
  id: string;
  name: string;
  uri: string;
  type: 'local' | 'recorded' | 'preset';
}

// Preset workout templates
export const workoutTemplates: { id: string; name: string; description: string; set: Omit<WorkoutSet, 'id' | 'createdAt'> }[] = [
  {
    id: 'hiit-30-10',
    name: 'HIIT 30/10',
    description: '30s work, 10s rest x 8 rounds',
    set: {
      name: 'HIIT 30/10',
      rounds: 8,
      items: [
        { id: '1', type: 'countdown', duration: 30, name: 'Work', color: '#EF4444' },
        { id: '2', type: 'pause', duration: 10, name: 'Rest', color: '#10B981' }
      ]
    }
  },
  {
    id: 'tabata',
    name: 'Tabata',
    description: '20s work, 10s rest x 8 rounds',
    set: {
      name: 'Tabata',
      rounds: 8,
      items: [
        { id: '1', type: 'countdown', duration: 20, name: 'Work', color: '#F97316' },
        { id: '2', type: 'pause', duration: 10, name: 'Rest', color: '#06B6D4' }
      ]
    }
  },
  {
    id: 'pomodoro',
    name: 'Pomodoro',
    description: '25min work, 5min break x 4 rounds',
    set: {
      name: 'Pomodoro',
      rounds: 4,
      items: [
        { id: '1', type: 'countdown', duration: 1500, name: 'Focus', color: '#EF4444' },
        { id: '2', type: 'pause', duration: 300, name: 'Break', color: '#10B981' }
      ]
    }
  },
  {
    id: 'emom',
    name: 'EMOM',
    description: 'Every Minute on the Minute x 10',
    set: {
      name: 'EMOM',
      rounds: 10,
      items: [
        { id: '1', type: 'countdown', duration: 60, name: 'Work', color: '#8B5CF6' }
      ]
    }
  },
  {
    id: 'amrap',
    name: 'AMRAP 20',
    description: 'As Many Rounds As Possible in 20min',
    set: {
      name: 'AMRAP 20',
      rounds: 1,
      items: [
        { id: '1', type: 'countdown', duration: 1200, name: 'AMRAP', color: '#EC4899' }
      ]
    }
  },
  {
    id: 'boxing',
    name: 'Boxing Rounds',
    description: '3min rounds, 1min rest x 12',
    set: {
      name: 'Boxing',
      rounds: 12,
      items: [
        { id: '1', type: 'countdown', duration: 180, name: 'Round', color: '#EF4444' },
        { id: '2', type: 'pause', duration: 60, name: 'Rest', color: '#3B82F6' }
      ]
    }
  }
];

interface WorkoutState {
  workoutSets: WorkoutSet[];
  savedTimes: SavedTime[];
  customRingtones: CustomRingtone[];
  alertSettings: AlertSettings;
  keepScreenAwake: boolean;
  
  // Actions
  addWorkoutSet: (set: Omit<WorkoutSet, 'id' | 'createdAt'>) => void;
  updateWorkoutSet: (id: string, set: Partial<WorkoutSet>) => void;
  deleteWorkoutSet: (id: string) => void;
  
  addSavedTime: (time: Omit<SavedTime, 'id'>) => void;
  updateSavedTime: (id: string, data: Partial<SavedTime>) => void;
  deleteSavedTime: (id: string) => void;
  
  addCustomRingtone: (ringtone: Omit<CustomRingtone, 'id'>) => void;
  deleteCustomRingtone: (id: string) => void;
  
  setAlertSettings: (settings: Partial<AlertSettings>) => void;
  setKeepScreenAwake: (value: boolean) => void;
  
  loadWorkoutData: () => Promise<void>;
}

const generateId = () => Math.random().toString(36).substring(2, 15);

export const useWorkoutStore = create<WorkoutState>((set, get) => ({
  workoutSets: [],
  savedTimes: [],
  customRingtones: [],
  alertSettings: {
    enabled: true,
    alertTime: 10,
    sound: true,
    vibration: true,
    alertOnStart: false,
    vibrationPattern: 'medium',
    vibrationIntensity: 'medium',
    flashlightOnEnd: false,
    flashlightOnCooking: true,
    voiceCoachEnabled: false,
    voiceAnnounceStart: true,
    voiceAnnounceHalfway: true,
    voiceAnnounceLast30: true,
    voiceAnnounceLast10: true,
    voiceAnnounceCountdown: true,
    voiceAnnounceEnd: true
  },
  keepScreenAwake: true,

  addWorkoutSet: async (workoutSet) => {
    const newSet: WorkoutSet = {
      ...workoutSet,
      id: generateId(),
      createdAt: Date.now()
    };
    const updated = [...get().workoutSets, newSet];
    set({ workoutSets: updated });
    await AsyncStorage.setItem('timer_run_workout_sets', JSON.stringify(updated));
  },

  updateWorkoutSet: async (id, data) => {
    const updated = get().workoutSets.map(s => s.id === id ? { ...s, ...data } : s);
    set({ workoutSets: updated });
    await AsyncStorage.setItem('timer_run_workout_sets', JSON.stringify(updated));
  },

  deleteWorkoutSet: async (id) => {
    const updated = get().workoutSets.filter(s => s.id !== id);
    set({ workoutSets: updated });
    await AsyncStorage.setItem('timer_run_workout_sets', JSON.stringify(updated));
  },

  addSavedTime: async (time) => {
    const newTime: SavedTime = { ...time, id: generateId() };
    const updated = [newTime, ...get().savedTimes];
    set({ savedTimes: updated });
    await AsyncStorage.setItem('timer_run_saved_times', JSON.stringify(updated));
  },

  updateSavedTime: async (id, data) => {
    const updated = get().savedTimes.map(t => t.id === id ? { ...t, ...data } : t);
    set({ savedTimes: updated });
    await AsyncStorage.setItem('timer_run_saved_times', JSON.stringify(updated));
  },

  deleteSavedTime: async (id) => {
    const updated = get().savedTimes.filter(t => t.id !== id);
    set({ savedTimes: updated });
    await AsyncStorage.setItem('timer_run_saved_times', JSON.stringify(updated));
  },

  addCustomRingtone: async (ringtone) => {
    const newRingtone: CustomRingtone = { ...ringtone, id: generateId() };
    const updated = [...get().customRingtones, newRingtone];
    set({ customRingtones: updated });
    await AsyncStorage.setItem('timer_run_custom_ringtones', JSON.stringify(updated));
  },

  deleteCustomRingtone: async (id) => {
    const updated = get().customRingtones.filter(r => r.id !== id);
    set({ customRingtones: updated });
    await AsyncStorage.setItem('timer_run_custom_ringtones', JSON.stringify(updated));
  },

  setAlertSettings: async (settings) => {
    const updated = { ...get().alertSettings, ...settings };
    set({ alertSettings: updated });
    await AsyncStorage.setItem('timer_run_alert_settings', JSON.stringify(updated));
  },

  setKeepScreenAwake: async (value) => {
    set({ keepScreenAwake: value });
    await AsyncStorage.setItem('timer_run_keep_awake', value ? 'true' : 'false');
  },

  loadWorkoutData: async () => {
    try {
      const [setsData, timesData, ringtonesData, alertData, awakeData] = await Promise.all([
        AsyncStorage.getItem('timer_run_workout_sets'),
        AsyncStorage.getItem('timer_run_saved_times'),
        AsyncStorage.getItem('timer_run_custom_ringtones'),
        AsyncStorage.getItem('timer_run_alert_settings'),
        AsyncStorage.getItem('timer_run_keep_awake')
      ]);

      set({
        workoutSets: setsData ? JSON.parse(setsData) : [],
        savedTimes: timesData ? JSON.parse(timesData) : [],
        customRingtones: ringtonesData ? JSON.parse(ringtonesData) : [],
        alertSettings: alertData ? JSON.parse(alertData) : get().alertSettings,
        keepScreenAwake: awakeData !== null ? awakeData === 'true' : true
      });
    } catch (error) {
      console.error('Error loading workout data:', error);
    }
  }
}));
