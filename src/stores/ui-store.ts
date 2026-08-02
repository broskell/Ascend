import { create } from "zustand";

type ThemeMode = "dark" | "light";

interface UIState {
  theme: ThemeMode;
  activeTab: string;
  isMoreOpen: boolean;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  setActiveTab: (tab: string) => void;
  setMoreOpen: (open: boolean) => void;
}

export const useUIStore = create<UIState>((set) => ({
  theme: "dark",
  activeTab: "home",
  isMoreOpen: false,
  setTheme: (theme) => set({ theme }),
  toggleTheme: () => set((s) => ({ theme: s.theme === "dark" ? "light" : "dark" })),
  setActiveTab: (tab) => set({ activeTab: tab }),
  setMoreOpen: (open) => set({ isMoreOpen: open }),
}));
