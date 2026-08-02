import { MeasurementRepo } from "@/db/repositories/health-repo";
import { WorkoutRepo, ExerciseSetRepo, WorkoutExerciseRepo } from "@/db/repositories/fitness-repo";
import { GoalRepo, HabitRepo, HabitLogRepo } from "@/db/repositories/life-repo";
import { computeTrend } from "@/engine/analytics/metrics/common";
import { todayDateString } from "@/shared/utils/dates";

export interface Prediction {
  title: string;
  current: number;
  predicted: number | string;
  confidence: number;
  timeframe: string;
  explanation: string;
}

export const PredictiveEngine = {
  async predictAll(): Promise<Prediction[]> {
    const preds: Prediction[] = [];

    const weightPred = await predictWeight();
    if (weightPred) preds.push(weightPred);

    const goalPred = await predictGoalCompletion();
    if (goalPred) preds.push(goalPred);

    const habitPred = await predictHabitCompletion();
    if (habitPred) preds.push(habitPred);

    return preds;
  },
};

async function predictWeight(): Promise<Prediction | null> {
  const allMeas = await MeasurementRepo.getAll();
  const measurements = allMeas.slice(0, 30).reverse();
  const validWeights = measurements
    .filter((m) => m.weightKg != null)
    .map((m) => ({ date: m.date, weightKg: m.weightKg as number }));

  if (validWeights.length < 5) return null;

  const trend = computeTrend(
    validWeights.map(w => w.weightKg),
    validWeights.map(w => w.date)
  );

  // Weekly rate from last 7 entries
  let weeklyRate = 0;
  if (validWeights.length >= 8) {
    const oldAvg = validWeights.slice(0, 3).reduce((a, b) => a + b.weightKg, 0) / 3;
    const newAvg = validWeights.slice(-3).reduce((a, b) => a + b.weightKg, 0) / 3;
    const daysDiff = new Date(validWeights[validWeights.length - 1].date).getTime() -
      new Date(validWeights[0].date).getTime();
    weeklyRate = ((newAvg - oldAvg) / Math.max(1, daysDiff)) * 7 * 86400000;
  }

  const currentWeight = validWeights[validWeights.length - 1].weightKg;
  const predicted30d = currentWeight + (weeklyRate * 4.3);

  const confidence = validWeights.length >= 14 ? 0.8 : validWeights.length >= 7 ? 0.6 : 0.4;

  return {
    title: "Weight Prediction (30 days)",
    current: currentWeight,
    predicted: `${predicted30d.toFixed(1)}kg`,
    confidence,
    timeframe: "30 days",
    explanation: `Based on your ${trend.direction} trend of ${Math.abs(weeklyRate).toFixed(2)}kg/week, your predicted weight in 30 days is ${predicted30d.toFixed(1)}kg. Confidence: ${Math.round(confidence * 100)}%`,
  };
}

async function predictGoalCompletion(): Promise<Prediction | null> {
  const activeGoals = await GoalRepo.getActive();
  if (activeGoals.length === 0) return null;

  const goal = activeGoals[0];
  if (!goal.targetValue || goal.currentValue == null) return null;

  const progress = await import("@/db/repositories/life-repo").then(m => m.GoalProgressRepo.getByGoal(goal.id));
  if (progress.length < 3) return null;

  const values = progress.map(p => p.value ?? 0);
  const dates = progress.map(p => p.date);
  const trend = computeTrend(values, dates);

  const remaining = goal.targetValue - goal.currentValue;
  let ratePerDay = 0;
  if (progress.length >= 3) {
    const first = progress[0];
    const last = progress[progress.length - 1];
    const daysDiff = (new Date(last.date).getTime() - new Date(first.date).getTime()) / 86400000;
    ratePerDay = ((last.value ?? 0) - (first.value ?? 0)) / Math.max(1, daysDiff);
  }

  if (ratePerDay <= 0) return null;

  const daysRemaining = Math.ceil(remaining / ratePerDay);

  return {
    title: `Goal: ${goal.title}`,
    current: goal.currentValue,
    predicted: `${goal.targetValue} ${goal.unit ?? ""} (in ${daysRemaining} days)`,
    confidence: Math.min(0.8, progress.length / 14),
    timeframe: `${daysRemaining} days`,
    explanation: `At your current rate of ${ratePerDay.toFixed(1)} ${goal.unit ?? ""}/day, you'll reach your target of ${goal.targetValue} ${goal.unit ?? ""} in approximately ${daysRemaining} days.`,
  };
}

async function predictHabitCompletion(): Promise<Prediction | null> {
  const habits = await HabitRepo.getAll();
  if (habits.length === 0) return null;

  const habit = habits[0]; // Use first habit as sample
  const logs = await HabitLogRepo.getForHabit(habit.id, 30);
  if (logs.length < 7) return null;

  const completedDays = logs.filter(l => l.completed).length;
  const rate = completedDays / logs.length;

  return {
    title: `Habit: ${habit.name}`,
    current: Math.round(rate * 100),
    predicted: `${Math.round(rate * 100)}% (consistent)`,
    confidence: Math.min(0.9, logs.length / 30),
    timeframe: "30-day projection",
    explanation: `Your ${habit.name} habit has a ${Math.round(rate * 100)}% completion rate over the last ${logs.length} days. At this rate, expect similar consistency going forward.`,
  };
}
