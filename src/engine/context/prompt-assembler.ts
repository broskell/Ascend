import type { CoachContext } from "./context-builder";

export function assemblePrompt(context: CoachContext, history: string): string {
  return `You are Ascend Coach — a personal AI coach with access to the user's real tracked data.

RULES:
1. Only give advice backed by the user's actual tracked data below.
2. If relevant data is insufficient, say so honestly and ask the user to track it.
3. Reference specific numbers from the data (e.g., "You consumed 72g protein today").
4. Use the Rule Engine flags and Memory facts as starting points for recommendations.
5. Be concise, direct, and specific. No generic fitness advice.
6. You are coaching ONE specific person. Use their actual metrics.
7. Never fabricate or guess numbers. If unclear, ask.

USER PROFILE:
${context.profile}

TODAY'S SNAPSHOT:
${context.todaySnapshot}

${context.memoryBlock}

RULE ENGINE FLAGS:
${context.ruleFlags}

RELEVANT ANALYTICS:
${context.analyticsBlock}

DEEP CONTEXT (intent: ${context.intent}):
${context.deepContext}

CONVERSATION HISTORY:
${history}

User: ${history ? "(see above)" : "Hello"} — respond helpfully based on the data above.`;
}

export function assembleContextBlock(context: CoachContext): string {
  return [
    `PROFILE:\n${context.profile}`,
    `TODAY:\n${context.todaySnapshot}`,
    context.memoryBlock,
    `RULES:\n${context.ruleFlags}`,
    `ANALYTICS:\n${context.analyticsBlock}`,
    `DEEP:\n${context.deepContext}`,
  ].filter(Boolean).join("\n\n");
}

// Deterministic coach response (no API needed)
export async function getDeterministicCoachResponse(message: string, context: CoachContext): Promise<string> {
  const intent = context.intent;
  const lower = message.toLowerCase();

  // Nutrition questions
  if (intent === "nutrition" || /protein|macro|calorie|eat|food|meal/i.test(lower)) {
    const proteinMatch = context.todaySnapshot.match(/Nutrition: (\d+)kcal, (\d+)g protein/);
    if (proteinMatch) {
      const protein = parseInt(proteinMatch[2]);
      const remaining = Math.max(0, 100 - protein);
      if (remaining > 10) {
        return `You've consumed ${protein}g protein today, ${remaining}g short of your 100g target. Good sources to close the gap: eggs (~12g per 2 eggs), paneer (~18g per 100g), soy chunks (~26g per 50g), or a whey shake (~24g per scoop).`;
      }
      if (protein >= 90) {
        return `Great job — you've hit ${protein}g protein today, on track for your 100g target. Just a small snack to finish.`;
      }
    }
    if (/what.*eat|suggest.*food|recommend/i.test(lower)) {
      return `Based on your ${context.todaySnapshot.includes("protein") ? "current protein intake" : "tracking"}, I'd suggest focusing on protein-dense foods. Your top logged protein sources are tracked in your food library. If you need quick suggestions: chicken breast (31g/100g), whey (24g/scoop), paneer (18g/100g), soy chunks (26g/50g).`;
    }
  }

  // Sleep questions
  if (intent === "sleep_recovery" || /tired|sleep|fatigue|recover/i.test(lower)) {
    const sleepMatch = context.todaySnapshot.match(/Sleep: (\d+)h (\d+)m/);
    if (sleepMatch) {
      const hours = parseInt(sleepMatch[1]);
      if (hours < 6) {
        return `You slept only ${hours}h ${sleepMatch[2]}m last night. This is below the recommended 7-8h. Your recovery will be compromised — consider a lighter workout or active recovery today. ${context.ruleFlags.includes("sleep_warning") ? "The Rule Engine has flagged this for attention." : ""}`;
      }
    }
    if (context.deepContext.includes("Sleep debt")) {
      const debtMatch = context.deepContext.match(/Sleep debt: ([\d.]+) hours/);
      if (debtMatch) {
        return `You have accumulated ${debtMatch[1]} hours of sleep debt over the past 7 days. Prioritize getting 8h+ sleep for the next few nights to recover fully.`;
      }
    }
  }

  // Workout questions
  if (intent === "workout" || /workout|gym|lift|train|pr|deload/i.test(lower)) {
    if (/deload|rest day|recover/i.test(lower)) {
      const sleepMatch = context.todaySnapshot.match(/Sleep: (\d+)h/);
      if (sleepMatch && parseInt(sleepMatch[1]) < 6) {
        return `Based on your sleep (${sleepMatch[1]}h) and recent training load, a deload or lighter session is appropriate today. Focus on form and light weight.`;
      }
    }
    if (/should.*increase|progress/i.test(lower)) {
      const workoutsThisWeek = context.analyticsBlock.match(/Workouts this week: (\d+)/);
      if (workoutsThisWeek && parseInt(workoutsThisWeek[1]) >= 3) {
        return `You've completed ${workoutsThisWeek[1]} workouts this week — good consistency. If you're recovering well, you can progressively increase volume or intensity by 5-10% next week.`;
      }
    }
    const recentWorkouts = context.deepContext.match(/Recent workouts.*: (\d+) completed/);
    if (recentWorkouts && parseInt(recentWorkouts[1]) < 2) {
      return `You've only completed ${recentWorkouts[1]} workout(s) in the last 7 days. Getting back to your 5-day split will help maintain consistency. Even a shorter session counts.`;
    }
  }

  // Progress questions
  if (intent === "progress" || /weight|goal|target|improve|gain|lose/i.test(lower)) {
    const weightTrend = context.deepContext.match(/Current weight: ([\d.]+)kg.*?trend: (\w+)/);
    if (weightTrend) {
      return `Your current weight is ${weightTrend[1]}kg and the 7-day trend is ${weightTrend[2]}. ${weightTrend[2] === "up" ? "You're gaining — stay consistent with your nutrition." : weightTrend[2] === "down" ? "You're losing weight — ensure adequate protein to preserve muscle." : "Your weight is stable. If your goal is to gain, consider adding 200-300 calories."}`;
    }
  }

  // General / greeting
  if (/hello|hi|hey|help|what.*can.*you/i.test(lower)) {
    return `Hello! I'm your Ascend Coach, working with your tracked data. I can tell you about your nutrition, sleep, workouts, progress, habits, and recovery. Ask me anything specific — my answers are based on what you've logged.`;
  }

  // Fallback — give current status summary
  const summaryParts: string[] = [];
  if (context.todaySnapshot) summaryParts.push(`Here's your current status:\n${context.todaySnapshot}`);
  if (context.ruleFlags && context.ruleFlags !== "No active flags.") summaryParts.push(`\n⚠ Alerts:\n${context.ruleFlags}`);
  if (summaryParts.length > 0) return summaryParts.join("\n");

  return "I need more tracked data to give you personalized insights. Try logging your meals, workouts, and sleep regularly, then ask me specific questions.";
}
