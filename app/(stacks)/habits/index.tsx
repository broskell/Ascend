import React, { useState, useCallback, useEffect } from "react";
import { View, Text, ScrollView, TouchableOpacity, RefreshControl, TextInput, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { HabitRepo, HabitLogRepo } from "@/db/repositories/life-repo";
import { Card } from "@/shared/ui/Card";
import { Button } from "@/shared/ui/Button";
import { BottomSheet } from "@/shared/ui/BottomSheet";
import { Input } from "@/shared/ui/Input";
import { Chip } from "@/shared/ui/Chip";
import { todayDateString } from "@/shared/utils/dates";

export default function HabitsScreen() {
  const [habits, setHabits] = useState<{ id: string; name: string; icon: string | null; category: string | null; color: string | null }[]>([]);
  const [todayLogs, setTodayLogs] = useState<{ habitId: string; completed: boolean }[]>([]);
  const [showNew, setShowNew] = useState(false);
  const [newName, setNewName] = useState("");
  const [newIcon, setNewIcon] = useState("🔄");
  const [newCategory, setNewCategory] = useState("personal");
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    const h = await HabitRepo.getAll();
    setHabits(h);
    const logs = await HabitLogRepo.getForDate(todayDateString());
    setTodayLogs(logs.map(l => ({ habitId: l.habitId, completed: l.completed })));
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const onRefresh = async () => { setRefreshing(true); await loadData(); setRefreshing(false); };

  const toggleHabit = async (habitId: string) => {
    await HabitLogRepo.toggle(habitId, todayDateString());
    await loadData();
  };

  const createHabit = async () => {
    if (!newName.trim()) return;
    await HabitRepo.create({ name: newName, icon: newIcon, category: newCategory, frequencyType: "daily" });
    setNewName(""); setShowNew(false);
    await loadData();
  };

  const completedCount = todayLogs.filter(l => l.completed).length;
  const pct = habits.length > 0 ? Math.round((completedCount / habits.length) * 100) : 0;

  const icons = ["🔄", "🏋️", "🥩", "💧", "💊", "📚", "💻", "🧘", "🤸", "🌅", "🌙", "📝", "⚡", "🎯", "❤️", "🌟"];

  return (
    <SafeAreaView className="flex-1 bg-black" edges={["top"]}>
      <View className="flex-row items-center px-5 pt-2 pb-4">
        <TouchableOpacity onPress={() => router.back()} className="mr-4">
          <Text className="text-accent text-sm">← Back</Text>
        </TouchableOpacity>
        <Text className="text-white text-3xl font-bold tracking-tight flex-1">Habits</Text>
        <Button label="+ New" variant="ghost" size="sm" onPress={() => setShowNew(true)} />
      </View>

      <ScrollView className="flex-1 px-5" contentContainerStyle={{ paddingBottom: 32 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#fff" />}>

        <Card className="mb-6">
          <View className="flex-row justify-between items-center">
            <View>
              <Text className="text-white text-2xl font-bold">{pct}%</Text>
              <Text className="text-text-tertiary text-xs">{completedCount}/{habits.length} today</Text>
            </View>
            <View className="h-2 flex-1 mx-4 rounded-full bg-border overflow-hidden">
              <View className="h-full rounded-full bg-success" style={{ width: `${pct}%` }} />
            </View>
          </View>
        </Card>

        <View className="gap-3">
          {habits.map(h => {
            const isCompleted = todayLogs.find(l => l.habitId === h.id)?.completed ?? false;
            return (
              <TouchableOpacity key={h.id} onPress={() => toggleHabit(h.id)} activeOpacity={0.7}>
                <Card className={`${isCompleted ? "border-success/30" : ""}`}>
                  <View className="flex-row items-center gap-3">
                    <View className={`w-12 h-12 rounded-xl items-center justify-center ${isCompleted ? "bg-success-subtle" : "bg-surface-secondary"}`}>
                      <Text className="text-xl">{h.icon ?? "🔄"}</Text>
                    </View>
                    <View className="flex-1">
                      <Text className="text-white font-medium">{h.name}</Text>
                      <Text className="text-text-tertiary text-xs">{isCompleted ? "Completed ✓" : "Tap to complete"}</Text>
                    </View>
                    <View className={`w-6 h-6 rounded-full border-2 ${isCompleted ? "bg-success border-success" : "border-text-tertiary"}`}>
                      {isCompleted && <Text className="text-white text-xs text-center">✓</Text>}
                    </View>
                  </View>
                </Card>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>

      <BottomSheet visible={showNew} onClose={() => setShowNew(false)} title="New Habit" height={400}>
        <View className="gap-3 py-2">
          <Input label="Name" value={newName} onChangeText={setNewName} placeholder="e.g., Reading" />
          <View>
            <Text className="text-text-secondary text-sm mb-2">Icon</Text>
            <View className="flex-row flex-wrap gap-2">
              {icons.map(i => (
                <Chip key={i} label={i} selected={newIcon === i} onPress={() => setNewIcon(i)} />
              ))}
            </View>
          </View>
          <View>
            <Text className="text-text-secondary text-sm mb-2">Category</Text>
            <View className="flex-row flex-wrap gap-2">
              {["fitness", "growth", "wellbeing", "daily", "personal"].map(c => (
                <Chip key={c} label={c.charAt(0).toUpperCase() + c.slice(1)} selected={newCategory === c} onPress={() => setNewCategory(c)} />
              ))}
            </View>
          </View>
          <Button label="Create Habit" onPress={createHabit} />
        </View>
      </BottomSheet>
    </SafeAreaView>
  );
}
