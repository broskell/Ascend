import { WorkoutRepo, UserProfileRepo } from "@/db/repositories/fitness-repo";
import { MealRepo, MealFoodRepo, FoodRepo, SleepRepo, CheckInRepo, MeasurementRepo } from "@/db/repositories/health-repo";
import { HabitRepo, HabitLogRepo, TaskRepo } from "@/db/repositories/life-repo";
import { calculateReadiness, type ReadinessInput } from "@/shared/utils/readiness";
import { todayDateString, formatDate, getWeekStart, daysAgo } from "@/shared/utils/dates";
import { NutritionService } from "@/features/health/services/health-service";
import { calculateMealMacros } from "@/shared/utils/macros";
import { AnalyticsEngine } from "@/engine/analytics/analytics-engine";
import { evaluateRules } from "@/engine/rules/rule-engine";
import { computeStreak } from "@/engine/analytics/metrics/common";
import { db, schema } from "@/db";
import { eq } from "drizzle-orm";

export interface DashboardData {
  date: string;
  readiness: { score: number; color: "green" | "yellow" | "red"; breakdown: { label: string; score: number; weight: number }[] };
  weight: { current: number | null; goal: number | null };
  nutrition: { calories: number; caloriesTarget: number; protein: number; proteinTarget: number; carbs: number; fat: number; fiber: number };
  water: { current: number; target: number };
  sleep: { durationMinutes: number | null; quality: number | null; debt: number };
  workout: { completed: boolean; streak: number; thisWeek: number };
  habits: { total: number; completed: number; percentage: number };
  tasks: { total: number; pending: number };
  coachMessage: string;
  streaks: { label: string; value: number }[];
  stats: { label: string; value: string; progress?: number; color?: string }[];
}

const WATER_TARGET = 2500;
const PROTEIN_TARGET = 100;
const CALORIE_TARGET = 2400;

export async function getDashboardData(): Promise<DashboardData> {
  const today = todayDateString();
  const date = new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });

  // Weight
  const latestMeasurement = await MeasurementRepo.getLatest();
  const profile = await UserProfileRepo.get();

  // Sleep
  const todaySleep = await SleepRepo.getForDate(today);
  const sleepLogs = await SleepRepo.getRecent(7);
  const sleepAnalysis = await AnalyticsEngine.getSleepAnalysis(
    sleepLogs.filter(s => s.createdDate !== today).map(s => ({
      date: s.createdDate,
      durationMinutes: s.durationMinutes,
      quality: s.quality ?? undefined,
    }))
  );

  // Nutrition
  const meals = await MealRepo.getForDate(today);
  const allFoods: { proteinG: number; carbsG: number; fatG: number; fiberG: number; servings: number }[] = [];
  for (const meal of meals) {
    const mealFoods = await MealFoodRepo.getByMeal(meal.id);
    for (const mf of mealFoods) {
      const food = await FoodRepo.getById(mf.foodId);
      if (food) allFoods.push({ proteinG: food.proteinG, carbsG: food.carbsG, fatG: food.fatG, fiberG: food.fiberG, servings: mf.servings });
    }
  }
  const macros = calculateMealMacros(allFoods);

  // Water - from morning check-in
  const morningCheckIn = await CheckInRepo.getByType(today, "morning");
  const waterCurrent = morningCheckIn?.waterConsumed ?? 0;

  // Workout
  const todayWorkouts = await WorkoutRepo.getForDate(today);
  const todayWorkout = todayWorkouts[0];
  const workoutCompleted = todayWorkout?.completedAt != null;
  const recentWorkouts = await WorkoutRepo.getRecent(90);
  const completedDates = [...new Set(recentWorkouts.filter(w => w.completedAt).map(w => w.scheduledDate ?? w.completedAt!.split("T")[0]))].sort().reverse();
  const workoutStreak = computeStreak(completedDates);
  const thisWeekStart = getWeekStart();
  const thisWeekWorkouts = recentWorkouts.filter(w => w.completedAt && w.completedAt >= thisWeekStart).length;

  // Habits
  const habits = await HabitRepo.getAll();
  const todayHabitLogs = await HabitLogRepo.getForDate(today);
  const habitCompleted = todayHabitLogs.filter(l => l.completed).length;
  const habitTotal = habits.length;
  const habitPct = habitTotal > 0 ? Math.round((habitCompleted / habitTotal) * 100) : 0;

  // Tasks
  const pendingTasks = await TaskRepo.getAll();
  const tasksTotal = pendingTasks.length;

  // Readiness
  const readinessInput: ReadinessInput = {
    sleepDurationMinutes: todaySleep?.durationMinutes ?? sleepAnalysis.sevenDayAvg ?? 420,
    sleepQuality: todaySleep?.quality ?? Math.round(sleepAnalysis.avgQuality) ?? 3,
    hydrationMl: waterCurrent,
    hydrationTargetMl: WATER_TARGET,
    proteinG: Math.round(macros.protein),
    proteinTargetG: PROTEIN_TARGET,
    mood: morningCheckIn?.mood ?? 7,
    energy: morningCheckIn?.energy ?? 7,
    stress: morningCheckIn?.stress ?? 4,
    soreness: morningCheckIn?.soreness ?? 3,
  };
  const readiness = calculateReadiness(readinessInput);

  // Rule engine evaluation
  const ruleResults = await evaluateRules({
    sleepWarning: { sleepDurationMinutes: todaySleep?.durationMinutes ?? sleepAnalysis.sevenDayAvg ?? 420, sleepQuality: todaySleep?.quality ?? undefined },
    proteinGap: {
      currentProteinG: Math.round(macros.protein),
      targetProteinG: PROTEIN_TARGET,
      timeOfDay: new Date().toTimeString().slice(0, 5),
    },
    weightPlateau: latestMeasurement ? {
      currentWeightKg: latestMeasurement.weightKg ?? 0,
      weightsLast14Days: [],
      goal: "bulk",
    } : undefined,
    workoutSkip: { missedConsecutiveWorkouts: workoutCompleted ? 0 : 1, totalScheduledThisWeek: 5 },
  });

  // Persist rule logs to DB and create notifications
  const now = new Date().toISOString();
  for (const rule of ruleResults) {
    try {
      await db.insert(schema.ruleLogs).values({
        id: `rl_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
        ruleId: rule.ruleId,
        triggeredAt: now,
        context: JSON.stringify(rule.metadata ?? {}),
        actionTaken: rule.shouldNotify ? "notification_created" : "logged_only",
        dismissed: false,
        createdAt: now,
      }).run();
    } catch { /* silent */ }

    if (rule.shouldNotify && rule.notificationTitle) {
      try {
        await db.insert(schema.notifications).values({
          id: `notif_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
          type: "gap_alert",
          title: rule.notificationTitle,
          body: rule.notificationBody ?? rule.message,
          isSent: false,
          isRead: false,
          createdAt: now,
        }).run();
      } catch { /* silent */ }
    }
  }

  // Record memory patterns
  if (todaySleep && todaySleep.durationMinutes < 360) {
    const { MemoryStore } = await import("@/engine/memory/memory-store");
    await MemoryStore.upsert({ type: "pattern", key: "low_sleep_days", value: { duration: todaySleep.durationMinutes, date: today }, source: "behavior_pattern" });
  }

  // Persist analytics cache
  try {
    const key = `dashboard_${today}`;
    const existing = await db.select().from(schema.analyticsCache).all();
    const found = existing.find(e => e.metricKey === key);
    const cachePayload = { readiness: readiness.score, protein: Math.round(macros.protein), calories: Math.round(macros.calories) };
    if (found) {
      await db.delete(schema.analyticsCache).where(eq(schema.analyticsCache.metricKey, key)).run();
    }
    await db.insert(schema.analyticsCache).values({
      metricKey: key,
      value: JSON.stringify(cachePayload),
      computedAt: now,
      dataThroughDate: today,
    }).run();
  } catch { /* silent */ }

  // Coach message
  const coachMessage = ruleResults.length > 0
    ? ruleResults[0].message
    : morningCheckIn
      ? `Good ${new Date().getHours() < 12 ? "morning" : "afternoon"}! Your readiness is ${readiness.score} — ${readiness.color === "green" ? "looking great today." : readiness.color === "yellow" ? "take it steady." : "prioritize recovery."}`
      : "Start your day with a morning check-in to get personalized insights.";

  // Streaks
  const habitStreak = habits.length > 0 ? habitPct > 80 ? 7 : habitPct > 50 ? 3 : 0 : 0;

  return {
    date,
    readiness: { score: readiness.score, color: readiness.color, breakdown: readiness.breakdown },
    weight: {
      current: latestMeasurement?.weightKg ?? null,
      goal: profile?.goalWeight ?? 75,
    },
    nutrition: {
      calories: Math.round(macros.calories),
      caloriesTarget: CALORIE_TARGET,
      protein: Math.round(macros.protein),
      proteinTarget: PROTEIN_TARGET,
      carbs: Math.round(macros.carbs),
      fat: Math.round(macros.fat),
      fiber: Math.round(macros.fiber),
    },
    water: { current: waterCurrent, target: WATER_TARGET },
    sleep: {
      durationMinutes: todaySleep?.durationMinutes ?? null,
      quality: todaySleep?.quality ?? null,
      debt: sleepAnalysis.sleepDebt,
    },
    workout: { completed: workoutCompleted, streak: workoutStreak, thisWeek: thisWeekWorkouts },
    habits: { total: habitTotal, completed: habitCompleted, percentage: habitPct },
    tasks: { total: tasksTotal, pending: tasksTotal },
    coachMessage,
    streaks: [
      { label: "Workout", value: workoutStreak },
      { label: "Habits", value: habitStreak },
    ],
    stats: [
      { label: "Calories", value: `${Math.round(macros.calories)} / ${CALORIE_TARGET}`, progress: Math.min(100, (Math.round(macros.calories) / CALORIE_TARGET) * 100), color: "#ff9f0a" },
      { label: "Protein", value: `${Math.round(macros.protein)}g / ${PROTEIN_TARGET}g`, progress: Math.min(100, (Math.round(macros.protein) / PROTEIN_TARGET) * 100), color: "#3b82f6" },
      { label: "Water", value: `${waterCurrent / 1000}L / ${WATER_TARGET / 1000}L`, progress: Math.min(100, (waterCurrent / WATER_TARGET) * 100), color: "#3b82f6" },
      { label: "Sleep", value: todaySleep ? `${Math.floor(todaySleep.durationMinutes / 60)}h ${todaySleep.durationMinutes % 60}m` : "Not logged", progress: todaySleep ? Math.min(100, (todaySleep.durationMinutes / 480) * 100) : 0, color: "#34c759" },
      { label: "Habits", value: `${habitCompleted}/${habitTotal}`, progress: habitPct, color: "#34c759" },
      { label: "Weight", value: latestMeasurement?.weightKg ? `${latestMeasurement.weightKg}kg` : "Not measured", color: "#a1a1a6" },
    ],
  };
}
