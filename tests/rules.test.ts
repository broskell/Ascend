import { evaluateSleepWarning } from "@/engine/rules/rules/sleep-warning";
import { evaluateProteinGap } from "@/engine/rules/rules/protein-gap";
import { evaluateWeightPlateau } from "@/engine/rules/rules/weight-plateau";
import { evaluateWorkoutSkip } from "@/engine/rules/rules/workout-skip";
import { evaluateRules } from "@/engine/rules/rule-engine";

describe("Rule Engine", () => {
  describe("Sleep Warning", () => {
    test("triggers critical for <5h", () => {
      const r = evaluateSleepWarning({ sleepDurationMinutes: 240 });
      expect(r).not.toBeNull();
      expect(r!.priority).toBe("critical");
    });

    test("triggers warning for <6h", () => {
      const r = evaluateSleepWarning({ sleepDurationMinutes: 330 });
      expect(r).not.toBeNull();
      expect(r!.priority).toBe("warning");
    });

    test("no trigger for 8h sleep", () => {
      const r = evaluateSleepWarning({ sleepDurationMinutes: 480, sleepQuality: 4 });
      expect(r).toBeNull();
    });
  });

  describe("Protein Gap", () => {
    test("triggers warning when behind at 8pm", () => {
      const r = evaluateProteinGap({ currentProteinG: 60, targetProteinG: 100, timeOfDay: "20:00" });
      expect(r).not.toBeNull();
      expect(r!.shouldNotify).toBe(true);
    });

    test("no trigger in morning", () => {
      const r = evaluateProteinGap({ currentProteinG: 20, targetProteinG: 100, timeOfDay: "10:00" });
      expect(r).toBeNull();
    });
  });

  describe("Weight Plateau", () => {
    test("triggers for stable weight on bulk", () => {
      const r = evaluateWeightPlateau({
        currentWeightKg: 72,
        weightsLast14Days: [72.1, 72.0, 71.9, 72.2, 72.0, 71.8, 72.1, 72.0],
        goal: "bulk",
      });
      expect(r).not.toBeNull();
    });
  });

  describe("Workout Skip", () => {
    test("triggers for 3 missed workouts", () => {
      const r = evaluateWorkoutSkip({ missedConsecutiveWorkouts: 3, totalScheduledThisWeek: 5 });
      expect(r).not.toBeNull();
      expect(r!.priority).toBe("warning");
    });

    test("no trigger for 1 miss", () => {
      const r = evaluateWorkoutSkip({ missedConsecutiveWorkouts: 1, totalScheduledThisWeek: 5 });
      expect(r).toBeNull();
    });
  });

  describe("Composite Rules", () => {
    test("returns sorted results", async () => {
      const results = await evaluateRules({
        sleepWarning: { sleepDurationMinutes: 240 },
        proteinGap: { currentProteinG: 50, targetProteinG: 100, timeOfDay: "21:00" },
      });
      expect(results.length).toBe(2);
      expect(results[0].priority).toBe("critical");
    });
  });
});
