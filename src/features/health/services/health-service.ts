import { MealRepo, MealFoodRepo, FoodRepo, SleepRepo, CheckInRepo, MeasurementRepo } from "@/db/repositories/health-repo";
import { todayDateString, daysAgo, formatDate } from "@/shared/utils/dates";
import { calculateMealMacros } from "@/shared/utils/macros";

export const NutritionService = {
  async getTodayMeals() {
    return MealRepo.getForDate(todayDateString());
  },

  async getMealWithFoods(mealId: string) {
    const meal = await MealRepo.getById(mealId);
    if (!meal) return null;
    const mealFoods = await MealFoodRepo.getByMeal(mealId);
    const foods = await Promise.all(mealFoods.map(async mf => {
      const food = await FoodRepo.getById(mf.foodId);
      return { ...mf, food };
    }));
    return { ...meal, foods };
  },

  async getTodayNutrition() {
    const meals = await this.getTodayMeals();
    const allFoods: { proteinG: number; carbsG: number; fatG: number; fiberG: number; servings: number }[] = [];

    for (const meal of meals) {
      const mealFoods = await MealFoodRepo.getByMeal(meal.id);
      for (const mf of mealFoods) {
        const food = await FoodRepo.getById(mf.foodId);
        if (food) {
          allFoods.push({
            proteinG: food.proteinG,
            carbsG: food.carbsG,
            fatG: food.fatG,
            fiberG: food.fiberG,
            servings: mf.servings,
          });
        }
      }
    }

    const macros = calculateMealMacros(allFoods);
    return {
      meals: meals.length,
      ...macros,
      calories: Math.round(macros.calories),
      protein: Math.round(macros.protein),
      carbs: Math.round(macros.carbs),
      fat: Math.round(macros.fat),
      fiber: Math.round(macros.fiber),
    };
  },

  async logMeal(type: string, foods: { foodId: string; servings: number; gramsActual?: number }[], notes?: string) {
    const mealId = await MealRepo.create({ type, eatenAt: new Date().toISOString(), notes });
    for (const f of foods) {
      await MealFoodRepo.create({ mealId, foodId: f.foodId, servings: f.servings, gramsActual: f.gramsActual });
    }
    return mealId;
  },

  async getProteinAlternatives() {
    const foods = await FoodRepo.getAll();
    return foods.filter(f => f.proteinG > 15).sort((a, b) => b.proteinG - a.proteinG);
  },

  async getCommonFoods() {
    return FoodRepo.getCommon();
  },

  async searchFoods(query: string) {
    return FoodRepo.search(query);
  },

  async addFood(name: string, data: { caloriesPerServing: number; proteinG: number; carbsG: number; fatG: number; fiberG?: number; servingSizeG?: number }) {
    return FoodRepo.create({ name, ...data, fiberG: data.fiberG ?? 0, servingSizeG: data.servingSizeG ?? 100, isCommon: true });
  },
};

export const SleepService = {
  async getTodaySleep() {
    return SleepRepo.getForDate(todayDateString());
  },

  async getWeeklyAnalysis() {
    const logs = await SleepRepo.getRecent(7);
    if (logs.length === 0) return null;

    const avgDuration = logs.reduce((a, l) => a + l.durationMinutes, 0) / logs.length;
    const avgQuality = logs.filter(l => l.quality).reduce((a, l) => a + (l.quality ?? 0), 0) / Math.max(1, logs.filter(l => l.quality).length);
    const sleepDebt = Math.max(0, (480 - avgDuration) * logs.length / 60);

    return {
      avgDuration: Math.round(avgDuration),
      avgQuality: Math.round(avgQuality * 10) / 10,
      sleepDebt: Math.round(sleepDebt * 10) / 10,
      entries: logs.length,
      needsAttention: avgDuration < 420,
    };
  },

  async logSleep(bedTime: string, wakeTime: string, quality?: number, notes?: string) {
    const today = todayDateString();
    const bed = new Date(bedTime);
    const wake = new Date(wakeTime);
    if (wake <= bed) wake.setDate(wake.getDate() + 1);
    const durationMinutes = Math.round((wake.getTime() - bed.getTime()) / 60000);
    return SleepRepo.create({ bedTime, wakeTime: wake.toISOString(), durationMinutes, quality, notes, createdDate: today });
  },
};

export const CheckInService = {
  async getTodayCheckIns() {
    return CheckInRepo.getForDate(todayDateString());
  },

  async getMorningCheckIn() {
    return CheckInRepo.getByType(todayDateString(), "morning");
  },

  async getNightCheckIn() {
    return CheckInRepo.getByType(todayDateString(), "night");
  },

  async logMorningCheckIn(data: { mood: number; energy: number; stress: number; soreness: number; appetite: number; sleepQuality: number }) {
    return CheckInRepo.create({
      type: "morning", date: todayDateString(),
      mood: data.mood, energy: data.energy, stress: data.stress,
      soreness: data.soreness, appetite: data.appetite,
      restfulness: data.sleepQuality,
    });
  },

  async logNightCheckIn(data: {
    workoutDone: boolean; mealsDone: boolean; proteinGoal: boolean; waterGoal: boolean;
    creatineTaken: boolean; supplementsTaken: boolean; dayRating: number; journalText?: string;
  }) {
    return CheckInRepo.create({
      type: "night", date: todayDateString(),
      workoutDone: data.workoutDone, mealsDone: data.mealsDone,
      proteinConsumed: data.proteinGoal ? 100 : 0,
      creatineTaken: data.creatineTaken, supplementsTaken: data.supplementsTaken,
      dayRating: data.dayRating, journalText: data.journalText,
    });
  },

  async logPreWorkoutCheck(data: {
    mood: number; energy: number; soreness: number; motivation: number;
    sleptWell: boolean; ateWell: boolean; hydrated: boolean;
    masturbation: boolean; masturbationCount?: number; masturbationFeeling?: string;
  }) {
    return CheckInRepo.create({
      type: "pre_workout", date: todayDateString(),
      mood: data.mood, energy: data.energy, soreness: data.soreness,
      appetite: data.motivation,
      preWorkoutMasturbation: String(data.masturbation),
      preWorkoutMasturbationCount: String(data.masturbationCount ?? 0),
      preWorkoutMasturbationFeeling: data.masturbationFeeling ?? "no_effect",
    });
  },
};

export const MeasurementService = {
  async getLatest() {
    return MeasurementRepo.getLatest();
  },

  async getAll(limit = 90) {
    const all = await MeasurementRepo.getAll();
    return all.slice(0, limit);
  },

  async logMeasurement(data: {
    date: string; weightKg?: number; bodyFatPct?: number;
    chestCm?: number; waistCm?: number; armsCm?: number; thighsCm?: number;
    shouldersCm?: number; neckCm?: number; notes?: string;
  }) {
    return MeasurementRepo.create(data);
  },

  async getWeightTrend() {
    const measurements = await this.getAll(30);
    return measurements
      .filter(m => m.weightKg != null)
      .map((m) => ({ date: m.date, weightKg: m.weightKg as number }))
      .reverse();
  },
};
