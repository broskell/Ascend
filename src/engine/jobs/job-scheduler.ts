import type { Job, JobFrequency } from "./types";

class JobScheduler {
  private jobs = new Map<string, Job>();
  private intervals = new Map<string, ReturnType<typeof setInterval>>();
  private running = false;

  register(job: Job): void {
    if (this.jobs.has(job.id)) {
      console.warn(`[JobScheduler] Job ${job.id} already registered, replacing`);
    }
    this.jobs.set(job.id, job);
  }

  getJob(id: string): Job | undefined {
    return this.jobs.get(id);
  }

  listJobs(filter?: { frequency?: JobFrequency; enabled?: boolean }): Job[] {
    const all = Array.from(this.jobs.values());
    if (!filter) return all;
    return all.filter((j) => {
      if (filter.frequency !== undefined && j.frequency !== filter.frequency) return false;
      if (filter.enabled !== undefined && j.enabled !== filter.enabled) return false;
      return true;
    });
  }

  async executeNow(jobId: string): Promise<void> {
    const job = this.jobs.get(jobId);
    if (!job) throw new Error(`Job ${jobId} not found`);
    job.lastRun = new Date().toISOString();
    try {
      await job.execute();
    } catch (error) {
      console.error(`[JobScheduler] Job ${jobId} failed:`, error);
      throw error;
    }
  }

  start(): void {
    if (this.running) return;
    this.running = true;
    for (const [, job] of this.jobs) {
      if (job.frequency === "interval" && job.intervalMs && job.enabled) {
        const id = setInterval(() => this.safeExecute(job), job.intervalMs);
        this.intervals.set(job.id, id);
      }
    }
  }

  stop(): void {
    this.running = false;
    for (const [, id] of this.intervals) clearInterval(id);
    this.intervals.clear();
  }

  private async safeExecute(job: Job): Promise<void> {
    job.lastRun = new Date().toISOString();
    try {
      await job.execute();
    } catch (error) {
      console.error(`[JobScheduler] Job ${job.id} error:`, error);
    }
  }
}

export const jobScheduler = new JobScheduler();
