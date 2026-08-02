import React, { useState, useCallback, useEffect } from "react";
import { View, Text, ScrollView, TouchableOpacity, RefreshControl, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { FitnessService } from "@/features/fitness/services/fitness-service";
import { Card } from "@/shared/ui/Card";
import { Button } from "@/shared/ui/Button";
import { todayDateString, relativeDate } from "@/shared/utils/dates";

export default function FitnessScreen() {
  const [split, setSplit] = useState<{ day: string; type: string; index: number }[]>([]);
  const [todayWorkout, setTodayWorkout] = useState<{ name: string; type: string; completedAt: string | null; id: string } | null>(null);
  const [history, setHistory] = useState<{ id: string; name: string; type: string; completedAt: string | null; durationSeconds: number | null }[]>([]);
  const [prs, setPRs] = useState<{ exerciseName: string; pr: { weightKg: number; reps: number; estimatedOneRM: number } }[]>([]);
  const [stats, setStats] = useState<{ totalWorkouts: number; thisWeek: number; streak: number; avgDuration: number } | null>(null);
  const [selectedTab, setSelectedTab] = useState<"split" | "history" | "prs">("split");
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    try {
      setError(null);
      const s = await FitnessService.getDefaultSplit();
      setSplit(s);

      const tw = await FitnessService.getTodayWorkout(todayDateString());
      setTodayWorkout(tw ? { name: tw.name, type: tw.type, completedAt: tw.completedAt, id: tw.id } : null);

      const hist = await FitnessService.getWorkoutHistory(20);
      setHistory(hist.map(w => ({ id: w.id, name: w.name, type: w.type, completedAt: w.completedAt, durationSeconds: w.durationSeconds })));

      const allPRs = await FitnessService.getAllPRs();
      setPRs(allPRs.slice(0, 15));

      const st = await FitnessService.getWorkoutStats();
      setStats(st);
    } catch (e) { setError(e instanceof Error ? e.message : "Failed to load fitness data"); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const onRefresh = async () => { setRefreshing(true); await loadData(); setRefreshing(false); };

  const startWorkout = async () => {
    if (!todayWorkout) {
      const splitEntry = split.find(s => {
        const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
        return s.day === days[new Date().getDay()];
      });
      if (splitEntry && splitEntry.type !== "rest") {
        const id = await FitnessService.createWorkout(splitEntry.type.charAt(0).toUpperCase() + splitEntry.type.slice(1), splitEntry.type, todayDateString());
        router.push(`/(stacks)/workout/active?id=${id}&type=${splitEntry.type}`);
      }
    } else if (!todayWorkout.completedAt) {
      router.push(`/(stacks)/workout/active?id=${todayWorkout.id}&type=${todayWorkout.type}`);
    }
  };

  const todayDay = new Date().toLocaleDateString("en-US", { weekday: "long" });
  const todaySplit = split.find(s => s.day === todayDay);

  return (
    <SafeAreaView className="flex-1 bg-black" edges={["top"]}>
      <ScrollView className="flex-1" contentContainerStyle={{ paddingBottom: 32 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#fff" />}>
        <View className="px-5 pt-2 pb-4">
          <Text className="text-white text-3xl font-bold tracking-tight">Fitness</Text>
        </View>

        {stats && (
          <View className="flex-row px-5 gap-2 mb-4">
            <Card variant="subtle" className="flex-1 items-center">
              <Text className="text-white text-xl font-bold">{stats.thisWeek}</Text>
              <Text className="text-text-tertiary text-xs">This Week</Text>
            </Card>
            <Card variant="subtle" className="flex-1 items-center">
              <Text className="text-white text-xl font-bold">{stats.streak}</Text>
              <Text className="text-text-tertiary text-xs">Day Streak</Text>
            </Card>
            <Card variant="subtle" className="flex-1 items-center">
              <Text className="text-white text-xl font-bold">{stats.totalWorkouts}</Text>
              <Text className="text-text-tertiary text-xs">Total</Text>
            </Card>
          </View>
        )}

        {todaySplit && todaySplit.type !== "rest" && (
          <View className="px-5 mb-4">
            <Button
              label={todayWorkout?.completedAt ? "Workout Complete ✓" : (todayWorkout && !todayWorkout.completedAt ? "Continue Workout" : "Start Today's Workout")}
              onPress={startWorkout}
              variant={todayWorkout?.completedAt ? "ghost" : "primary"}
              disabled={!!todayWorkout?.completedAt}
            />
          </View>
        )}

        <View className="flex-row px-5 mb-4 gap-2">
          {(["split", "history", "prs"] as const).map(tab => (
            <TouchableOpacity
              key={tab}
              onPress={() => setSelectedTab(tab)}
              className={`px-4 py-2 rounded-full ${selectedTab === tab ? "bg-white" : "bg-surface-secondary"}`}
            >
              <Text className={`text-sm font-medium ${selectedTab === tab ? "text-black" : "text-text-secondary"}`}>
                {tab === "split" ? "Split" : tab === "history" ? "History" : "PRs"}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {selectedTab === "split" && (
          <View className="px-5">
            <Card>
              <View className="gap-1">
                {split.map((item) => (
                  <View key={item.day} className={`flex-row justify-between py-2.5 px-2 rounded-lg border-b border-border last:border-b-0 ${item.day === todayDay ? "bg-white/5" : ""}`}>
                    <View className="flex-row items-center gap-3">
                      <Text className={`text-xs font-bold w-10 ${item.day === todayDay ? "text-accent" : "text-text-secondary"}`}>{item.day.slice(0, 3).toUpperCase()}</Text>
                      <Text className={`${item.type === "rest" ? "text-text-tertiary" : "text-white"} font-medium`}>{item.type === "rest" ? "Rest" : item.type.charAt(0).toUpperCase() + item.type.slice(1)}</Text>
                    </View>
                    {item.type !== "rest" && (
                      <Text className="text-text-tertiary text-sm">{item.index + 1}h</Text>
                    )}
                  </View>
                ))}
              </View>
            </Card>
          </View>
        )}

        {selectedTab === "history" && (
          <View className="px-5">
            {history.length === 0 ? (
              <Text className="text-text-tertiary text-sm text-center py-8">No workout history yet.</Text>
            ) : (
              <View className="gap-2">
                {history.map((w) => (
                  <Card key={w.id}>
                    <View className="flex-row justify-between items-center">
                      <View>
                        <Text className="text-white font-semibold">{w.name}</Text>
                        <Text className="text-text-tertiary text-xs">{w.completedAt ? relativeDate(w.completedAt) : "Incomplete"}</Text>
                      </View>
                      <Text className="text-text-secondary text-sm">{w.durationSeconds ? `${Math.floor(w.durationSeconds / 60)}m` : "-"}</Text>
                    </View>
                  </Card>
                ))}
              </View>
            )}
          </View>
        )}

        {selectedTab === "prs" && (
          <View className="px-5">
            {prs.length === 0 ? (
              <Text className="text-text-tertiary text-sm text-center py-8">Track workouts to see personal records.</Text>
            ) : (
              <View className="gap-2">
                {prs.map((p) => (
                  <Card key={p.exerciseName}>
                    <View className="flex-row justify-between items-center">
                      <View>
                        <Text className="text-white font-semibold">{p.exerciseName}</Text>
                        <Text className="text-text-tertiary text-xs">PR: {p.pr.weightKg}kg × {p.pr.reps}</Text>
                      </View>
                      <View className="items-end">
                        <Text className="text-accent font-bold">{p.pr.weightKg}kg × {p.pr.reps}</Text>
                        <Text className="text-text-tertiary text-xs">1RM: ~{p.pr.estimatedOneRM}kg</Text>
                      </View>
                    </View>
                  </Card>
                ))}
              </View>
            )}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
