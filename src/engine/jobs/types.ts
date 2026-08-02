export type JobFrequency = "scheduled" | "interval" | "event" | "foreground";

export interface Job {
  id: string;
  name: string;
  frequency: JobFrequency;
  cronExpression?: string;
  intervalMs?: number;
  enabled: boolean;
  lastRun?: string;
  nextRun?: string;
  execute: () => Promise<void>;
}
