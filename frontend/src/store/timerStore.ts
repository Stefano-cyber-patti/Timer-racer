import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface ActiveTimer {
  id: string;
  type: 'standard' | 'runner' | 'workout' | 'cooking';
  mode: 'stopwatch' | 'countdown';
  label?: string;
  startedAt: number;
  isRunning: boolean;
  pausedElapsed: number;
  countdownTarget?: number;
}

interface TimerStore {
  activeTimers: ActiveTimer[];
  addActiveTimer: (timer: ActiveTimer) => void;
  removeActiveTimer: (id: string) => void;
  updateTimer: (id: string, updates: Partial<ActiveTimer>) => void;
  getActiveTimer: (id: string) => ActiveTimer | undefined;
  loadTimers: () => Promise<void>;
  clearAll: () => Promise<void>;
}

const STORAGE_KEY = 'timer_run_active_timers';

export const useTimerStore = create<TimerStore>((set, get) => ({
  activeTimers: [],

  addActiveTimer: async (timer: ActiveTimer) => {
    const existing = get().activeTimers.filter(t => t.id !== timer.id);
    const updated = [...existing, timer];
    set({ activeTimers: updated });
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  },

  removeActiveTimer: async (id: string) => {
    const updated = get().activeTimers.filter(t => t.id !== id);
    set({ activeTimers: updated });
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  },

  updateTimer: async (id: string, updates: Partial<ActiveTimer>) => {
    const updated = get().activeTimers.map(t => 
      t.id === id ? { ...t, ...updates } : t
    );
    set({ activeTimers: updated });
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  },

  getActiveTimer: (id: string) => {
    return get().activeTimers.find(t => t.id === id);
  },

  loadTimers: async () => {
    try {
      const saved = await AsyncStorage.getItem(STORAGE_KEY);
      if (saved) {
        set({ activeTimers: JSON.parse(saved) });
      }
    } catch (e) {
      console.error('Failed to load active timers:', e);
    }
  },

  clearAll: async () => {
    set({ activeTimers: [] });
    await AsyncStorage.removeItem(STORAGE_KEY);
  }
}));
