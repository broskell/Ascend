import { jobScheduler } from "./job-scheduler";

export function registerAllJobs(): void {
  // Placeholder — actual jobs registered as features ship
  // Job registration will be added per phase:
  //
  // jobScheduler.register({
  //   id: "auto_backup",
  //   name: "Auto Backup",
  //   frequency: "interval",
  //   intervalMs: 24 * 60 * 60 * 1000,
  //   enabled: true,
  //   execute: async () => { ... },
  // });
}

export { jobScheduler };
