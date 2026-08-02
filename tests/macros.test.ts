import { calculateBMR, calculateTDEE, calculateMacros, calculateMealMacros } from "@/shared/utils/macros";

describe("Macro Calculations", () => {
  const baseInput = {
    weightKg: 75,
    heightCm: 175,
    age: 22,
    gender: "male" as const,
    activityLevel: "moderate" as const,
  };

  test("BMR calculates correctly for male", () => {
    const bmr = calculateBMR(baseInput);
    expect(bmr).toBeGreaterThan(1500);
    expect(bmr).toBeLessThan(2000);
  });

  test("TDEE accounts for activity multiplier", () => {
    const tdee = calculateTDEE(baseInput);
    expect(tdee).toBeGreaterThan(2000);
  });

  test("bulk goal adds calories", () => {
    const tdee = calculateTDEE(baseInput);
    const bulk = calculateMacros(tdee, "bulk");
    expect(bulk.calories).toBeGreaterThan(tdee);
    expect(bulk.protein).toBeGreaterThan(100);
  });

  test("cut goal reduces calories", () => {
    const tdee = calculateTDEE(baseInput);
    const cut = calculateMacros(tdee, "cut");
    expect(cut.calories).toBeLessThan(tdee);
    expect(cut.protein).toBeGreaterThan(100); // protein stays high on cut
  });

  test("calculateMealMacros with multiple foods", () => {
    const result = calculateMealMacros([
      { proteinG: 30, carbsG: 0, fatG: 3, fiberG: 0, servings: 1 },
      { proteinG: 4, carbsG: 45, fatG: 0.4, fiberG: 0.6, servings: 2 },
    ]);
    expect(result.protein).toBeGreaterThan(35);
    expect(result.calories).toBeGreaterThan(400);
  });
});
