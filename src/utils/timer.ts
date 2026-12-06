import { useCallback, useEffect, useRef, useState } from 'react';

export function formatDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  if (hours > 0) {
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

interface UseQuizTimerOptions {
  enabled: boolean;
  durationSeconds: number;
  isRunning: boolean;
  onExpire?: () => void;
}

export function useQuizTimer({
  enabled,
  durationSeconds,
  isRunning,
  onExpire,
}: UseQuizTimerOptions) {
  const [remainingSeconds, setRemainingSeconds] = useState<number>(durationSeconds);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const expiredFiredRef = useRef(false);
  const onExpireRef = useRef(onExpire);

  useEffect(() => {
    onExpireRef.current = onExpire;
  }, [onExpire]);

  const resetTimer = useCallback((newDurationSeconds: number) => {
    expiredFiredRef.current = false;
    setRemainingSeconds(newDurationSeconds);
    setElapsedSeconds(0);
  }, []);

  useEffect(() => {
    if (!isRunning) return;

    const timerId = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
      if (enabled) {
        setRemainingSeconds((prev) => {
          if (prev <= 1) {
            if (!expiredFiredRef.current) {
              expiredFiredRef.current = true;
              window.setTimeout(() => {
                onExpireRef.current?.();
              }, 0);
            }
            return 0;
          }
          return prev - 1;
        });
      }
    }, 1000);

    return () => window.clearInterval(timerId);
  }, [enabled, isRunning]);

  return {
    remainingSeconds,
    elapsedSeconds,
    isLowTime: enabled && remainingSeconds > 0 && remainingSeconds <= 60,
    resetTimer,
  };
}
