import React, { useState, useCallback, useEffect } from "react";
import { View, Text, ScrollView, TouchableOpacity, RefreshControl } from "react-native";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { ReadinessRing } from "@/features/dashboard/components/ReadinessRing";
import { TodaySummary } from "@/features/dashboard/components/TodaySummary";
import { getDashboardData, type DashboardData } from "@/features/dashboard/services/dashboard-service";
import { MorningCheckIn } from "@/features/checkin/components/MorningCheckIn";
import { NightCheckIn } from "@/features/checkin/components/NightCheckIn";
import { SleepLogForm } from "@/features/sleep/components/SleepLogForm";
import { MealLogForm } from "@/features/nutrition/components/MealLogForm";
import { CheckInService } from "@/features/health/services/health-service";
import { SleepRepo } from "@/db/repositories/health-repo";
import { MealRepo, MealFoodRepo, FoodRepo } from "@/db/repositories/health-repo";
import { Card } from "@/shared/ui/Card";
import { Button } from "@/shared/ui/Button";
import { todayDateString } from "@/shared/utils/dates";
import { seedData } from "@/db/seed";

export default function HomeScreen() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [showMorningCheckIn, setShowMorningCheckIn] = useState(false);
  const [showNightCheckIn, setShowNightCheckIn] = useState(false);
  const [showSleepLog, setShowSleepLog] = useState(false);
  const [showMealLog, setShowMealLog] = useState(false);
  const [seeded, setSeeded] = useState(false);

  const loadData = useCallback(async () => {
    try {
      if (!seeded) {
        await seedData();
        setSeeded(true);
      }
      const d = await getDashboardData();
      setData(d);
    } catch (e) {
      console.error("Dashboard load error:", e);
    }
  }, [seeded]);

  useEffect(() => { loadData(); }, [loadData]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }, [loadData]);

  const handleMorningSave = useCallback(async (_data: unknown) => {
    const d = _data as { mood: number; energy: number; stress: number; soreness: number; appetite: number; sleepQuality: number };
    await CheckInService.logMorningCheckIn(d);
    await loadData();
  }, [loadData]);

  const handleNightSave = useCallback(async (_data: unknown) => {
    const d = _data as { workoutDone: boolean; mealsDone: boolean; proteinGoal: boolean; waterGoal: boolean; creatineTaken: boolean; supplementsTaken: boolean; dayRating: number; journalText?: string };
    await CheckInService.logNightCheckIn(d);
    await loadData();
  }, [loadData]);

  const handleSleepSave = useCallback(async (_data: unknown) => {
    const d = _data as { bedTime: string; wakeTime: string; durationMinutes: number; quality: number; notes: string; createdDate: string };
    await SleepRepo.create(d);
    await loadData();
  }, [loadData]);

  const handleMealSave = useCallback(async (_data: unknown) => {
    const d = _data as { type: string; foods: { name: string; calories: number; proteinG: number; carbsG: number; fatG: number; servings: number }[]; notes: string; eatenAt: string };
    const mealId = await MealRepo.create({ type: d.type, eatenAt: d.eatenAt, notes: d.notes });
    for (const food of d.foods) {
      if (!food.name) continue;
      const existingFoods = await FoodRepo.search(food.name);
      let foodId = existingFoods[0]?.id;
      if (!foodId) {
        foodId = await FoodRepo.create({
          name: food.name,
          caloriesPerServing: food.calories,
          proteinG: food.proteinG,
          carbsG: food.carbsG,
          fatG: food.fatG,
          servingSizeG: 100,
          isCommon: true,
        });
      }
      await MealFoodRepo.create({ mealId, foodId, servings: food.servings });
    }
    await loadData();
  }, [loadData]);

  if (!data) {
    return (
      <SafeAreaView className="flex-1 bg-black items-center justify-center">
        <Text className="text-text-secondary">Loading dashboard...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-black" edges={["top"]}>
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 32 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#fff" />}
      >
        <View className="flex-row items-center justify-between px-5 pt-2 pb-4">
          <View>
            <Text className="text-text-secondary text-sm">{data.date}</Text>
            <Text className="text-white text-3xl font-bold tracking-tight">Ascend</Text>
          </View>
          <TouchableOpacity
            onPress={() => router.push("/(stacks)/more")}
            className="w-10 h-10 rounded-full bg-surface items-center justify-center"
          >
            <Text className="text-white text-lg">☰</Text>
          </TouchableOpacity>
        </View>

        {/* Readiness */}
        <View className="items-center py-4">
          <ReadinessRing score={data.readiness.score} color={data.readiness.color} />
          {data.weight.current && (
            <Text className="text-text-secondary text-sm mt-2">
              {data.weight.current}kg • Goal: {data.weight.goal}kg
            </Text>
          )}
        </View>

        {/* Coach message */}
        <View className="px-5 mb-6">
          <Card variant="subtle">
            <Text className="text-text-secondary text-xs font-medium mb-1 uppercase tracking-wide">Coach</Text>
            <Text className="text-white text-sm">{data.coachMessage}</Text>
          </Card>
        </View>

        {/* Today's Stats */}
        <View className="px-5 mb-6">
          <Text className="text-text-secondary text-xs font-medium mb-3 uppercase tracking-wide">Today</Text>
          <TodaySummary stats={data.stats} />
        </View>

        {/* Quick Actions */}
        <View className="px-5 mb-6">
          <Text className="text-text-secondary text-xs font-medium mb-3 uppercase tracking-wide">Quick Actions</Text>
          <View className="flex-row flex-wrap gap-2">
            <Button label="Morning Check-in" variant="secondary" size="sm" onPress={() => setShowMorningCheckIn(true)} />
            <Button label="Log Sleep" variant="secondary" size="sm" onPress={() => setShowSleepLog(true)} />
            <Button label="Log Meal" variant="secondary" size="sm" onPress={() => setShowMealLog(true)} />
            <Button label="Night Check-in" variant="secondary" size="sm" onPress={() => setShowNightCheckIn(true)} />
            <Button label="Start Workout" variant="secondary" size="sm" onPress={() => {
              const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
              const todayDay = days[new Date().getDay()];
              const splitMap: Record<string, string> = { Thursday: "push", Friday: "pull", Saturday: "legs", Sunday: "upper", Monday: "arms" };
              const type = splitMap[todayDay] ?? "push";
              router.push(`/(stacks)/workout/active?type=${type}`);
            }} />
          </View>
        </View>

        {/* Streaks */}
        <View className="px-5">
          <Text className="text-text-secondary text-xs font-medium mb-3 uppercase tracking-wide">Streaks</Text>
          <View className="flex-row gap-3">
            {data.streaks.map((s) => (
              <Card key={s.label} variant="subtle" className="flex-1">
                <Text className="text-text-tertiary text-xs">{s.label}</Text>
                <Text className="text-white text-2xl font-bold">{s.value}</Text>
                <Text className="text-text-tertiary text-xs mt-1">days</Text>
              </Card>
            ))}
          </View>
        </View>
      </ScrollView>

      <MorningCheckIn visible={showMorningCheckIn} onClose={() => setShowMorningCheckIn(false)} onSave={handleMorningSave} />
      <NightCheckIn visible={showNightCheckIn} onClose={() => setShowNightCheckIn(false)} onSave={handleNightSave} />
      <SleepLogForm visible={showSleepLog} onClose={() => setShowSleepLog(false)} onSave={handleSleepSave} />
      <MealLogForm visible={showMealLog} onClose={() => setShowMealLog(false)} onSave={handleMealSave} />
    </SafeAreaView>
  );
}
