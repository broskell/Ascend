import { create } from "zustand";

interface PrivacyState {
  isLocked: boolean;
  autoLockTimeout: number; // ms
  hideInSwitcher: boolean;
  hiddenSections: string[];
  lock: () => void;
  unlock: () => void;
  setAutoLockTimeout: (ms: number) => void;
  setHideInSwitcher: (hide: boolean) => void;
  toggleHiddenSection: (section: string) => void;
}

export const usePrivacyStore = create<PrivacyState>((set) => ({
  isLocked: true,
  autoLockTimeout: 120000,
  hideInSwitcher: true,
  hiddenSections: ["pre_workout_private"],
  lock: () => set({ isLocked: true }),
  unlock: () => set({ isLocked: false }),
  setAutoLockTimeout: (ms) => set({ autoLockTimeout: ms }),
  setHideInSwitcher: (hide) => set({ hideInSwitcher: hide }),
  toggleHiddenSection: (section) =>
    set((s) => ({
      hiddenSections: s.hiddenSections.includes(section)
        ? s.hiddenSections.filter((h) => h !== section)
        : [...s.hiddenSections, section],
    })),
}));
