import { useState, useRef, useCallback, useEffect } from 'react';
import { AppState, AppStateStatus, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const TIMER_STORAGE_KEY = 'timer_run_active_timer';

interface TimerState {
  hours: number;
  minutes: number;
  seconds: number;
  milliseconds: number;
}

interface BackgroundTimerData {
  id: string;
  type: 'stopwatch' | 'countdown';
  isRunning: boolean;
  startedAt: number; // timestamp when timer was started
  pausedElapsed: number; // accumulated time when paused
  countdownTarget?: number; // total countdown ms
  backgroundAt?: number; // timestamp when app went to background
}

interface UseBackgroundTimerProps {
  id: string;
  showMilliseconds?: boolean;
  mode: 'stopwatch' | 'countdown';
  onCountdownEnd?: () => void;
  onTimerStart?: () => void;
}

export const useBackgroundTimer = ({
  id,
  showMilliseconds = false,
  mode,
  onCountdownEnd,
  onTimerStart
}: UseBackgroundTimerProps) => {
  const [time, setTime] = useState<TimerState>({
    hours: 0,
    minutes: 0,
    seconds: 0,
    milliseconds: 0
  });
  
  const [isRunning, setIsRunning] = useState(false);
  const [countdownTarget, setCountdownTargetState] = useState({
    hours: 0,
    minutes: 0,
    seconds: 0
  });
  
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<number>(0);
  const pausedElapsedRef = useRef<number>(0);
  const countdownTargetMsRef = useRef<number>(0);
  const appStateRef = useRef<AppStateStatus>('active');

  // Convert milliseconds to time object
  const msToTime = useCallback((ms: number): TimerState => {
    const absMs = Math.abs(ms);
    const totalSeconds = Math.floor(absMs / 1000);
    return {
      hours: Math.floor(totalSeconds / 3600),
      minutes: Math.floor((totalSeconds % 3600) / 60),
      seconds: totalSeconds % 60,
      milliseconds: absMs % 1000
    };
  }, []);

  // Save timer state to AsyncStorage
  const saveTimerState = useCallback(async (running: boolean, backgroundAt?: number) => {
    try {
      const data: BackgroundTimerData = {
        id,
        type: mode,
        isRunning: running,
        startedAt: startTimeRef.current,
        pausedElapsed: pausedElapsedRef.current,
        countdownTarget: countdownTargetMsRef.current,
        backgroundAt
      };
      await AsyncStorage.setItem(TIMER_STORAGE_KEY + '_' + id, JSON.stringify(data));
    } catch (e) {
      console.error('Failed to save timer state:', e);
    }
  }, [id, mode]);

  // Clear saved timer state
  const clearTimerState = useCallback(async () => {
    try {
      await AsyncStorage.removeItem(TIMER_STORAGE_KEY + '_' + id);
    } catch (e) {
      console.error('Failed to clear timer state:', e);
    }
  }, [id]);

  // Restore timer state from AsyncStorage
  const restoreTimerState = useCallback(async () => {
    try {
      const saved = await AsyncStorage.getItem(TIMER_STORAGE_KEY + '_' + id);
      if (!saved) return null;
      
      const data: BackgroundTimerData = JSON.parse(saved);
      if (data.id !== id || data.type !== mode) return null;
      
      return data;
    } catch (e) {
      console.error('Failed to restore timer state:', e);
      return null;
    }
  }, [id, mode]);

  // Calculate current elapsed time
  const calculateElapsed = useCallback(() => {
    if (!isRunning) return pausedElapsedRef.current;
    return pausedElapsedRef.current + (Date.now() - startTimeRef.current);
  }, [isRunning]);

  // Update display
  const updateDisplay = useCallback(() => {
    const elapsed = calculateElapsed();
    
    if (mode === 'stopwatch') {
      setTime(msToTime(elapsed));
    } else {
      // Countdown
      const remaining = countdownTargetMsRef.current - elapsed;
      
      if (remaining <= 0) {
        setTime({ hours: 0, minutes: 0, seconds: 0, milliseconds: 0 });
        // Stop the timer
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
        }
        setIsRunning(false);
        clearTimerState();
        onCountdownEnd?.();
        return true; // Signal countdown ended
      } else {
        setTime(msToTime(remaining));
      }
    }
    return false;
  }, [mode, calculateElapsed, msToTime, clearTimerState, onCountdownEnd]);

  // Start the interval
  const startInterval = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    
    const interval = showMilliseconds ? 10 : 100;
    intervalRef.current = setInterval(() => {
      const ended = updateDisplay();
      if (ended) {
        // Countdown finished
        setIsRunning(false);
      }
    }, interval);
  }, [showMilliseconds, updateDisplay]);

  // Start timer
  const start = useCallback(() => {
    if (isRunning) return;
    
    if (mode === 'countdown' && countdownTargetMsRef.current <= 0) return;
    
    startTimeRef.current = Date.now();
    setIsRunning(true);
    startInterval();
    saveTimerState(true);
    
    // Trigger onTimerStart callback
    onTimerStart?.();
  }, [isRunning, mode, startInterval, saveTimerState, onTimerStart]);

  // Stop/Pause timer
  const stop = useCallback(() => {
    if (!isRunning) return;
    
    // Calculate elapsed time and save it
    pausedElapsedRef.current += Date.now() - startTimeRef.current;
    
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    
    setIsRunning(false);
    saveTimerState(false);
  }, [isRunning, saveTimerState]);

  // Reset timer
  const reset = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    
    setIsRunning(false);
    startTimeRef.current = 0;
    pausedElapsedRef.current = 0;
    
    if (mode === 'countdown') {
      setTime(msToTime(countdownTargetMsRef.current));
    } else {
      setTime({ hours: 0, minutes: 0, seconds: 0, milliseconds: 0 });
    }
    
    clearTimerState();
  }, [mode, msToTime, clearTimerState]);

  // Set countdown time
  const setCountdownTime = useCallback((hours: number, minutes: number, seconds: number) => {
    const targetMs = hours * 3600000 + minutes * 60000 + seconds * 1000;
    countdownTargetMsRef.current = targetMs;
    setCountdownTargetState({ hours, minutes, seconds });
    setTime({ hours, minutes, seconds, milliseconds: 0 });
    pausedElapsedRef.current = 0;
  }, []);

  // Format time for display
  const formatTime = useCallback(() => {
    const pad = (n: number, digits: number = 2) => n.toString().padStart(digits, '0');
    const base = `${pad(time.hours)}:${pad(time.minutes)}:${pad(time.seconds)}`;
    return showMilliseconds ? `${base}.${pad(time.milliseconds, 3)}` : base;
  }, [time, showMilliseconds]);

  // Get total milliseconds
  const getTotalMs = useCallback(() => {
    return calculateElapsed();
  }, [calculateElapsed]);

  // Handle app state changes (background/foreground)
  useEffect(() => {
    const handleAppStateChange = (nextAppState: AppStateStatus) => {
      const prevState = appStateRef.current;
      appStateRef.current = nextAppState;
      
      if (nextAppState === 'active' && (prevState === 'background' || prevState === 'inactive')) {
        // App came to foreground - recalculate time
        if (isRunning) {
          // Timer was running, update display immediately
          updateDisplay();
        }
      } else if (nextAppState === 'background' || nextAppState === 'inactive') {
        // App going to background - save state
        if (isRunning) {
          saveTimerState(true, Date.now());
        }
      }
    };

    const subscription = AppState.addEventListener('change', handleAppStateChange);
    
    return () => {
      subscription.remove();
    };
  }, [isRunning, updateDisplay, saveTimerState]);

  // Restore timer state on mount
  useEffect(() => {
    const restore = async () => {
      const savedData = await restoreTimerState();
      if (!savedData) return;
      
      if (savedData.isRunning) {
        // Timer was running - calculate how much time has passed
        startTimeRef.current = savedData.startedAt;
        pausedElapsedRef.current = savedData.pausedElapsed;
        countdownTargetMsRef.current = savedData.countdownTarget || 0;
        
        // Check if countdown has ended while in background
        if (mode === 'countdown') {
          const elapsed = pausedElapsedRef.current + (Date.now() - startTimeRef.current);
          if (elapsed >= countdownTargetMsRef.current) {
            // Countdown ended in background
            setTime({ hours: 0, minutes: 0, seconds: 0, milliseconds: 0 });
            clearTimerState();
            onCountdownEnd?.();
            return;
          }
        }
        
        // Resume the timer
        setIsRunning(true);
        startInterval();
        updateDisplay();
      } else if (savedData.pausedElapsed > 0) {
        // Timer was paused - restore paused state
        pausedElapsedRef.current = savedData.pausedElapsed;
        countdownTargetMsRef.current = savedData.countdownTarget || 0;
        
        if (mode === 'countdown') {
          const remaining = countdownTargetMsRef.current - pausedElapsedRef.current;
          setTime(msToTime(remaining > 0 ? remaining : 0));
        } else {
          setTime(msToTime(pausedElapsedRef.current));
        }
      }
    };
    
    restore();
    
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  // Reset when mode changes
  useEffect(() => {
    reset();
  }, [mode]);

  return {
    ...time,
    isRunning,
    start,
    stop,
    reset,
    setCountdownTime,
    formatTime,
    getTotalMs,
    countdownTarget
  };
};
