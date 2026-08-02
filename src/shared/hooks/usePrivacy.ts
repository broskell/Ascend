import { useEffect, useRef, useState } from "react";
import { AppState, AppStateStatus } from "react-native";

export function usePrivacy(autoLockTimeoutMs = 120000) {
  const [locked, setLocked] = useState(true);
  const lastActivityRef = useRef(Date.now());
  const appStateRef = useRef<AppStateStatus>("active");

  const unlock = () => {
    setLocked(false);
    lastActivityRef.current = Date.now();
  };

  const lock = () => {
    setLocked(true);
  };

  useEffect(() => {
    const sub = AppState.addEventListener("change", (nextState) => {
      if (appStateRef.current.match(/active/) && nextState.match(/inactive|background/)) {
        // Going to background — reset timer
      }
      if (nextState === "active") {
        const elapsed = Date.now() - lastActivityRef.current;
        if (elapsed > autoLockTimeoutMs) {
          setLocked(true);
        }
      }
      appStateRef.current = nextState;
    });

    return () => sub.remove();
  }, [autoLockTimeoutMs]);

  return { locked, unlock, lock };
}
