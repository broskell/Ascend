import React, { useState, useCallback, useEffect } from "react";
import { View, Text, ScrollView, TouchableOpacity, RefreshControl } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { GoalRepo, GoalProgressRepo } from "@/db/repositories/life-repo";
import { Card } from "@/shared/ui/Card";
import { Button } from "@/shared/ui/Button";
import { BottomSheet } from "@/shared/ui/BottomSheet";
import { Input } from "@/shared/ui/Input";
import { Chip } from "@/shared/ui/Chip";
import { todayDateString } from "@/shared/utils/dates";

const CATEGORIES = ["fitness", "weight", "strength", "college", "coding", "career", "financial", "life"] as const;

export default function GoalsScreen() {
  const [goals, setGoals] = useState<{ id: string; title: string; category: string; targetValue: number | null; currentValue: number | null; unit: string | null; status: string }[]>([]);
  const [showNew, setShowNew] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState<string>("fitness");
  const [newTarget, setNewTarget] = useState("");
  const [newUnit, setNewUnit] = useState("kg");
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    const g = await GoalRepo.getAll();
    setGoals(g.map(g => ({ id: g.id, title: g.title, category: g.category, targetValue: g.targetValue, currentValue: g.currentValue, unit: g.unit, status: g.status })));
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const onRefresh = async () => { setRefreshing(true); await loadData(); setRefreshing(false); };

  const createGoal = async () => {
    if (!newTitle.trim()) return;
    await GoalRepo.create({
      title: newTitle, category: newCategory,
      targetValue: newTarget ? parseFloat(newTarget) : undefined,
      unit: newUnit, startDate: todayDateString(),
      currentValue: 0,
    });
    setNewTitle(""); setShowNew(false);
    await loadData();
  };

  const addProgress = async (goalId: string, currentValue: number | null) => {
    if (currentValue == null) return;
    await GoalRepo.updateProgress(goalId, currentValue);
    await GoalProgressRepo.create({ goalId, date: todayDateString(), value: currentValue });
    await loadData();
  };

  const completeGoal = async (id: string) => {
    await GoalRepo.complete(id);
    await loadData();
  };

  return (
    <SafeAreaView className="flex-1 bg-black" edges={["top"]}>
      <View className="flex-row items-center px-5 pt-2 pb-4">
        <TouchableOpacity onPress={() => router.back()} className="mr-4">
          <Text className="text-accent text-sm">← Back</Text>
        </TouchableOpacity>
        <Text className="text-white text-3xl font-bold tracking-tight flex-1">Goals</Text>
        <Button label="+ New" variant="ghost" size="sm" onPress={() => setShowNew(true)} />
      </View>

      <ScrollView className="flex-1 px-5" contentContainerStyle={{ paddingBottom: 32 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#fff" />}>
        {goals.length === 0 ? (
          <Text className="text-text-tertiary text-sm text-center py-12">No goals yet. Set one to get started.</Text>
        ) : (
          <View className="gap-3">
            {goals.map(g => {
              const pct = g.targetValue && g.currentValue != null ? Math.min(100, Math.round((g.currentValue / g.targetValue) * 100)) : 0;
              return (
                <Card key={g.id}>
                  <View className="flex-row justify-between items-start mb-2">
                    <View className="flex-1">
                      <Text className="text-white font-semibold">{g.title}</Text>
                      <Text className="text-text-tertiary text-xs">{g.category}</Text>
                    </View>
                    <Text className={g.status === "completed" ? "text-success text-xs font-medium" : "text-accent text-xs font-medium"}>
                      {g.status === "completed" ? "Done" : `${pct}%`}
                    </Text>
                  </View>
                  {g.status !== "completed" && (
                    <View className="h-2 rounded-full bg-border overflow-hidden mb-3">
                      <View className="h-full rounded-full bg-accent" style={{ width: `${pct}%` }} />
                    </View>
                  )}
                  <View className="flex-row justify-between items-center">
                    <Text className="text-text-secondary text-sm">
                      {g.currentValue ?? 0}/{g.targetValue ?? "?"} {g.unit ?? ""}
                    </Text>
                    {g.status !== "completed" && (
                      <View className="flex-row gap-2">
                        <TouchableOpacity onPress={() => addProgress(g.id, (g.currentValue ?? 0) + 1)} className="px-2 py-1 bg-surface-secondary rounded">
                          <Text className="text-text-secondary text-xs">+1</Text>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => completeGoal(g.id)} className="px-2 py-1 bg-success-subtle rounded">
                          <Text className="text-success text-xs">Done</Text>
                        </TouchableOpacity>
                      </View>
                    )}
                  </View>
                </Card>
              );
            })}
          </View>
        )}
      </ScrollView>

      <BottomSheet visible={showNew} onClose={() => setShowNew(false)} title="New Goal" height={380}>
        <View className="gap-3 py-2">
          <Input label="Title" value={newTitle} onChangeText={setNewTitle} placeholder="e.g., Bench 80kg" />
          <Input label="Target Value" value={newTarget} onChangeText={setNewTarget} placeholder="80" keyboardType="numeric" />
          <Input label="Unit" value={newUnit} onChangeText={setNewUnit} placeholder="kg" />
          <View>
            <Text className="text-text-secondary text-sm mb-2">Category</Text>
            <View className="flex-row flex-wrap gap-2">
              {CATEGORIES.map(c => (
                <Chip key={c} label={c.charAt(0).toUpperCase() + c.slice(1)} selected={newCategory === c} onPress={() => setNewCategory(c)} />
              ))}
            </View>
          </View>
          <Button label="Create Goal" onPress={createGoal} />
        </View>
      </BottomSheet>
    </SafeAreaView>
  );
}
