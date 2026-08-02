import { WorkoutRepo, WorkoutExerciseRepo, ExerciseSetRepo, ExerciseRepo } from "@/db/repositories/fitness-repo";
import { computeStreak } from "@/engine/analytics/metrics/common";

export const FitnessService = {
  async getDefaultSplit() {
    return [
      { day: "Thursday", type: "push", index: 0 },
      { day: "Friday", type: "pull", index: 1 },
      { day: "Saturday", type: "legs", index: 2 },
      { day: "Sunday", type: "upper", index: 3 },
      { day: "Monday", type: "arms", index: 4 },
      { day: "Tuesday", type: "rest", index: 5 },
      { day: "Wednesday", type: "rest", index: 6 },
    ];
  },

  async getTodayWorkout(date: string) {
    const workouts = await WorkoutRepo.getForDate(date);
    return workouts.length > 0 ? workouts[0] : null;
  },

  async getWorkoutHistory(limit = 30) {
    return WorkoutRepo.getRecent(limit);
  },

  async createWorkout(name: string, type: string, scheduledDate: string) {
    return WorkoutRepo.create({ name, type, scheduledDate });
  },

  async startWorkout(workoutId: string) {
    return WorkoutRepo.update(workoutId, { startedAt: new Date().toISOString() });
  },

  async completeWorkout(workoutId: string, durationSeconds: number, notes?: string, perceivedEffort?: number) {
    return WorkoutRepo.update(workoutId, {
      completedAt: new Date().toISOString(),
      durationSeconds,
      notes,
      perceivedEffort,
    });
  },

  async addExerciseToWorkout(workoutId: string, exerciseId: string, sortOrder: number) {
    return WorkoutExerciseRepo.create({ workoutId, exerciseId, sortOrder });
  },

  async addSet(workoutExerciseId: string, setNumber: number, reps?: number, weightKg?: number, rpe?: number) {
    return ExerciseSetRepo.create({ workoutExerciseId, setNumber, reps, weightKg, rpe });
  },

  async getPRs(exerciseId: string) {
    const allWorkouts = await WorkoutRepo.getRecent(100);
    const now = Date.now();
    const oneYearAgo = now - 365 * 86400000;

    const completed = allWorkouts.filter(w =>
      w.completedAt && new Date(w.completedAt).getTime() > oneYearAgo
    );

    let bestWeight = 0;
    let bestReps = 0;
    let bestSetDate = "";

    for (const workout of completed) {
      const exercises = await WorkoutExerciseRepo.getByWorkout(workout.id);
      for (const we of exercises) {
        if (we.exerciseId !== exerciseId) continue;
        const sets = await ExerciseSetRepo.getByWorkoutExercise(we.id);
        for (const s of sets) {
          const weight = s.weightKg ?? 0;
          if (weight > bestWeight) {
            bestWeight = weight;
            bestSetDate = workout.completedAt!;
          }
          if (s.reps && s.reps > bestReps && weight > 0) {
            bestReps = s.reps;
          }
        }
      }
    }

    return bestWeight > 0 ? { weightKg: bestWeight, reps: bestReps, estimatedOneRM: Math.round(bestWeight * (1 + (bestReps || 1) / 30)) } : null;
  },

  async getAllPRs() {
    const exercises = await ExerciseRepo.getAll();
    if (exercises.length === 0) return [];

    // Batch-fetch workout history once
    const allWorkouts = await WorkoutRepo.getRecent(100);
    const completed = allWorkouts.filter(w =>
      w.completedAt && new Date(w.completedAt).getTime() > Date.now() - 365 * 86400000
    );
    if (completed.length === 0) return [];

    // Fetch all workout exercises + sets in parallel batches
    const weList = (await Promise.all(completed.map(w => WorkoutExerciseRepo.getByWorkout(w.id)))).flat();
    const weByExercise = new Map<string, typeof weList>();
    for (const we of weList) {
      const arr = weByExercise.get(we.exerciseId) ?? [];
      arr.push(we);
      weByExercise.set(we.exerciseId, arr);
    }

    // Fetch all sets for each workout exercise
    const allSets = (await Promise.all(weList.map(we => ExerciseSetRepo.getByWorkoutExercise(we.id)))).flat();

    const prs: { exerciseName: string; pr: { weightKg: number; reps: number; estimatedOneRM: number } }[] = [];
    for (const ex of exercises) {
      const relatedWe = weByExercise.get(ex.id);
      if (!relatedWe || relatedWe.length === 0) continue;

      let bestWeight = 0, bestReps = 0;
      for (const we of relatedWe) {
        const sets = allSets.filter(s => s.workoutExerciseId === we.id);
        for (const s of sets) {
          const weight = s.weightKg ?? 0;
          if (weight > bestWeight) { bestWeight = weight; if (s.reps) bestReps = s.reps; }
        }
      }

      if (bestWeight > 0) {
        prs.push({ exerciseName: ex.name, pr: { weightKg: bestWeight, reps: bestReps, estimatedOneRM: Math.round(bestWeight * (1 + (bestReps || 1) / 30)) } });
      }
    }
    return prs.sort((a, b) => b.pr.estimatedOneRM - a.pr.estimatedOneRM);
  },

  async getWorkoutStreak() {
    const workouts = await WorkoutRepo.getRecent(90);
    const completedDates = workouts
      .filter(w => w.completedAt)
      .map(w => w.scheduledDate ?? w.completedAt!.split("T")[0]);
    return computeStreak([...new Set(completedDates)].sort().reverse());
  },

  async getWorkoutStats() {
    const workouts = await WorkoutRepo.getRecent(90);
    const completed = workouts.filter(w => w.completedAt);
    const thisWeekStart = new Date();
    thisWeekStart.setDate(thisWeekStart.getDate() - thisWeekStart.getDay() + 1);
    const thisWeekWorkouts = completed.filter(w => new Date(w.completedAt!) >= thisWeekStart);

    return {
      totalWorkouts: completed.length,
      thisWeek: thisWeekWorkouts.length,
      streak: await this.getWorkoutStreak(),
      avgDuration: completed.reduce((a, w) => a + (w.durationSeconds ?? 0), 0) / Math.max(1, completed.length),
      totalVolume: 0,
    };
  },
};
