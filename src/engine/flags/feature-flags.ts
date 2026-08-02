import { create } from "zustand";

export interface FeatureFlag {
  key: string;
  name: string;
  description: string;
  enabled: boolean;
  defaultValue: boolean;
}

const FLAG_DEFINITIONS: FeatureFlag[] = [
  { key: "ai_coach", name: "AI Coach", description: "AI-powered personal coaching", enabled: false, defaultValue: false },
  { key: "smart_notifications", name: "Smart Notifications", description: "Context-aware notification engine", enabled: false, defaultValue: false },
  { key: "habit_tracker", name: "Habit Tracker", description: "Habit tracking with streaks", enabled: false, defaultValue: false },
  { key: "task_manager", name: "Task Manager", description: "Todo lists and recurring tasks", enabled: false, defaultValue: false },
  { key: "journal", name: "Journal", description: "Markdown journal entries", enabled: false, defaultValue: false },
  { key: "goals", name: "Goals", description: "Goal tracking system", enabled: false, defaultValue: false },
  { key: "weekly_assessments", name: "Weekly Assessments", description: "Weekly measurement and reflection", enabled: false, defaultValue: false },
  { key: "monthly_reviews", name: "Monthly Reviews", description: "Monthly progress reviews", enabled: false, defaultValue: false },
  { key: "readiness_v2", name: "Readiness Score v2", description: "Advanced weighted readiness algorithm", enabled: false, defaultValue: false },
  { key: "achievements", name: "Achievements", description: "Achievement system", enabled: false, defaultValue: false },
  { key: "progress_photos", name: "Progress Photos", description: "Body progress photo comparison", enabled: false, defaultValue: false },
  { key: "charts", name: "Charts & Analytics", description: "Trend charts and analytics", enabled: false, defaultValue: false },
  { key: "wearable_sync", name: "Wearable Sync", description: "Smartwatch/fitness tracker integration", enabled: false, defaultValue: false },
  { key: "voice_journal", name: "Voice Journal", description: "Voice-to-text journal entries", enabled: false, defaultValue: false },
  { key: "nutrition_alternatives", name: "Nutrition Alternatives", description: "AI food alternative suggestions", enabled: false, defaultValue: false },
];

interface FeatureFlagsState {
  flags: Record<string, FeatureFlag>;
  getFlag: (key: string) => FeatureFlag | undefined;
  isEnabled: (key: string) => boolean;
  setFlag: (key: string, enabled: boolean) => void;
  resetAll: () => void;
}

export const useFeatureFlags = create<FeatureFlagsState>((set, get) => ({
  flags: Object.fromEntries(FLAG_DEFINITIONS.map((f) => [f.key, { ...f }])),
  getFlag: (key: string) => get().flags[key],
  isEnabled: (key: string) => get().flags[key]?.enabled ?? false,
  setFlag: (key: string, enabled: boolean) =>
    set((state) => ({
      flags: {
        ...state.flags,
        [key]: { ...state.flags[key], enabled, overriddenByUser: true },
      },
    })),
  resetAll: () =>
    set({
      flags: Object.fromEntries(FLAG_DEFINITIONS.map((f) => [f.key, { ...f, enabled: f.defaultValue }])),
    }),
}));
