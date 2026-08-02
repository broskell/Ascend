import { create } from "zustand";

interface CoachMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  timestamp: string;
}

interface CoachState {
  messages: CoachMessage[];
  isStreaming: boolean;
  contextCache: Record<string, unknown> | null;
  addMessage: (msg: CoachMessage) => void;
  setStreaming: (s: boolean) => void;
  setContextCache: (cache: Record<string, unknown>) => void;
  clearConversation: () => void;
}

export const useCoachStore = create<CoachState>((set) => ({
  messages: [],
  isStreaming: false,
  contextCache: null,
  addMessage: (msg) => set((s) => ({ messages: [...s.messages, msg] })),
  setStreaming: (isStreaming) => set({ isStreaming }),
  setContextCache: (cache) => set({ contextCache: cache }),
  clearConversation: () => set({ messages: [], contextCache: null }),
}));
