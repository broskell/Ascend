import { db, schema } from "@/db";
import { uid, nowISO } from "@/shared/utils/ids";
const now = nowISO;

export async function seedData(): Promise<void> {
  const exerciseCount = await db.select().from(schema.exercises).all();
  if (exerciseCount.length > 0) return;

  const exercises = [
    { name: "Bench Press", muscleGroup: "chest", equipment: "barbell" },
    { name: "Incline Dumbbell Press", muscleGroup: "chest", equipment: "dumbbell" },
    { name: "Cable Flyes", muscleGroup: "chest", equipment: "cable" },
    { name: "Dips", muscleGroup: "chest", equipment: "bodyweight" },
    { name: "Overhead Press", muscleGroup: "shoulders", equipment: "barbell" },
    { name: "Lateral Raises", muscleGroup: "shoulders", equipment: "dumbbell" },
    { name: "Face Pulls", muscleGroup: "shoulders", equipment: "cable" },
    { name: "Tricep Pushdowns", muscleGroup: "triceps", equipment: "cable" },
    { name: "Overhead Tricep Extensions", muscleGroup: "triceps", equipment: "dumbbell" },
    { name: "Close Grip Bench", muscleGroup: "triceps", equipment: "barbell" },
    { name: "Pull Ups", muscleGroup: "back", equipment: "bodyweight" },
    { name: "Barbell Rows", muscleGroup: "back", equipment: "barbell" },
    { name: "Lat Pulldowns", muscleGroup: "back", equipment: "cable" },
    { name: "Deadlifts", muscleGroup: "back", equipment: "barbell" },
    { name: "Bicep Curls", muscleGroup: "biceps", equipment: "dumbbell" },
    { name: "Hammer Curls", muscleGroup: "biceps", equipment: "dumbbell" },
    { name: "Preacher Curls", muscleGroup: "biceps", equipment: "barbell" },
    { name: "Squats", muscleGroup: "legs", equipment: "barbell" },
    { name: "Leg Press", muscleGroup: "legs", equipment: "machine" },
    { name: "Romanian Deadlifts", muscleGroup: "legs", equipment: "barbell" },
    { name: "Leg Extensions", muscleGroup: "legs", equipment: "machine" },
    { name: "Leg Curls", muscleGroup: "legs", equipment: "machine" },
    { name: "Calf Raises", muscleGroup: "calves", equipment: "machine" },
    { name: "Planks", muscleGroup: "core", equipment: "bodyweight" },
    { name: "Hanging Leg Raises", muscleGroup: "core", equipment: "bodyweight" },
  ];

  for (const ex of exercises) {
    await db.insert(schema.exercises).values({
      id: `seed_ex_${ex.name.toLowerCase().replace(/ /g, "_")}`,
      name: ex.name,
      muscleGroup: ex.muscleGroup,
      equipment: ex.equipment,
      isCustom: false,
      createdAt: now(),
      updatedAt: now(),
    }).run();
  }

  const foods = [
    { name: "Chicken Breast", caloriesPerServing: 165, proteinG: 31, carbsG: 0, fatG: 3.6, fiberG: 0, isCommon: true },
    { name: "Eggs (2 large)", caloriesPerServing: 140, proteinG: 12, carbsG: 1, fatG: 10, fiberG: 0, isCommon: true },
    { name: "Paneer (100g)", caloriesPerServing: 265, proteinG: 18, carbsG: 1.2, fatG: 21, fiberG: 0, isCommon: true },
    { name: "Soy Chunks (50g)", caloriesPerServing: 172, proteinG: 26, carbsG: 16, fatG: 0.2, fiberG: 6, isCommon: true },
    { name: "Tofu (100g)", caloriesPerServing: 76, proteinG: 8, carbsG: 1.9, fatG: 4.8, fiberG: 0.3, isCommon: true },
    { name: "Whey Protein (1 scoop)", caloriesPerServing: 120, proteinG: 24, carbsG: 3, fatG: 1.5, fiberG: 0, isCommon: true },
    { name: "Rice (1 cup cooked)", caloriesPerServing: 206, proteinG: 4.3, carbsG: 45, fatG: 0.4, fiberG: 0.6, isCommon: true },
    { name: "Roti/Chapati", caloriesPerServing: 70, proteinG: 2.5, carbsG: 15, fatG: 0.5, fiberG: 1, isCommon: true },
    { name: "Oats (50g)", caloriesPerServing: 194, proteinG: 6.8, carbsG: 34, fatG: 3.5, fiberG: 5, isCommon: true },
    { name: "Banana", caloriesPerServing: 105, proteinG: 1.3, carbsG: 27, fatG: 0.4, fiberG: 3.1, isCommon: true },
    { name: "Milk (250ml)", caloriesPerServing: 150, proteinG: 8, carbsG: 12, fatG: 8, fiberG: 0, isCommon: true },
    { name: "Curd/Yogurt (100g)", caloriesPerServing: 61, proteinG: 3.5, carbsG: 4.7, fatG: 3.3, fiberG: 0, isCommon: true },
    { name: "Peanut Butter (2 tbsp)", caloriesPerServing: 188, proteinG: 8, carbsG: 6, fatG: 16, fiberG: 2, isCommon: true },
    { name: "Almonds (28g)", caloriesPerServing: 164, proteinG: 6, carbsG: 6, fatG: 14, fiberG: 3.5, isCommon: true },
    { name: "Dal (1 cup)", caloriesPerServing: 200, proteinG: 12, carbsG: 36, fatG: 2, fiberG: 15, isCommon: true },
    { name: "Potato (1 medium)", caloriesPerServing: 161, proteinG: 4.3, carbsG: 37, fatG: 0.2, fiberG: 3.8, isCommon: true },
    { name: "Apple", caloriesPerServing: 95, proteinG: 0.5, carbsG: 25, fatG: 0.3, fiberG: 4.4, isCommon: true },
    { name: "Fish (100g)", caloriesPerServing: 140, proteinG: 22, carbsG: 0, fatG: 5, fiberG: 0, isCommon: true },
    { name: "Sweet Potato (1 medium)", caloriesPerServing: 103, proteinG: 2.3, carbsG: 24, fatG: 0.2, fiberG: 3.8, isCommon: true },
    { name: "Ghee (1 tbsp)", caloriesPerServing: 120, proteinG: 0, carbsG: 0, fatG: 14, fiberG: 0, isCommon: true },
  ];

  for (const food of foods) {
    await db.insert(schema.foods).values({
      id: `seed_food_${food.name.toLowerCase().replace(/[^a-z0-9]/g, "_")}`,
      name: food.name,
      servingSizeG: 100,
      caloriesPerServing: food.caloriesPerServing,
      proteinG: food.proteinG,
      carbsG: food.carbsG,
      fatG: food.fatG,
      fiberG: food.fiberG,
      isCommon: food.isCommon,
      createdAt: now(),
      updatedAt: now(),
    }).run();
  }

  // Default habits
  const defaultHabits = [
    { name: "Gym", icon: "🏋️", category: "fitness" },
    { name: "Protein", icon: "🥩", category: "fitness" },
    { name: "Water 2.5L", icon: "💧", category: "fitness" },
    { name: "Creatine", icon: "💊", category: "fitness" },
    { name: "Reading", icon: "📚", category: "growth" },
    { name: "Coding", icon: "💻", category: "growth" },
    { name: "Meditation", icon: "🧘", category: "wellbeing" },
    { name: "Stretching", icon: "🤸", category: "fitness" },
    { name: "Morning Routine", icon: "🌅", category: "daily" },
    { name: "Night Routine", icon: "🌙", category: "daily" },
  ];

  for (const h of defaultHabits) {
    await db.insert(schema.habits).values({
      id: `seed_habit_${h.name.toLowerCase().replace(/ /g, "_")}`,
      name: h.name,
      frequencyType: "daily",
      icon: h.icon,
      color: "#3b82f6",
      category: h.category,
      createdAt: now(),
      updatedAt: now(),
    }).run();
  }

  // Seed default user profile
  const existingProfile = await db.select().from(schema.userProfile).get();
  if (!existingProfile) {
    await db.insert(schema.userProfile).values({
      id: uid(),
      displayName: "Athlete",
      goalWeight: 75,
      height: 175,
      preferences: JSON.stringify({ theme: "dark", waterTarget: 2500, proteinTarget: 100, calorieTarget: 2400 }),
      privacySettings: JSON.stringify({ autoLockTimeout: 120000, hideInSwitcher: true, hiddenSections: ["pre_workout_private"] }),
      createdAt: now(),
      updatedAt: now(),
    }).run();
  }

  // Seed achievements
  const achievementCount = await db.select().from(schema.achievements).all();
  if (achievementCount.length === 0) {
    const defaultAchievements = [
      { code: "gym_7day", name: "7 Day Gym Streak", description: "Complete 7 consecutive days in the gym", category: "fitness", icon: "🏋️", criteria: JSON.stringify({ type: "workout_streak", value: 7 }) },
      { code: "protein_30day", name: "30 Day Protein", description: "Hit protein target for 30 days", category: "nutrition", icon: "🥩", criteria: JSON.stringify({ type: "protein_compliance", value: 30 }) },
      { code: "water_goal", name: "Hydration Goal", description: "Hit water target 7 days in a row", category: "nutrition", icon: "💧", criteria: JSON.stringify({ type: "water_streak", value: 7 }) },
      { code: "habit_perfect", name: "Perfect Week", description: "Complete all habits for 7 days", category: "habits", icon: "🌟", criteria: JSON.stringify({ type: "perfect_week", value: 7 }) },
      { code: "weight_gain_5kg", name: "Weight Gain 5kg", description: "Gain 5kg towards goal", category: "progress", icon: "📈", criteria: JSON.stringify({ type: "weight_change", value: 5 }) },
      { code: "workout_50", name: "50 Workouts", description: "Complete 50 workouts", category: "fitness", icon: "💪", criteria: JSON.stringify({ type: "total_workouts", value: 50 }) },
    ];
    for (const a of defaultAchievements) {
      await db.insert(schema.achievements).values({
        id: `seed_ach_${a.code}`,
        code: a.code,
        name: a.name,
        description: a.description,
        category: a.category,
        icon: a.icon,
        criteria: a.criteria,
        createdAt: now(),
      }).run();
    }
  }
}
