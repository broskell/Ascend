export type MemoryType = "preference" | "reaction" | "goal" | "pattern" | "favorite" | "weakness" | "note";
export type MemorySource = "rule_engine" | "analytics_engine" | "user_stated" | "behavior_pattern";

export interface MemoryEntry {
  id: string;
  type: MemoryType;
  key: string;
  value: unknown;
  confidence: number;
  source: MemorySource;
  lastObservedAt: string;
  occurrenceCount: number;
  createdAt: string;
  updatedAt: string;
}
