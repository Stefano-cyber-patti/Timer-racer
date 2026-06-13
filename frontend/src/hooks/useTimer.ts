import { useState, useRef, useCallback, useEffect } from 'react';

interface UseTimerProps {
  showMilliseconds?: boolean;
  mode: 'stopwatch' | 'countdown';
  initialHours?: number;
  initialMinutes?: number;
  initialSeconds?: number;
}

interface TimerState {
  hours: number;
  minutes: number;
  seconds: number;
  milliseconds: number;
}

export const useTimer = ({
  showMilliseconds = false,
  mode,
  initialHours = 0,
  initialMinutes = 0,
  initialSeconds = 0
}: UseTimerProps) => {
  const [time, setTime] = useState<TimerState>({
    hours: mode === 'countdown' ? initialHours : 0,
    minutes: mode === 'countdown' ? initialMinutes : 0,
    seconds: mode === 'countdown' ? initialSeconds : 0,
    milliseconds: 0
  });
  
  const [isRunning, setIsRunning] = useState(false);
  const [countdownTarget, setCountdownTarget] = useState({
    hours: initialHours,
    minutes: initialMinutes,
    seconds: initialSeconds
  });
  
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<number>(0);
  const elapsedRef = useRef<number>(0);

  const totalMilliseconds = useCallback(() => {
    return (
      time.hours * 3600000 +
      time.minutes * 60000 +
      time.seconds * 1000 +
      time.milliseconds
    );
  }, [time]);

  const msToTime = useCallback((ms: number): TimerState => {
    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    const milliseconds = ms % 1000;
    
    return { hours, minutes, seconds, milliseconds };
  }, []);

  const start = useCallback(() => {
    if (isRunning) return;
    
    if (mode === 'countdown') {
      const targetMs = countdownTarget.hours * 3600000 + 
                       countdownTarget.minutes * 60000 + 
                       countdownTarget.seconds * 1000;
      if (targetMs <= 0) return;
      
      // If resuming, use current time; if starting fresh, use target
      const currentMs = totalMilliseconds();
      elapsedRef.current = currentMs > 0 ? targetMs - currentMs : 0;
    }
    
    setIsRunning(true);
    startTimeRef.current = Date.now();
    
    const interval = showMilliseconds ? 10 : 100;
    
    intervalRef.current = setInterval(() => {
      const now = Date.now();
      const elapsed = now - startTimeRef.current;
      
      if (mode === 'stopwatch') {
        const totalElapsed = elapsedRef.current + elapsed;
        setTime(msToTime(totalElapsed));
      } else {
        // Countdown
        const targetMs = countdownTarget.hours * 3600000 + 
                         countdownTarget.minutes * 60000 + 
                         countdownTarget.seconds * 1000;
        const remaining = targetMs - elapsedRef.current - elapsed;
        
        if (remaining <= 0) {
          setTime({ hours: 0, minutes: 0, seconds: 0, milliseconds: 0 });
          setIsRunning(false);
          if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
          }
        } else {
          setTime(msToTime(remaining));
        }
      }
    }, interval);
  }, [isRunning, mode, showMilliseconds, countdownTarget, msToTime, totalMilliseconds]);

  const stop = useCallback(() => {
    if (!isRunning) return;
    
    setIsRunning(false);
    
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    
    const elapsed = Date.now() - startTimeRef.current;
    elapsedRef.current += elapsed;
  }, [isRunning]);

  const reset = useCallback(() => {
    setIsRunning(false);
    
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    
    elapsedRef.current = 0;
    startTimeRef.current = 0;
    
    if (mode === 'countdown') {
      setTime({
        hours: countdownTarget.hours,
        minutes: countdownTarget.minutes,
        seconds: countdownTarget.seconds,
        milliseconds: 0
      });
    } else {
      setTime({ hours: 0, minutes: 0, seconds: 0, milliseconds: 0 });
    }
  }, [mode, countdownTarget]);

  const setCountdownTime = useCallback((hours: number, minutes: number, seconds: number) => {
    setCountdownTarget({ hours, minutes, seconds });
    setTime({ hours, minutes, seconds, milliseconds: 0 });
    elapsedRef.current = 0;
  }, []);

  // Cleanup on unmount
  useEffect(() => {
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

  const formatTime = useCallback(() => {
    const pad = (n: number, digits: number = 2) => n.toString().padStart(digits, '0');
    const base = `${pad(time.hours)}:${pad(time.minutes)}:${pad(time.seconds)}`;
    return showMilliseconds ? `${base}.${pad(time.milliseconds, 3)}` : base;
  }, [time, showMilliseconds]);

  return {
    ...time,
    isRunning,
    start,
    stop,
    reset,
    setCountdownTime,
    formatTime,
    countdownTarget
  };
};
