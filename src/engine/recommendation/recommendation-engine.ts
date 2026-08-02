import { WorkoutRepo, ExerciseSetRepo, WorkoutExerciseRepo } from "@/db/repositories/fitness-repo";
import { MealRepo, MealFoodRepo, FoodRepo, SleepRepo, CheckInRepo, MeasurementRepo } from "@/db/repositories/health-repo";
import { HabitRepo, HabitLogRepo, TaskRepo } from "@/db/repositories/life-repo";
import { MemoryStore } from "@/engine/memory/memory-store";
import { AnalyticsEngine } from "@/engine/analytics/analytics-engine";
import { todayDateString, getWeekStart } from "@/shared/utils/dates";

export interface Recommendation {
  category: "nutrition" | "workout" | "sleep" | "recovery" | "habits" | "general";
  priority: "info" | "warning" | "critical";
  title: string;
  description: string;
  reason: string;
  metrics: string;
  confidence: number;
}

export const RecommendationEngine = {
  async generateAll(): Promise<Recommendation[]> {
    const recs: Recommendation[] = [];
    const today = todayDateString();

    const nutritionRec = await checkNutrition(today);
    if (nutritionRec) recs.push(nutritionRec);

    const sleepRec = await checkSleep(today);
    if (sleepRec) recs.push(sleepRec);

    const workoutRec = await checkWorkoutConsistency();
    if (workoutRec) recs.push(workoutRec);

    const hydrationRec = await checkHydration(today);
    if (hydrationRec) recs.push(hydrationRec);

    const habitRec = await checkHabits(today);
    if (habitRec) recs.push(habitRec);

    const weeklyRec = await checkWeeklyAssessment();
    if (weeklyRec) recs.push(weeklyRec);

    return recs.sort((a, b) => {
      const order = { critical: 0, warning: 1, info: 2 };
      return order[a.priority] - order[b.priority];
    });
  },
};

async function checkNutrition(today: string): Promise<Recommendation | null> {
  const meals = await MealRepo.getForDate(today);
  let totalProtein = 0, totalCalories = 0;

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

  const proteinTarget = 100;
  const proteinPct = totalProtein / proteinTarget;

  if (proteinPct < 0.7 && new Date().getHours() > 18) {
    return {
      category: "nutrition",
      priority: "warning",
      title: "Increase Protein Intake",
      description: `You're at ${Math.round(totalProtein)}g protein today — ${Math.round(proteinTarget - totalProtein)}g short of your ${proteinTarget}g target.`,
      reason: `Protein below 70% of target with limited eating window remaining.`,
      metrics: `Protein: ${Math.round(totalProtein)}g / ${proteinTarget}g (${Math.round(proteinPct * 100)}%)`,
      confidence: 0.9,
    };
  }

  if (totalCalories < 1500 && meals.length > 0) {
    return {
      category: "nutrition",
      priority: "info",
      title: "Consider More Calories",
      description: `You're at ${Math.round(totalCalories)}kcal today — below maintenance. Add calorie-dense foods like nuts, ghee, or peanut butter.`,
      reason: `Calories below estimated maintenance level.`,
      metrics: `Calories: ${Math.round(totalCalories)}kcal`,
      confidence: 0.7,
    };
  }

  return null;
}

async function checkSleep(today: string): Promise<Recommendation | null> {
  const todaySleep = await SleepRepo.getForDate(today);
  if (!todaySleep) return null;

  if (todaySleep.durationMinutes < 360) {
    return {
      category: "sleep",
      priority: "critical",
      title: "Prioritize Sleep Tonight",
      description: `You slept ${Math.floor(todaySleep.durationMinutes / 60)}h ${todaySleep.durationMinutes % 60}m last night. Aim for 7-8h tonight.`,
      reason: `Sleep duration below 6 hours significantly impairs recovery and muscle growth.`,
      metrics: `Sleep: ${Math.floor(todaySleep.durationMinutes / 60)}h ${todaySleep.durationMinutes % 60}m (target: 7-8h)`,
      confidence: 0.95,
    };
  }

  if (todaySleep.durationMinutes < 420 && (todaySleep.quality ?? 3) <= 2) {
    return {
      category: "sleep",
      priority: "warning",
      title: "Improve Sleep Quality",
      description: `Sleep duration is ${Math.floor(todaySleep.durationMinutes / 60)}h with low quality. Consider earlier bedtime or reducing screen time.`,
      reason: `Low quality sleep reduces recovery effectiveness even with adequate duration.`,
      metrics: `Sleep ${Math.floor(todaySleep.durationMinutes / 60)}h, Quality: ${todaySleep.quality}/5`,
      confidence: 0.8,
    };
  }

  return null;
}

async function checkWorkoutConsistency(): Promise<Recommendation | null> {
  const weekStart = getWeekStart();
  const recentWorkouts = await WorkoutRepo.getRecent(14);
  const thisWeekWorkouts = recentWorkouts.filter(w => w.completedAt && w.completedAt >= weekStart);

  if (thisWeekWorkouts.length === 0 && new Date().getDay() >= 4) {
    return {
      category: "workout",
      priority: "warning",
      title: "Get Back to Training",
      description: "No workouts logged this week. Even a lighter session will help maintain consistency.",
      reason: `Zero workouts this week with ${5 - new Date().getDay()} days remaining.`,
      metrics: `Workouts this week: 0 / 5 scheduled`,
      confidence: 0.85,
    };
  }

  if (thisWeekWorkouts.length >= 4) {
    return {
      category: "workout",
      priority: "info",
      title: "Great Training Consistency",
      description: `You've completed ${thisWeekWorkouts.length} workouts this week. Stay on track to hit all 5.`,
      reason: `High workout compliance this week.`,
      metrics: `Workouts: ${thisWeekWorkouts.length} / 5`,
      confidence: 0.9,
    };
  }

  return null;
}

async function checkHydration(today: string): Promise<Recommendation | null> {
  const checkInRow = await CheckInRepo.getForDate(today);
  const checkIn = checkInRow.find(c => c.type === "morning");
  const water = checkIn?.waterConsumed ?? 0;

  if (water < 1500 && new Date().getHours() > 18) {
    return {
      category: "nutrition",
      priority: "info",
      title: "Drink More Water",
      description: `You've had ${water}ml of water today — ${2500 - water}ml below the 2.5L target.`,
      reason: `Hydration below 60% of target in the evening.`,
      metrics: `Water: ${water}ml / 2500ml (${Math.round((water / 2500) * 100)}%)`,
      confidence: 0.85,
    };
  }

  return null;
}

async function checkHabits(today: string): Promise<Recommendation | null> {
  const habits = await HabitRepo.getAll();
  const logs = await HabitLogRepo.getForDate(today);
  const completed = logs.filter(l => l.completed).length;
  const pct = habits.length > 0 ? (completed / habits.length) * 100 : 100;

  if (pct < 50 && habits.length > 3) {
    return {
      category: "habits",
      priority: "info",
      title: "Complete Your Habits",
      description: `Only ${completed}/${habits.length} habits completed today (${Math.round(pct)}%). Take 5 minutes to check them off.`,
      reason: `Habit completion below 50% for the day.`,
      metrics: `Habits: ${completed} / ${habits.length}`,
      confidence: 0.9,
    };
  }

  return null;
}

async function checkWeeklyAssessment(): Promise<Recommendation | null> {
  const weekStart = getWeekStart();
  const today = todayDateString();

  // Check if it's Monday and no assessment exists
  if (new Date().getDay() === 1 && today > weekStart) {
    return {
      category: "general",
      priority: "info",
      title: "Complete Weekly Assessment",
      description: "It's Monday — time for your weekly review. Log your weight, measurements, and reflection.",
      reason: `Weekly assessment due for week of ${weekStart}.`,
      metrics: `Week starting: ${weekStart}`,
      confidence: 0.95,
    };
  }

  return null;
}
