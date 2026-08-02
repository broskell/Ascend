import { useEffect, useRef, useState } from "react";

export function useTimer(initialSeconds = 0) {
  const [elapsed, setElapsed] = useState(initialSeconds);
  const [running, setRunning] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const clearTimer = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  const start = () => {
    setRunning(true);
  };

  const stop = () => {
    setRunning(false);
    clearTimer();
  };

  const reset = () => {
    stop();
    setElapsed(0);
  };

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setElapsed((prev) => prev + 1);
      }, 1000);
    }
    return clearTimer;
  }, [running]);

  return { elapsed, running, start, stop, reset };
}
