export interface TDEEInput {
  weightKg: number;
  heightCm: number;
  age: number;
  gender: "male" | "female";
  activityLevel: "sedentary" | "light" | "moderate" | "active" | "very_active";
}

const ACTIVITY_MULTIPLIERS = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
};

export function calculateBMR(input: TDEEInput): number {
  if (input.gender === "male") {
    return 10 * input.weightKg + 6.25 * input.heightCm - 5 * input.age + 5;
  }
  return 10 * input.weightKg + 6.25 * input.heightCm - 5 * input.age - 161;
}

export function calculateTDEE(input: TDEEInput): number {
  const bmr = calculateBMR(input);
  return Math.round(bmr * ACTIVITY_MULTIPLIERS[input.activityLevel]);
}

export function calculateMacros(tdee: number, goal: "bulk" | "cut" | "maintain"): {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
} {
  const adjustments = { bulk: 300, cut: -400, maintain: 0 };
  const calories = tdee + adjustments[goal];

  let proteinPct: number;
  let carbPct: number;
  let fatPct: number;

  switch (goal) {
    case "bulk":
      proteinPct = 0.3;
      carbPct = 0.45;
      fatPct = 0.25;
      break;
    case "cut":
      proteinPct = 0.4;
      carbPct = 0.3;
      fatPct = 0.3;
      break;
    default:
      proteinPct = 0.3;
      carbPct = 0.4;
      fatPct = 0.3;
  }

  return {
    calories: Math.round(calories),
    protein: Math.round((calories * proteinPct) / 4),
    carbs: Math.round((calories * carbPct) / 4),
    fat: Math.round((calories * fatPct) / 9),
  };
}

export function calculateMealMacros(foods: { proteinG: number; carbsG: number; fatG: number; fiberG: number; servings: number }[]): {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
} {
  return foods.reduce(
    (acc, food) => ({
      calories: acc.calories + (food.proteinG * 4 + food.carbsG * 4 + food.fatG * 9) * food.servings,
      protein: acc.protein + food.proteinG * food.servings,
      carbs: acc.carbs + food.carbsG * food.servings,
      fat: acc.fat + food.fatG * food.servings,
      fiber: acc.fiber + food.fiberG * food.servings,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 }
  );
}
