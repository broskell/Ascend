import { sqliteTable, text, integer, real, index } from "drizzle-orm/sqlite-core";

export const userProfile = sqliteTable("user_profile", {
  id: text("id").primaryKey(),
  displayName: text("display_name"),
  goalWeight: real("goal_weight"),
  height: real("height"),
  birthDate: text("birth_date"),
  preferences: text("preferences").$type<string>(), // JSON
  privacySettings: text("privacy_settings").$type<string>(), // JSON
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const exercises = sqliteTable("exercises", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  muscleGroup: text("muscle_group").notNull(),
  equipment: text("equipment"),
  instructions: text("instructions"),
  isCustom: integer("is_custom", { mode: "boolean" }).notNull().default(false),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const workouts = sqliteTable("workouts", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type").notNull(), // push, pull, legs, upper, arms, custom
  scheduledDate: text("scheduled_date"),
  startedAt: text("started_at"),
  completedAt: text("completed_at"),
  durationSeconds: integer("duration_seconds"),
  perceivedEffort: integer("perceived_effort"), // 1-10
  notes: text("notes"),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const workoutExercises = sqliteTable(
  "workout_exercises",
  {
    id: text("id").primaryKey(),
    workoutId: text("workout_id").notNull().references(() => workouts.id, { onDelete: "cascade" }),
    exerciseId: text("exercise_id").notNull().references(() => exercises.id),
    sortOrder: integer("sort_order").notNull(),
    notes: text("notes"),
    createdAt: text("created_at").notNull(),
    updatedAt: text("updated_at").notNull(),
  },
  (table) => [index("we_workout_idx").on(table.workoutId)]
);

export const exerciseSets = sqliteTable(
  "exercise_sets",
  {
    id: text("id").primaryKey(),
    workoutExerciseId: text("workout_exercise_id")
      .notNull()
      .references(() => workoutExercises.id, { onDelete: "cascade" }),
    setNumber: integer("set_number").notNull(),
    reps: integer("reps"),
    weightKg: real("weight_kg"),
    rpe: real("rpe"),
    isWarmup: integer("is_warmup", { mode: "boolean" }).notNull().default(false),
    createdAt: text("created_at").notNull(),
    updatedAt: text("updated_at").notNull(),
  },
  (table) => [index("es_we_idx").on(table.workoutExerciseId)]
);

export const foods = sqliteTable("foods", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  brand: text("brand"),
  servingSizeG: real("serving_size_g").notNull().default(100),
  caloriesPerServing: real("calories_per_serving").notNull(),
  proteinG: real("protein_g").notNull().default(0),
  carbsG: real("carbs_g").notNull().default(0),
  fatG: real("fat_g").notNull().default(0),
  fiberG: real("fiber_g").notNull().default(0),
  isCommon: integer("is_common", { mode: "boolean" }).notNull().default(false),
  barcode: text("barcode"),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const meals = sqliteTable("meals", {
  id: text("id").primaryKey(),
  type: text("type").notNull(), // breakfast, lunch, dinner, snack, pre_workout, post_workout, before_bed
  eatenAt: text("eaten_at").notNull(),
  notes: text("notes"),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const mealFoods = sqliteTable(
  "meal_foods",
  {
    id: text("id").primaryKey(),
    mealId: text("meal_id").notNull().references(() => meals.id, { onDelete: "cascade" }),
    foodId: text("food_id").notNull().references(() => foods.id),
    servings: real("servings").notNull().default(1),
    gramsActual: real("grams_actual"),
    createdAt: text("created_at").notNull(),
    updatedAt: text("updated_at").notNull(),
  },
  (table) => [index("mf_meal_idx").on(table.mealId)]
);

export const sleepLogs = sqliteTable("sleep_logs", {
  id: text("id").primaryKey(),
  bedTime: text("bed_time").notNull(),
  wakeTime: text("wake_time").notNull(),
  durationMinutes: integer("duration_minutes").notNull(),
  quality: integer("quality"), // 1-5
  notes: text("notes"),
  createdDate: text("created_date").notNull(),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const checkIns = sqliteTable(
  "check_ins",
  {
    id: text("id").primaryKey(),
    type: text("type").notNull(), // morning, night, pre_workout
    date: text("date").notNull(),
    mood: integer("mood"), // 1-10
    energy: integer("energy"), // 1-10
    stress: integer("stress"), // 1-10
    soreness: integer("soreness"), // 1-10
    appetite: integer("appetite"), // 1-10
    illness: integer("illness", { mode: "boolean" }).default(false),
    waterConsumed: integer("water_consumed"), // ml
    proteinConsumed: integer("protein_consumed"), // g
    workoutDone: integer("workout_done", { mode: "boolean" }),
    mealsDone: integer("meals_done", { mode: "boolean" }),
    creatineTaken: integer("creatine_taken", { mode: "boolean" }),
    supplementsTaken: integer("supplements_taken", { mode: "boolean" }),
    journalText: text("journal_text"),
    preWorkoutMasturbation: text("pre_workout_masturbation"), // encrypted boolean
    preWorkoutMasturbationCount: text("pre_workout_masturbation_count"), // encrypted int
    preWorkoutMasturbationFeeling: text("pre_workout_masturbation_feeling"), // encrypted text
    dayRating: integer("day_rating"), // 1-10 for night check-in
    restfulness: integer("restfulness"), // 1-10
    createdAt: text("created_at").notNull(),
    updatedAt: text("updated_at").notNull(),
  },
  (table) => [index("ci_date_idx").on(table.date), index("ci_type_idx").on(table.type)]
);

export const measurements = sqliteTable("measurements", {
  id: text("id").primaryKey(),
  date: text("date").notNull(),
  weightKg: real("weight_kg"),
  bodyFatPct: real("body_fat_pct"),
  chestCm: real("chest_cm"),
  waistCm: real("waist_cm"),
  armsCm: real("arms_cm"),
  thighsCm: real("thighs_cm"),
  shouldersCm: real("shoulders_cm"),
  neckCm: real("neck_cm"),
  notes: text("notes"),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const ruleLogs = sqliteTable("rule_logs", {
  id: text("id").primaryKey(),
  ruleId: text("rule_id").notNull(),
  triggeredAt: text("triggered_at").notNull(),
  context: text("context").$type<string>(), // JSON
  actionTaken: text("action_taken"),
  dismissed: integer("dismissed", { mode: "boolean" }).notNull().default(false),
  createdAt: text("created_at").notNull(),
});

export const memoryEntries = sqliteTable("memory_entries", {
  id: text("id").primaryKey(),
  type: text("type").notNull(), // preference, reaction, goal, pattern, favorite, weakness, note
  key: text("key").notNull(),
  value: text("value").notNull().$type<string>(), // JSON
  confidence: real("confidence").notNull().default(0.5),
  source: text("source").notNull(), // rule_engine, analytics_engine, user_stated, behavior_pattern
  lastObservedAt: text("last_observed_at").notNull(),
  occurrenceCount: integer("occurrence_count").notNull().default(1),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const jobLogs = sqliteTable("job_logs", {
  id: text("id").primaryKey(),
  jobId: text("job_id").notNull(),
  startedAt: text("started_at").notNull(),
  completedAt: text("completed_at"),
  status: text("status").notNull(), // running, success, failed
  error: text("error"),
  createdAt: text("created_at").notNull(),
});

export const featureFlags = sqliteTable("feature_flags", {
  key: text("key").primaryKey(),
  enabled: integer("enabled", { mode: "boolean" }).notNull().default(false),
  overriddenByUser: integer("overridden_by_user", { mode: "boolean" }).notNull().default(false),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const analyticsCache = sqliteTable("analytics_cache", {
  metricKey: text("metric_key").primaryKey(),
  value: text("value").notNull().$type<string>(),
  computedAt: text("computed_at").notNull(),
  dataThroughDate: text("data_through_date").notNull(),
});

// Phase 2+ tables

export const habits = sqliteTable("habits", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  frequencyType: text("frequency_type").notNull(), // daily, weekly, monthly, custom
  frequencyConfig: text("frequency_config").$type<string>(), // JSON
  color: text("color"),
  icon: text("icon"),
  isArchived: integer("is_archived", { mode: "boolean" }).notNull().default(false),
  category: text("category"),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const habitLogs = sqliteTable("habit_logs", {
  id: text("id").primaryKey(),
  habitId: text("habit_id").notNull().references(() => habits.id, { onDelete: "cascade" }),
  loggedDate: text("logged_date").notNull(),
  completed: integer("completed", { mode: "boolean" }).notNull().default(false),
  value: real("value"),
  note: text("note"),
  createdAt: text("created_at").notNull(),
});

export const tasks = sqliteTable("tasks", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  dueDate: text("due_date"),
  priority: text("priority").notNull().default("medium"), // low, medium, high, urgent
  status: text("status").notNull().default("pending"), // pending, in_progress, completed, cancelled
  category: text("category").notNull().default("personal"), // daily, college, projects, shopping, personal
  relatedGoalId: text("related_goal_id"),
  energyLevelRequired: text("energy_level_required"), // low, medium, high
  estimatedMinutes: integer("estimated_minutes"),
  isRecurring: integer("is_recurring", { mode: "boolean" }).notNull().default(false),
  recurringRule: text("recurring_rule").$type<string>(), // JSON
  completedAt: text("completed_at"),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const journalEntries = sqliteTable("journal_entries", {
  id: text("id").primaryKey(),
  title: text("title"),
  content: text("content").notNull(),
  mood: integer("mood"),
  tags: text("tags").$type<string>(), // JSON array
  category: text("category"), // daily, workout, college, life
  entryDate: text("entry_date").notNull(),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const goals = sqliteTable("goals", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  category: text("category").notNull(), // fitness, weight, strength, college, coding, career, financial, life
  targetValue: real("target_value"),
  currentValue: real("current_value"),
  unit: text("unit"),
  startDate: text("start_date").notNull(),
  targetDate: text("target_date"),
  status: text("status").notNull().default("active"), // active, completed, abandoned
  parentGoalId: text("parent_goal_id"),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const goalProgress = sqliteTable("goal_progress", {
  id: text("id").primaryKey(),
  goalId: text("goal_id").notNull().references(() => goals.id, { onDelete: "cascade" }),
  date: text("date").notNull(),
  value: real("value"),
  note: text("note"),
  createdAt: text("created_at").notNull(),
});

export const photos = sqliteTable("photos", {
  id: text("id").primaryKey(),
  type: text("type").notNull(), // progress_front, progress_side, progress_back, meal, workout
  uri: text("uri").notNull(),
  thumbnailUri: text("thumbnail_uri"),
  takenAt: text("taken_at").notNull(),
  notes: text("notes"),
  createdAt: text("created_at").notNull(),
});

export const achievements = sqliteTable("achievements", {
  id: text("id").primaryKey(),
  code: text("code").notNull().unique(),
  name: text("name").notNull(),
  description: text("description"),
  category: text("category").notNull(),
  icon: text("icon"),
  criteria: text("criteria").$type<string>().notNull(), // JSON
  createdAt: text("created_at").notNull(),
});

export const userAchievements = sqliteTable("user_achievements", {
  id: text("id").primaryKey(),
  achievementId: text("achievement_id").notNull().references(() => achievements.id, { onDelete: "cascade" }),
  unlockedAt: text("unlocked_at").notNull(),
  createdAt: text("created_at").notNull(),
});

export const coachMessages = sqliteTable("coach_messages", {
  id: text("id").primaryKey(),
  role: text("role").notNull(), // user, assistant, system
  content: text("content").notNull(),
  tokenCount: integer("token_count"),
  contextSnapshot: text("context_snapshot").$type<string>(), // JSON
  createdAt: text("created_at").notNull(),
});

export const notifications = sqliteTable("notifications", {
  id: text("id").primaryKey(),
  type: text("type").notNull(), // scheduled, gap_alert, streak_nudge, achievement, recovery_based, weekly_digest
  title: text("title").notNull(),
  body: text("body").notNull(),
  scheduledFor: text("scheduled_for"),
  isSent: integer("is_sent", { mode: "boolean" }).notNull().default(false),
  isRead: integer("is_read", { mode: "boolean" }).notNull().default(false),
  relatedEntityType: text("related_entity_type"),
  relatedEntityId: text("related_entity_id"),
  createdAt: text("created_at").notNull(),
});

export const weeklyAssessments = sqliteTable("weekly_assessments", {
  id: text("id").primaryKey(),
  weekStartDate: text("week_start_date").notNull(),
  weightKg: real("weight_kg"),
  chestCm: real("chest_cm"),
  waistCm: real("waist_cm"),
  armsCm: real("arms_cm"),
  thighsCm: real("thighs_cm"),
  strengthRating: integer("strength_rating"),
  moodAvg: integer("mood_avg"),
  energyAvg: integer("energy_avg"),
  workoutCompliancePct: real("workout_compliance_pct"),
  nutritionCompliancePct: real("nutrition_compliance_pct"),
  habitCompliancePct: real("habit_compliance_pct"),
  reflection: text("reflection"),
  nextWeekFocus: text("next_week_focus"),
  structuredScores: text("structured_scores").$type<string>(), // JSON
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const monthlyReviews = sqliteTable("monthly_reviews", {
  id: text("id").primaryKey(),
  monthStartDate: text("month_start_date").notNull(),
  weightChange: real("weight_change"),
  bodyFatChange: real("body_fat_change"),
  bestLifts: text("best_lifts").$type<string>(), // JSON
  habitSummary: text("habit_summary").$type<string>(), // JSON
  sleepAvg: real("sleep_avg"),
  proteinAvg: real("protein_avg"),
  calorieAvg: real("calorie_avg"),
  reflection: text("reflection"),
  achievements: text("achievements").$type<string>(), // JSON array
  goalsReview: text("goals_review").$type<string>(), // JSON
  nextMonthThemes: text("next_month_themes").$type<string>(), // JSON array
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});
