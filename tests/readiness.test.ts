import { calculateReadiness } from "@/shared/utils/readiness";

describe("Readiness Score", () => {
  const baseInput = {
    sleepDurationMinutes: 480,
    sleepQuality: 4,
    hydrationMl: 2500,
    hydrationTargetMl: 2500,
    proteinG: 100,
    proteinTargetG: 100,
    mood: 8,
    energy: 8,
    stress: 2,
    soreness: 2,
  };

  test("perfect conditions give high score", () => {
    const result = calculateReadiness(baseInput);
    expect(result.score).toBeGreaterThanOrEqual(85);
    expect(result.color).toBe("green");
  });

  test("poor sleep lowers score", () => {
    const result = calculateReadiness({ ...baseInput, sleepDurationMinutes: 240, sleepQuality: 2 });
    expect(result.score).toBeLessThan(70);
  });

  test("dehydration and protein gap drops score", () => {
    const result = calculateReadiness({
      ...baseInput,
      hydrationMl: 500,
      proteinG: 30,
    });
    expect(result.score).toBeLessThan(75);
  });

  test("high stress drops score significantly", () => {
    const result = calculateReadiness({ ...baseInput, stress: 9, mood: 2, energy: 3 });
    expect(result.score).toBeLessThan(50);
  });

  test("breakdown has all 8 factors", () => {
    const result = calculateReadiness(baseInput);
    expect(result.breakdown.length).toBe(8);
  });
});
