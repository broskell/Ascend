import React, { useState, useCallback, useEffect } from "react";
import { View, Text, ScrollView, TouchableOpacity, RefreshControl } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { MeasurementService } from "@/features/health/services/health-service";
import { MeasurementRepo } from "@/db/repositories/health-repo";
import { FitnessService } from "@/features/fitness/services/fitness-service";
import { Card } from "@/shared/ui/Card";
import { Button } from "@/shared/ui/Button";
import { BottomSheet } from "@/shared/ui/BottomSheet";
import { Input } from "@/shared/ui/Input";
import { todayDateString } from "@/shared/utils/dates";

export default function ProgressScreen() {
  const [weightData, setWeightData] = useState<{ date: string; weightKg: number | null }[]>([]);
  const [latestWeight, setLatestWeight] = useState<number | null>(null);
  const [workoutStats, setWorkoutStats] = useState<{ totalWorkouts: number; thisWeek: number; streak: number } | null>(null);
  const [selectedTab, setSelectedTab] = useState<"weight" | "measurements" | "summary">("summary");
  const [showLog, setShowLog] = useState(false);
  const [logWeight, setLogWeight] = useState("");
  const [logChest, setLogChest] = useState("");
  const [logWaist, setLogWaist] = useState("");
  const [logArms, setLogArms] = useState("");
  const [logThighs, setLogThighs] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    const trend = await MeasurementService.getWeightTrend();
    setWeightData(trend);
    const latest = await MeasurementService.getLatest();
    setLatestWeight(latest?.weightKg ?? null);
    const stats = await FitnessService.getWorkoutStats();
    setWorkoutStats({ totalWorkouts: stats.totalWorkouts, thisWeek: stats.thisWeek, streak: stats.streak });
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const onRefresh = async () => { setRefreshing(true); await loadData(); setRefreshing(false); };

  const logMeasurement = async () => {
    await MeasurementRepo.create({
      date: todayDateString(),
      weightKg: logWeight ? parseFloat(logWeight) : undefined,
      chestCm: logChest ? parseFloat(logChest) : undefined,
      waistCm: logWaist ? parseFloat(logWaist) : undefined,
      armsCm: logArms ? parseFloat(logArms) : undefined,
      thighsCm: logThighs ? parseFloat(logThighs) : undefined,
    });
    setLogWeight(""); setLogChest(""); setLogWaist(""); setLogArms(""); setLogThighs("");
    setShowLog(false);
    await loadData();
  };

  return (
    <SafeAreaView className="flex-1 bg-black" edges={["top"]}>
      <View className="flex-row items-center justify-between px-5 pt-2 pb-4">
        <Text className="text-white text-3xl font-bold tracking-tight">Progress</Text>
        <Button label="Log" variant="ghost" size="sm" onPress={() => setShowLog(true)} />
      </View>

      <ScrollView className="flex-1" contentContainerStyle={{ paddingBottom: 32 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#fff" />}>

        <View className="flex-row px-5 mb-4 gap-2">
          {(["summary", "weight", "measurements"] as const).map(tab => (
            <TouchableOpacity
              key={tab} onPress={() => setSelectedTab(tab)}
              className={`px-4 py-2 rounded-full ${selectedTab === tab ? "bg-white" : "bg-surface-secondary"}`}
            >
              <Text className={`text-sm font-medium ${selectedTab === tab ? "text-black" : "text-text-secondary"}`}>
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {selectedTab === "summary" && (
          <View className="px-5 gap-3">
            <Card>
              <Text className="text-white font-semibold mb-2">Body</Text>
              <View className="flex-row gap-4">
                <View className="flex-1">
                  <Text className="text-text-tertiary text-xs">Weight</Text>
                  <Text className="text-white text-2xl font-bold">{latestWeight ?? "--"} <Text className="text-text-tertiary text-sm">kg</Text></Text>
                </View>
                <View className="flex-1">
                  <Text className="text-text-tertiary text-xs">Goal</Text>
                  <Text className="text-white text-2xl font-bold">75 <Text className="text-text-tertiary text-sm">kg</Text></Text>
                </View>
              </View>
            </Card>

            <Card>
              <Text className="text-white font-semibold mb-2">Workouts</Text>
              <View className="flex-row gap-4">
                <View className="flex-1 items-center">
                  <Text className="text-white text-xl font-bold">{workoutStats?.thisWeek ?? 0}</Text>
                  <Text className="text-text-tertiary text-xs">This Week</Text>
                </View>
                <View className="flex-1 items-center">
                  <Text className="text-white text-xl font-bold">{workoutStats?.streak ?? 0}</Text>
                  <Text className="text-text-tertiary text-xs">Day Streak</Text>
                </View>
                <View className="flex-1 items-center">
                  <Text className="text-white text-xl font-bold">{workoutStats?.totalWorkouts ?? 0}</Text>
                  <Text className="text-text-tertiary text-xs">Total</Text>
                </View>
              </View>
            </Card>

            <Card>
              <Text className="text-text-tertiary text-xs text-center py-4">More charts and analytics available in the Insights tab.</Text>
            </Card>
          </View>
        )}

        {selectedTab === "weight" && (
          <View className="px-5">
            {weightData.length === 0 ? (
              <Text className="text-text-tertiary text-sm text-center py-12">No weight data yet. Log a measurement.</Text>
            ) : (
              <View className="gap-2">
                {weightData.map((d, i) => (
                  <Card key={i}>
                    <View className="flex-row justify-between items-center">
                      <Text className="text-text-secondary text-sm">{d.date}</Text>
                      <Text className="text-white font-bold">{d.weightKg ?? "--"} kg</Text>
                    </View>
                  </Card>
                ))}
              </View>
            )}
          </View>
        )}

        {selectedTab === "measurements" && (
          <View className="px-5">
            <Text className="text-text-tertiary text-sm text-center py-12">Log body measurements to track changes over time.</Text>
          </View>
        )}
      </ScrollView>

      <BottomSheet visible={showLog} onClose={() => setShowLog(false)} title="Log Measurement" height={420}>
        <View className="gap-3 py-2">
          <Input label="Weight (kg)" value={logWeight} onChangeText={setLogWeight} placeholder="75" keyboardType="numeric" />
          <Input label="Chest (cm)" value={logChest} onChangeText={setLogChest} placeholder="100" keyboardType="numeric" />
          <Input label="Waist (cm)" value={logWaist} onChangeText={setLogWaist} placeholder="80" keyboardType="numeric" />
          <Input label="Arms (cm)" value={logArms} onChangeText={setLogArms} placeholder="35" keyboardType="numeric" />
          <Input label="Thighs (cm)" value={logThighs} onChangeText={setLogThighs} placeholder="55" keyboardType="numeric" />
          <Button label="Save" onPress={logMeasurement} />
        </View>
      </BottomSheet>
    </SafeAreaView>
  );
}
