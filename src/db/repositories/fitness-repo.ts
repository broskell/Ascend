import { db, schema } from "@/db";
import { eq, desc } from "drizzle-orm";
import { uid, nowISO } from "@/shared/utils/ids";
const now = nowISO;

export const UserProfileRepo = {
  get: async () => db.select().from(schema.userProfile).get(),
  upsert: async (data: Partial<typeof schema.userProfile.$inferInsert>) => {
    const existing = await db.select().from(schema.userProfile).get();
    if (existing) {
      await db.update(schema.userProfile).set({ ...data, updatedAt: now() }).where(eq(schema.userProfile.id, existing.id)).run();
    } else {
      await db.insert(schema.userProfile).values({
        id: uid(), displayName: data.displayName ?? "", goalWeight: data.goalWeight ?? 75,
        height: data.height ?? 175, birthDate: data.birthDate, preferences: "{}",
        privacySettings: '{"autoLockTimeout":120000,"hideInSwitcher":true,"hiddenSections":["pre_workout_private"]}',
        createdAt: now(), updatedAt: now(), ...data,
      }).run();
    }
  },
};

export const ExerciseRepo = {
  getAll: () => db.select().from(schema.exercises).orderBy(schema.exercises.name).all(),
  getByMuscleGroup: (group: string) => db.select().from(schema.exercises).where(eq(schema.exercises.muscleGroup, group)).all(),
  getById: (id: string) => db.select().from(schema.exercises).where(eq(schema.exercises.id, id)).get(),
  create: async (data: typeof schema.exercises.$inferInsert) => {
    const id = uid(); await db.insert(schema.exercises).values({ ...data, id, createdAt: now(), updatedAt: now() }).run(); return id;
  },
  delete: (id: string) => db.delete(schema.exercises).where(eq(schema.exercises.id, id)).run(),
};

export const WorkoutRepo = {
  getAll: () => db.select().from(schema.workouts).orderBy(desc(schema.workouts.scheduledDate)).all(),
  getById: (id: string) => db.select().from(schema.workouts).where(eq(schema.workouts.id, id)).get(),
  getForDate: (date: string) => db.select().from(schema.workouts).where(eq(schema.workouts.scheduledDate, date)).all(),
  getRecent: (limit = 30) => db.select().from(schema.workouts).orderBy(desc(schema.workouts.completedAt)).limit(limit).all(),
  create: async (data: Partial<typeof schema.workouts.$inferInsert>) => {
    const id = uid(); await db.insert(schema.workouts).values({
      id, name: data.name ?? "Workout", type: data.type ?? "custom",
      scheduledDate: data.scheduledDate, createdAt: now(), updatedAt: now(), ...data,
    }).run(); return id;
  },
  update: (id: string, data: Partial<typeof schema.workouts.$inferInsert>) =>
    db.update(schema.workouts).set({ ...data, updatedAt: now() }).where(eq(schema.workouts.id, id)).run(),
  delete: (id: string) => db.delete(schema.workouts).where(eq(schema.workouts.id, id)).run(),
};

export const WorkoutExerciseRepo = {
  getByWorkout: (workoutId: string) =>
    db.select().from(schema.workoutExercises).where(eq(schema.workoutExercises.workoutId, workoutId)).orderBy(schema.workoutExercises.sortOrder).all(),
  create: async (data: { workoutId: string; exerciseId: string; sortOrder: number; notes?: string }) => {
    const id = uid(); await db.insert(schema.workoutExercises).values({ ...data, id, createdAt: now(), updatedAt: now() }).run(); return id;
  },
  update: (id: string, data: Partial<typeof schema.workoutExercises.$inferInsert>) =>
    db.update(schema.workoutExercises).set({ ...data, updatedAt: now() }).where(eq(schema.workoutExercises.id, id)).run(),
  deleteWorkoutExercises: (workoutId: string) =>
    db.delete(schema.workoutExercises).where(eq(schema.workoutExercises.workoutId, workoutId)).run(),
};

export const ExerciseSetRepo = {
  getByWorkoutExercise: (weId: string) =>
    db.select().from(schema.exerciseSets).where(eq(schema.exerciseSets.workoutExerciseId, weId)).orderBy(schema.exerciseSets.setNumber).all(),
  create: async (data: { workoutExerciseId: string; setNumber: number; reps?: number; weightKg?: number; rpe?: number; isWarmup?: boolean }) => {
    const id = uid(); await db.insert(schema.exerciseSets).values({
      ...data, id, isWarmup: data.isWarmup ?? false, createdAt: now(), updatedAt: now(),
    }).run(); return id;
  },
  update: (id: string, data: Partial<typeof schema.exerciseSets.$inferInsert>) =>
    db.update(schema.exerciseSets).set({ ...data, updatedAt: now() }).where(eq(schema.exerciseSets.id, id)).run(),
  delete: (id: string) => db.delete(schema.exerciseSets).where(eq(schema.exerciseSets.id, id)).run(),
  deleteByWorkoutExercise: (weId: string) =>
    db.delete(schema.exerciseSets).where(eq(schema.exerciseSets.workoutExerciseId, weId)).run(),
};
