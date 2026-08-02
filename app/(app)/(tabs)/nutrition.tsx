import React, { useState, useCallback, useEffect } from "react";
import { View, Text, ScrollView, TouchableOpacity, RefreshControl, TextInput } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { NutritionService } from "@/features/health/services/health-service";
import { MealRepo, MealFoodRepo, FoodRepo, CheckInRepo } from "@/db/repositories/health-repo";
import { Card } from "@/shared/ui/Card";
import { Button } from "@/shared/ui/Button";
import { ProgressRing } from "@/shared/ui/ProgressRing";
import { MealLogForm } from "@/features/nutrition/components/MealLogForm";
import { todayDateString, relativeDate } from "@/shared/utils/dates";
import { calculateMealMacros } from "@/shared/utils/macros";

const WATER_TARGET = 2500;
const PROTEIN_TARGET = 100;
const CALORIE_TARGET = 2400;

export default function NutritionScreen() {
  const [meals, setMeals] = useState<{ id: string; type: string; eatenAt: string; notes: string | null }[]>([]);
  const [macros, setMacros] = useState({ calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 });
  const [water, setWater] = useState(0);
  const [showMealLog, setShowMealLog] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<{ id: string; name: string; caloriesPerServing: number; proteinG: number }[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    const todayMeals = await MealRepo.getForDate(todayDateString());
    setMeals(todayMeals);
    const nut = await NutritionService.getTodayNutrition();
    setMacros(nut);
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  useEffect(() => {
    let cancelled = false;
    if (searchQuery.length > 1) {
      NutritionService.searchFoods(searchQuery).then(results => {
        if (!cancelled) setSearchResults(results);
      });
    } else {
      setSearchResults([]);
    }
    return () => { cancelled = true; };
  }, [searchQuery]);

  const onRefresh = async () => { setRefreshing(true); await loadData(); setRefreshing(false); };

  const handleMealSave = useCallback(async (_data: unknown) => {
    const d = _data as { type: string; foods: { name: string; calories: number; proteinG: number; carbsG: number; fatG: number; servings: number }[]; notes: string; eatenAt: string };
    const mealId = await MealRepo.create({ type: d.type, eatenAt: d.eatenAt, notes: d.notes });
    for (const food of d.foods) {
      const existing = await FoodRepo.search(food.name);
      let foodId = existing[0]?.id;
      if (!foodId) foodId = await FoodRepo.create({ name: food.name, caloriesPerServing: food.calories, proteinG: food.proteinG, carbsG: food.carbsG, fatG: food.fatG, servingSizeG: 100, isCommon: true });
      await MealFoodRepo.create({ mealId, foodId, servings: food.servings });
    }
    await loadData();
    setShowMealLog(false);
  }, [loadData]);

  const quickLogFood = useCallback(async (foodId: string, foodName: string) => {
    const mealId = await MealRepo.create({ type: "snack", eatenAt: new Date().toISOString(), notes: `Quick: ${foodName}` });
    await MealFoodRepo.create({ mealId, foodId, servings: 1 });
    await loadData();
  }, [loadData]);

  const addWater = useCallback(async (ml: number) => {
    const newTotal = water + ml;
    setWater(newTotal);
    // Persist to check_ins
    const today = todayDateString();
    const existing = await CheckInRepo.getByType(today, "morning");
    if (existing) {
      await CheckInRepo.update(existing.id, { waterConsumed: newTotal });
    } else {
      await CheckInRepo.create({ type: "morning", date: today, waterConsumed: newTotal, mood: 5, energy: 5, stress: 3, soreness: 3 });
    }
  }, [water]);

  const mealTypeLabel = (t: string) => t.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase());

  return (
    <SafeAreaView className="flex-1 bg-black" edges={["top"]}>
      <ScrollView className="flex-1" contentContainerStyle={{ paddingBottom: 32 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#fff" />}>
        <View className="px-5 pt-2 pb-4">
          <Text className="text-white text-3xl font-bold tracking-tight">Nutrition</Text>
        </View>

        {/* Macro rings */}
        <View className="flex-row justify-center gap-4 mb-6">
          <ProgressRing progress={Math.min(100, (macros.calories / CALORIE_TARGET) * 100)} value={`${macros.calories}`} unit={`/ ${CALORIE_TARGET}`} color="#ff9f0a" label="kcal" />
          <ProgressRing progress={Math.min(100, (macros.protein / PROTEIN_TARGET) * 100)} value={`${macros.protein}g`} unit={`/ ${PROTEIN_TARGET}g`} color="#3b82f6" label="protein" />
        </View>

        {/* Macro breakdown */}
        <View className="flex-row px-5 gap-2 mb-6">
          <Card variant="subtle" className="flex-1 items-center">
            <Text className="text-white font-bold">{macros.carbs}g</Text>
            <Text className="text-text-tertiary text-xs">Carbs</Text>
          </Card>
          <Card variant="subtle" className="flex-1 items-center">
            <Text className="text-white font-bold">{macros.fat}g</Text>
            <Text className="text-text-tertiary text-xs">Fat</Text>
          </Card>
          <Card variant="subtle" className="flex-1 items-center">
            <Text className="text-white font-bold">{macros.fiber}g</Text>
            <Text className="text-text-tertiary text-xs">Fiber</Text>
          </Card>
        </View>

        {/* Water */}
        <View className="px-5 mb-6">
          <Card>
            <Text className="text-white font-semibold mb-2">Water</Text>
            <View className="flex-row justify-between items-center mb-3">
              <Text className="text-text-secondary text-sm">{water}ml / {WATER_TARGET}ml</Text>
              <Text className="text-text-tertiary text-xs">{Math.round((water / WATER_TARGET) * 100)}%</Text>
            </View>
            <View className="h-2 rounded-full bg-border overflow-hidden mb-3">
              <View className="h-full rounded-full bg-accent" style={{ width: `${Math.min(100, (water / WATER_TARGET) * 100)}%` }} />
            </View>
            <View className="flex-row gap-2">
              <Button label="+250ml" variant="secondary" size="sm" onPress={() => addWater(250)} />
              <Button label="+500ml" variant="secondary" size="sm" onPress={() => addWater(500)} />
            </View>
          </Card>
        </View>

        {/* Quick food search */}
        <View className="px-5 mb-4">
          <TextInput
            className="bg-surface rounded-lg px-4 py-2 text-white text-sm"
            placeholder="Search foods..." placeholderTextColor="#636366"
            value={searchQuery} onChangeText={setSearchQuery}
          />
        </View>
        {searchResults.length > 0 && (
          <View className="px-5 mb-4">
            {searchResults.slice(0, 5).map(f => (
              <TouchableOpacity key={f.id} onPress={() => { quickLogFood(f.id, f.name); setSearchQuery(""); }} className="py-2 border-b border-border">
                <View className="flex-row justify-between">
                  <Text className="text-white text-sm">{f.name}</Text>
                  <Text className="text-text-secondary text-xs">{f.caloriesPerServing}kcal • {f.proteinG}g P</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Today's meals */}
        <View className="px-5 mb-4">
          <View className="flex-row justify-between items-center mb-3">
            <Text className="text-text-secondary text-xs font-medium uppercase tracking-wide">Today's Meals</Text>
            <Button label="+ Log Meal" variant="ghost" size="sm" onPress={() => setShowMealLog(true)} />
          </View>
          {meals.length === 0 ? (
            <Text className="text-text-tertiary text-sm py-4 text-center">No meals logged today.</Text>
          ) : (
            <View className="gap-2">
              {meals.map(m => (
                <Card key={m.id}>
                  <View className="flex-row justify-between">
                    <Text className="text-white font-medium">{mealTypeLabel(m.type)}</Text>
                    <Text className="text-text-tertiary text-xs">{new Date(m.eatenAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</Text>
                  </View>
                  {m.notes && <Text className="text-text-secondary text-xs mt-1">{m.notes}</Text>}
                </Card>
              ))}
            </View>
          )}
        </View>

        {/* Protein alternatives */}
        <View className="px-5">
          <Text className="text-text-secondary text-xs font-medium mb-3 uppercase tracking-wide">Protein Sources</Text>
          <View className="flex-row flex-wrap gap-2">
            {["chicken_breast", "eggs_2_large", "paneer_100g", "soy_chunks_50g", "tofu_100g", "whey_protein_1_scoop"].map(fid => (
              <TouchableOpacity key={fid} onPress={() => quickLogFood(`seed_food_${fid}`, fid.replace(/_/g, " "))}>
                <View className="bg-surface-secondary rounded-full px-3 py-1.5">
                  <Text className="text-text-secondary text-xs">{fid.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase())}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </ScrollView>

      <MealLogForm visible={showMealLog} onClose={() => setShowMealLog(false)} onSave={handleMealSave} />
    </SafeAreaView>
  );
}
