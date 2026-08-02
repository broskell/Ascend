import { WorkoutRepo, WorkoutExerciseRepo } from "@/db/repositories/fitness-repo";
import { MealRepo, MealFoodRepo, FoodRepo, SleepRepo, CheckInRepo, MeasurementRepo } from "@/db/repositories/health-repo";
import { HabitRepo, HabitLogRepo, AssessmentRepo } from "@/db/repositories/life-repo";
import { CorrelationEngine } from "@/engine/correlation/correlation-engine";
import { RecommendationEngine } from "@/engine/recommendation/recommendation-engine";
import { AnalyticsEngine } from "@/engine/analytics/analytics-engine";
import { getWeekStart, todayDateString } from "@/shared/utils/dates";

export interface WeeklyReport {
  title: string;
  period: string;
  sections: WeeklyReportSection[];
}

export interface WeeklyReportSection {
  title: string;
  content: string;
  metrics: string;
  recommendations: string;
}

export const ReportGenerator = {
  async generateWeeklyReport(): Promise<WeeklyReport> {
    const weekStart = getWeekStart();
    const today = todayDateString();

    const sections: WeeklyReportSection[] = [];

    // Workout section
    const workoutSection = await generateWorkoutReview(weekStart, today);
    sections.push(workoutSection);

    // Nutrition section
    const nutritionSection = await generateNutritionReview(weekStart, today);
    sections.push(nutritionSection);

    // Sleep section
    const sleepSection = await generateSleepReview(weekStart, today);
    sections.push(sleepSection);

    // Habits section
    const habitsSection = await generateHabitReview(weekStart, today);
    sections.push(habitsSection);

    // Progress section
    const progressSection = await generateProgressSummary();
    sections.push(progressSection);

    // Recommendations
    const recs = await RecommendationEngine.generateAll();
    const recText = recs.length > 0
      ? recs.map(r => `• ${r.title}: ${r.description}`).join("\n")
      : "No specific recommendations this week. Keep up the consistency!";

    sections.push({
      title: "Recommendations",
      content: "Based on your data this week:",
      metrics: "",
      recommendations: recText,
    });

    return {
      title: "Weekly Performance Report",
      period: `Week of ${weekStart} to ${today}`,
      sections,
    };
  },

  async generateMonthlyReport(): Promise<WeeklyReport> {
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split("T")[0];
    const today = todayDateString();

    const sections: WeeklyReportSection[] = [];

    // Measurements
    const measurements = await MeasurementRepo.getByDateRange(monthStart, today);
    const weightChange = measurements.filter(m => m.weightKg).length >= 2
      ? `${((measurements[measurements.length - 1].weightKg ?? 0) - (measurements[0].weightKg ?? 0)).toFixed(1)}kg`
      : "Insufficient data";

    sections.push({
      title: "Body Changes",
      content: `Weight change this month: ${weightChange}`,
      metrics: `Measurements logged: ${measurements.length}`,
      recommendations: measurements.length < 2 ? "Log weight more consistently for better tracking." : "",
    });

    // Workouts
      const allWs = await WorkoutRepo.getRecent(30);
      const workouts = allWs.filter(w => w.completedAt && w.completedAt >= monthStart);

    sections.push({
      title: "Workout Summary",
      content: `Completed ${workouts.length} workouts this month.`,
      metrics: `Workouts: ${workouts.length}`,
      recommendations: workouts.length < 16 ? "Aim for 16-20 workouts per month for optimal progress." : "Great training volume this month.",
    });

    // Sleep
      const allSleep = await SleepRepo.getRecent(30);
      const sleepLogs = allSleep.filter(s => s.createdDate >= monthStart);
    if (sleepLogs.length > 0) {
      const avgSleep = Math.round(sleepLogs.reduce((a, s) => a + s.durationMinutes, 0) / sleepLogs.length);
      sections.push({
        title: "Sleep Analysis",
        content: `Average sleep: ${Math.floor(avgSleep / 60)}h ${avgSleep % 60}m across ${sleepLogs.length} nights.`,
        metrics: `Avg: ${Math.floor(avgSleep / 60)}h ${avgSleep % 60}m`,
        recommendations: avgSleep < 420 ? "Sleep is below optimal. Aim for 7-8h consistently." : "",
      });
    }

    // Correlations
    const correlations = await CorrelationEngine.discoverAll();
    if (correlations.length > 0) {
      sections.push({
        title: "Patterns Discovered",
        content: correlations.map(c => `• ${c.title}: ${c.description}`).join("\n"),
        metrics: "",
        recommendations: correlations.map(c => c.actionable).filter(Boolean).join("\n"),
      });
    }

    return {
      title: "Monthly Performance Review",
      period: `Month starting ${monthStart}`,
      sections,
    };
  },
};

async function generateWorkoutReview(weekStart: string, today: string): Promise<WeeklyReportSection> {
  const allW = await WorkoutRepo.getRecent(14);
  const workouts = allW.filter(w => w.completedAt && w.completedAt >= weekStart);

  const content = workouts.length > 0
    ? `Completed ${workouts.length} workouts this week.`
    : "No workouts completed this week.";

  const totalDuration = workouts.reduce((a, w) => a + (w.durationSeconds ?? 0), 0);

  return {
    title: "Workout Review",
    content,
    metrics: `Sessions: ${workouts.length}, Total time: ${Math.floor(totalDuration / 60)}m`,
    recommendations: `Target: 5 workouts/week. Next week: ${workouts.length < 4 ? "Focus on consistency — even shorter sessions count." : workouts.length >= 5 ? "Great job! Consider progressive overload." : "Close to target — aim for one more session."}`,
  };
}

async function generateNutritionReview(weekStart: string, today: string): Promise<WeeklyReportSection> {
  let totalProtein = 0, totalCalories = 0, days = 0;
  const date = new Date(weekStart);

  while (date.toISOString().split("T")[0] <= today) {
    const dateStr = date.toISOString().split("T")[0];
    const meals = await MealRepo.getForDate(dateStr);
    if (meals.length > 0) { days++; }

    for (const meal of meals) {
      const mfs = await MealFoodRepo.getByMeal(meal.id);
      for (const mf of mfs) {
        const food = await FoodRepo.getById(mf.foodId);
        if (food) {
          totalProtein += food.proteinG * mf.servings;
          totalCalories += food.caloriesPerServing * mf.servings;
        }
      }
    }
    date.setDate(date.getDate() + 1);
  }

  const avgProtein = days > 0 ? Math.round(totalProtein / days) : 0;
  const avgCalories = days > 0 ? Math.round(totalCalories / days) : 0;

  return {
    title: "Nutrition Review",
    content: `Average: ${avgCalories}kcal, ${avgProtein}g protein across ${days} logged days.`,
    metrics: `Protein avg: ${avgProtein}g/day, Calories avg: ${avgCalories}kcal/day`,
    recommendations: avgProtein < 80
      ? "Protein intake is below target. Prioritize protein in every meal."
      : avgProtein >= 100
        ? "Protein intake is solid. Keep it up."
        : `Close to target — just ${100 - avgProtein}g more daily.`,
  };
}

async function generateSleepReview(weekStart: string, today: string): Promise<WeeklyReportSection> {
  const sleepLogs = await SleepRepo.getRecent(7);
  if (sleepLogs.length === 0) {
    return { title: "Sleep Analysis", content: "No sleep data logged this week.", metrics: "", recommendations: "Start logging your sleep for recovery insights." };
  }

  const avgDuration = sleepLogs.reduce((a, s) => a + s.durationMinutes, 0) / sleepLogs.length;
  const avgQuality = sleepLogs.filter(s => s.quality).reduce((a, s) => a + (s.quality ?? 0), 0) /
    Math.max(1, sleepLogs.filter(s => s.quality).length);

  return {
    title: "Sleep Analysis",
    content: `Average: ${Math.floor(avgDuration / 60)}h ${Math.round(avgDuration % 60)}m, Quality: ${avgQuality.toFixed(1)}/5`,
    metrics: `${sleepLogs.length} nights logged`,
    recommendations: avgDuration < 420
      ? "Sleep is below target. Try consistent bedtime and reducing screen time before bed."
      : `Sleep ${avgDuration >= 450 ? "is good" : "could improve"}. ${avgQuality < 3 ? "Quality needs attention — check for disturbances." : ""}`,
  };
}

async function generateHabitReview(weekStart: string, today: string): Promise<WeeklyReportSection> {
  const habits = await HabitRepo.getAll();
  if (habits.length === 0) {
    return { title: "Habit Review", content: "No habits configured.", metrics: "", recommendations: "Set up daily habits to track consistency." };
  }

  let totalLogs = 0, completedLogs = 0;
  const date = new Date(weekStart);

  while (date.toISOString().split("T")[0] <= today) {
    const dateStr = date.toISOString().split("T")[0];
    const logs = await HabitLogRepo.getForDate(dateStr);
    totalLogs += logs.length;
    completedLogs += logs.filter(l => l.completed).length;
    date.setDate(date.getDate() + 1);
  }

  const pct = totalLogs > 0 ? Math.round((completedLogs / totalLogs) * 100) : 0;

  return {
    title: "Habit Review",
    content: `${pct}% completion rate across ${habits.length} habits.`,
    metrics: `${completedLogs}/${totalLogs} completed`,
    recommendations: pct < 70 ? "Habit consistency needs improvement. Start with 2-3 core habits." : pct >= 90 ? "Excellent habit discipline!" : "Good consistency — keep building momentum.",
  };
}

async function generateProgressSummary(): Promise<WeeklyReportSection> {
  const measurements = await MeasurementRepo.getByDateRange(getWeekStart(), todayDateString());

  if (measurements.length === 0) {
    return { title: "Progress", content: "No measurements logged this week.", metrics: "", recommendations: "Log weight and measurements weekly to track progress." };
  }

  const latest = measurements[measurements.length - 1];
  const first = measurements[0];

  return {
    title: "Progress",
    content: `Weight: ${latest.weightKg ?? "N/A"}kg${first.weightKg && latest.weightKg ? ` (${((latest.weightKg - first.weightKg)).toFixed(1)}kg change)` : ""}`,
    metrics: "Track your weight, chest, waist, arms, and thighs weekly for comprehensive progress tracking.",
    recommendations: "",
  };
}
