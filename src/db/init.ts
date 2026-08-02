import * as SQLite from "expo-sqlite";

const TABLES = [
  `CREATE TABLE IF NOT EXISTS user_profile (
    id TEXT PRIMARY KEY, display_name TEXT, goal_weight REAL, height REAL, birth_date TEXT,
    preferences TEXT, privacy_settings TEXT, created_at TEXT NOT NULL, updated_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS exercises (
    id TEXT PRIMARY KEY, name TEXT NOT NULL, muscle_group TEXT NOT NULL, equipment TEXT,
    instructions TEXT, is_custom INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL, updated_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS workouts (
    id TEXT PRIMARY KEY, name TEXT NOT NULL, type TEXT NOT NULL, scheduled_date TEXT,
    started_at TEXT, completed_at TEXT, duration_seconds INTEGER, perceived_effort INTEGER,
    notes TEXT, created_at TEXT NOT NULL, updated_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS workout_exercises (
    id TEXT PRIMARY KEY, workout_id TEXT NOT NULL REFERENCES workouts(id) ON DELETE CASCADE,
    exercise_id TEXT NOT NULL REFERENCES exercises(id) ON DELETE CASCADE, sort_order INTEGER NOT NULL,
    notes TEXT, created_at TEXT NOT NULL, updated_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS exercise_sets (
    id TEXT PRIMARY KEY, workout_exercise_id TEXT NOT NULL REFERENCES workout_exercises(id) ON DELETE CASCADE,
    set_number INTEGER NOT NULL, reps INTEGER, weight_kg REAL, rpe REAL,
    is_warmup INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL, updated_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS foods (
    id TEXT PRIMARY KEY, name TEXT NOT NULL, brand TEXT, serving_size_g REAL NOT NULL DEFAULT 100,
    calories_per_serving REAL NOT NULL, protein_g REAL NOT NULL DEFAULT 0, carbs_g REAL NOT NULL DEFAULT 0,
    fat_g REAL NOT NULL DEFAULT 0, fiber_g REAL NOT NULL DEFAULT 0, is_common INTEGER NOT NULL DEFAULT 0,
    barcode TEXT, created_at TEXT NOT NULL, updated_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS meals (
    id TEXT PRIMARY KEY, type TEXT NOT NULL, eaten_at TEXT NOT NULL, notes TEXT,
    created_at TEXT NOT NULL, updated_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS meal_foods (
    id TEXT PRIMARY KEY, meal_id TEXT NOT NULL REFERENCES meals(id) ON DELETE CASCADE,
    food_id TEXT NOT NULL REFERENCES foods(id) ON DELETE CASCADE, servings REAL NOT NULL DEFAULT 1,
    grams_actual REAL, created_at TEXT NOT NULL, updated_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS sleep_logs (
    id TEXT PRIMARY KEY, bed_time TEXT NOT NULL, wake_time TEXT NOT NULL,
    duration_minutes INTEGER NOT NULL, quality INTEGER, notes TEXT,
    created_date TEXT NOT NULL, created_at TEXT NOT NULL, updated_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS check_ins (
    id TEXT PRIMARY KEY, type TEXT NOT NULL, date TEXT NOT NULL, mood INTEGER, energy INTEGER,
    stress INTEGER, soreness INTEGER, appetite INTEGER, illness INTEGER DEFAULT 0,
    water_consumed INTEGER, protein_consumed INTEGER, workout_done INTEGER,
    meals_done INTEGER, creatine_taken INTEGER, supplements_taken INTEGER,
    journal_text TEXT, pre_workout_masturbation TEXT, pre_workout_masturbation_count TEXT,
    pre_workout_masturbation_feeling TEXT, day_rating INTEGER, restfulness INTEGER,
    created_at TEXT NOT NULL, updated_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS measurements (
    id TEXT PRIMARY KEY, date TEXT NOT NULL, weight_kg REAL, body_fat_pct REAL,
    chest_cm REAL, waist_cm REAL, arms_cm REAL, thighs_cm REAL, shoulders_cm REAL,
    neck_cm REAL, notes TEXT, created_at TEXT NOT NULL, updated_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS rule_logs (
    id TEXT PRIMARY KEY, rule_id TEXT NOT NULL, triggered_at TEXT NOT NULL,
    context TEXT, action_taken TEXT, dismissed INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS memory_entries (
    id TEXT PRIMARY KEY, type TEXT NOT NULL, key TEXT NOT NULL, value TEXT NOT NULL,
    confidence REAL NOT NULL DEFAULT 0.5, source TEXT NOT NULL, last_observed_at TEXT NOT NULL,
    occurrence_count INTEGER NOT NULL DEFAULT 1, created_at TEXT NOT NULL, updated_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS job_logs (
    id TEXT PRIMARY KEY, job_id TEXT NOT NULL, started_at TEXT NOT NULL,
    completed_at TEXT, status TEXT NOT NULL, error TEXT, created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS feature_flags (
    key TEXT PRIMARY KEY, enabled INTEGER NOT NULL DEFAULT 0,
    overridden_by_user INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL, updated_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS analytics_cache (
    metric_key TEXT PRIMARY KEY, value TEXT NOT NULL, computed_at TEXT NOT NULL, data_through_date TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS habits (
    id TEXT PRIMARY KEY, name TEXT NOT NULL, description TEXT, frequency_type TEXT NOT NULL,
    frequency_config TEXT, color TEXT, icon TEXT, is_archived INTEGER NOT NULL DEFAULT 0,
    category TEXT, created_at TEXT NOT NULL, updated_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS habit_logs (
    id TEXT PRIMARY KEY, habit_id TEXT NOT NULL REFERENCES habits(id) ON DELETE CASCADE,
    logged_date TEXT NOT NULL, completed INTEGER NOT NULL DEFAULT 0,
    value REAL, note TEXT, created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS tasks (
    id TEXT PRIMARY KEY, title TEXT NOT NULL, description TEXT, due_date TEXT,
    priority TEXT NOT NULL DEFAULT 'medium', status TEXT NOT NULL DEFAULT 'pending',
    category TEXT NOT NULL DEFAULT 'personal', related_goal_id TEXT,
    energy_level_required TEXT, estimated_minutes INTEGER,
    is_recurring INTEGER NOT NULL DEFAULT 0, recurring_rule TEXT,
    completed_at TEXT, sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL, updated_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS journal_entries (
    id TEXT PRIMARY KEY, title TEXT, content TEXT NOT NULL, mood INTEGER,
    tags TEXT, category TEXT, entry_date TEXT NOT NULL,
    created_at TEXT NOT NULL, updated_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS goals (
    id TEXT PRIMARY KEY, title TEXT NOT NULL, description TEXT, category TEXT NOT NULL,
    target_value REAL, current_value REAL, unit TEXT, start_date TEXT NOT NULL,
    target_date TEXT, status TEXT NOT NULL DEFAULT 'active',
    parent_goal_id TEXT, created_at TEXT NOT NULL, updated_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS goal_progress (
    id TEXT PRIMARY KEY, goal_id TEXT NOT NULL REFERENCES goals(id) ON DELETE CASCADE,
    date TEXT NOT NULL, value REAL, note TEXT, created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS photos (
    id TEXT PRIMARY KEY, type TEXT NOT NULL, uri TEXT NOT NULL,
    thumbnail_uri TEXT, taken_at TEXT NOT NULL, notes TEXT, created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS achievements (
    id TEXT PRIMARY KEY, code TEXT NOT NULL UNIQUE, name TEXT NOT NULL,
    description TEXT, category TEXT NOT NULL, icon TEXT, criteria TEXT NOT NULL,
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS user_achievements (
    id TEXT PRIMARY KEY, achievement_id TEXT NOT NULL REFERENCES achievements(id) ON DELETE CASCADE,
    unlocked_at TEXT NOT NULL, created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS coach_messages (
    id TEXT PRIMARY KEY, role TEXT NOT NULL, content TEXT NOT NULL,
    token_count INTEGER, context_snapshot TEXT, created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS notifications (
    id TEXT PRIMARY KEY, type TEXT NOT NULL, title TEXT NOT NULL, body TEXT NOT NULL,
    scheduled_for TEXT, is_sent INTEGER NOT NULL DEFAULT 0, is_read INTEGER NOT NULL DEFAULT 0,
    related_entity_type TEXT, related_entity_id TEXT, created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS weekly_assessments (
    id TEXT PRIMARY KEY, week_start_date TEXT NOT NULL, weight_kg REAL, chest_cm REAL,
    waist_cm REAL, arms_cm REAL, thighs_cm REAL, strength_rating INTEGER,
    mood_avg INTEGER, energy_avg INTEGER, workout_compliance_pct REAL,
    nutrition_compliance_pct REAL, habit_compliance_pct REAL,
    reflection TEXT, next_week_focus TEXT, structured_scores TEXT,
    created_at TEXT NOT NULL, updated_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS monthly_reviews (
    id TEXT PRIMARY KEY, month_start_date TEXT NOT NULL, weight_change REAL,
    body_fat_change REAL, best_lifts TEXT, habit_summary TEXT,
    sleep_avg REAL, protein_avg REAL, calorie_avg REAL,
    reflection TEXT, achievements TEXT, goals_review TEXT,
    next_month_themes TEXT, created_at TEXT NOT NULL, updated_at TEXT NOT NULL
  )`,
];

const INDICES = [
  `CREATE INDEX IF NOT EXISTS idx_workout_sched ON workouts(scheduled_date)`,
  `CREATE INDEX IF NOT EXISTS idx_workout_completed ON workouts(completed_at)`,
  `CREATE INDEX IF NOT EXISTS idx_we_workout ON workout_exercises(workout_id)`,
  `CREATE INDEX IF NOT EXISTS idx_es_we ON exercise_sets(workout_exercise_id)`,
  `CREATE INDEX IF NOT EXISTS idx_sleep_date ON sleep_logs(created_date)`,
  `CREATE INDEX IF NOT EXISTS idx_meal_eaten ON meals(eaten_at)`,
  `CREATE INDEX IF NOT EXISTS idx_measurement_date ON measurements(date)`,
  `CREATE INDEX IF NOT EXISTS idx_checkin_date ON check_ins(date)`,
  `CREATE INDEX IF NOT EXISTS idx_checkin_type ON check_ins(type)`,
  `CREATE INDEX IF NOT EXISTS idx_habit_log_date ON habit_logs(logged_date)`,
  `CREATE INDEX IF NOT EXISTS idx_habit_log_habit ON habit_logs(habit_id)`,
  `CREATE INDEX IF NOT EXISTS idx_task_status ON tasks(status)`,
  `CREATE INDEX IF NOT EXISTS idx_journal_date ON journal_entries(entry_date)`,
  `CREATE INDEX IF NOT EXISTS idx_mf_meal ON meal_foods(meal_id)`,
];

export async function initDatabase(): Promise<void> {
  const expo = SQLite.openDatabaseSync("ascend.db");
  await expo.execAsync("PRAGMA journal_mode = WAL;");
  await expo.execAsync("PRAGMA foreign_keys = ON;");

  for (const sql of TABLES) {
    await expo.execAsync(sql);
  }
  for (const sql of INDICES) {
    await expo.execAsync(sql);
  }
}
