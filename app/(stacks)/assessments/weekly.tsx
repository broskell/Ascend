import React, { useState, useCallback, useEffect } from "react";
import { View, Text, ScrollView, TouchableOpacity, RefreshControl } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { AssessmentRepo } from "@/db/repositories/life-repo";
import { MeasurementRepo } from "@/db/repositories/health-repo";
import { Card } from "@/shared/ui/Card";
import { Button } from "@/shared/ui/Button";
import { BottomSheet } from "@/shared/ui/BottomSheet";
import { Input } from "@/shared/ui/Input";
import { Chip } from "@/shared/ui/Chip";
import { getWeekStart, todayDateString } from "@/shared/utils/dates";

export default function WeeklyAssessmentScreen() {
  const [assessments, setAssessments] = useState<{ id: string; weekStartDate: string; weightKg: number | null; reflection: string | null; workoutCompliancePct: number | null }[]>([]);
  const [showNew, setShowNew] = useState(false);
  const [weight, setWeight] = useState("");
  const [chest, setChest] = useState("");
  const [waist, setWaist] = useState("");
  const [arms, setArms] = useState("");
  const [thighs, setThighs] = useState("");
  const [strength, setStrength] = useState<number | undefined>();
  const [mood, setMood] = useState<number | undefined>();
  const [energy, setEnergy] = useState<number | undefined>();
  const [reflection, setReflection] = useState("");
  const [nextWeekFocus, setNextWeekFocus] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    const a = await AssessmentRepo.getWeekly();
    setAssessments(a.map(a => ({ id: a.id, weekStartDate: a.weekStartDate, weightKg: a.weightKg, reflection: a.reflection, workoutCompliancePct: a.workoutCompliancePct })));
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const onRefresh = async () => { setRefreshing(true); await loadData(); setRefreshing(false); };

  const saveAssessment = async () => {
    const weekStart = getWeekStart();
    const existing = await AssessmentRepo.getWeeklyByDate(weekStart);
    if (existing) {
      // Update existing — rare case
    }
    await AssessmentRepo.createWeekly({
      weekStartDate: weekStart,
      weightKg: weight ? parseFloat(weight) : undefined,
      chestCm: chest ? parseFloat(chest) : undefined,
      waistCm: waist ? parseFloat(waist) : undefined,
      armsCm: arms ? parseFloat(arms) : undefined,
      thighsCm: thighs ? parseFloat(thighs) : undefined,
      strengthRating: strength,
      moodAvg: mood,
      energyAvg: energy,
      reflection,
      nextWeekFocus,
      structuredScores: "{}",
    });
    // Also log a measurement
    await MeasurementRepo.create({
      date: todayDateString(),
      weightKg: weight ? parseFloat(weight) : undefined,
      chestCm: chest ? parseFloat(chest) : undefined,
      waistCm: waist ? parseFloat(waist) : undefined,
      armsCm: arms ? parseFloat(arms) : undefined,
      thighsCm: thighs ? parseFloat(thighs) : undefined,
    });
    setShowNew(false);
    await loadData();
  };

  return (
    <SafeAreaView className="flex-1 bg-black" edges={["top"]}>
      <View className="flex-row items-center px-5 pt-2 pb-4">
        <TouchableOpacity onPress={() => router.back()} className="mr-4">
          <Text className="text-accent text-sm">← Back</Text>
        </TouchableOpacity>
        <Text className="text-white text-3xl font-bold tracking-tight flex-1">Weekly</Text>
        <Button label="+ New" variant="ghost" size="sm" onPress={() => setShowNew(true)} />
      </View>

      <ScrollView className="flex-1 px-5" contentContainerStyle={{ paddingBottom: 32 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#fff" />}>
        {assessments.length === 0 ? (
          <Text className="text-text-tertiary text-sm text-center py-12">No assessments yet. Log your first weekly review.</Text>
        ) : (
          <View className="gap-3">
            {assessments.map(a => (
              <Card key={a.id}>
                <Text className="text-white font-semibold">Week of {a.weekStartDate}</Text>
                {a.weightKg && <Text className="text-text-secondary text-sm mt-1">Weight: {a.weightKg}kg</Text>}
                {a.workoutCompliancePct != null && (
                  <View className="flex-row items-center gap-2 mt-2">
                    <View className="h-1.5 flex-1 rounded-full bg-border overflow-hidden">
                      <View className="h-full rounded-full bg-accent" style={{ width: `${a.workoutCompliancePct}%` }} />
                    </View>
                    <Text className="text-text-tertiary text-xs">Workouts: {Math.round(a.workoutCompliancePct)}%</Text>
                  </View>
                )}
                {a.reflection && <Text className="text-text-secondary text-xs mt-2">{a.reflection}</Text>}
              </Card>
            ))}
          </View>
        )}
      </ScrollView>

      <BottomSheet visible={showNew} onClose={() => setShowNew(false)} title="Weekly Assessment" height={520}>
        <ScrollView className="flex-1" nestedScrollEnabled>
          <View className="gap-3 py-2">
            <Text className="text-text-secondary text-xs mb-1">Week of {getWeekStart()}</Text>
            <View className="flex-row gap-3">
              <View className="flex-1"><Input label="Weight (kg)" value={weight} onChangeText={setWeight} placeholder="75" keyboardType="numeric" /></View>
              <View className="flex-1"><Input label="Chest (cm)" value={chest} onChangeText={setChest} placeholder="100" keyboardType="numeric" /></View>
            </View>
            <View className="flex-row gap-3">
              <View className="flex-1"><Input label="Waist (cm)" value={waist} onChangeText={setWaist} placeholder="80" keyboardType="numeric" /></View>
              <View className="flex-1"><Input label="Arms (cm)" value={arms} onChangeText={setArms} placeholder="35" keyboardType="numeric" /></View>
            </View>
            <Input label="Thighs (cm)" value={thighs} onChangeText={setThighs} placeholder="55" keyboardType="numeric" />

            <View>
              <Text className="text-text-secondary text-sm mb-2">Strength (1-10)</Text>
              <View className="flex-row gap-2">
                {[1,2,3,4,5,6,7,8,9,10].map(n => (
                  <Chip key={n} label={String(n)} selected={strength === n} onPress={() => setStrength(n)} />
                ))}
              </View>
            </View>

            <View className="flex-row gap-3">
              <View className="flex-1">
                <Text className="text-text-secondary text-sm mb-2">Avg Mood (1-10)</Text>
                <View className="flex-row flex-wrap gap-1">
                  {[1,2,3,4,5,6,7,8,9,10].map(n => (
                    <Chip key={n} label={String(n)} selected={mood === n} onPress={() => setMood(n)} />
                  ))}
                </View>
              </View>
            </View>

            <Input label="Reflection" value={reflection} onChangeText={setReflection} placeholder="How did this week go?" multiline />
            <Input label="Next Week Focus" value={nextWeekFocus} onChangeText={setNextWeekFocus} placeholder="What to improve next week?" />

            <Button label="Save Assessment" onPress={saveAssessment} />
          </View>
        </ScrollView>
      </BottomSheet>
    </SafeAreaView>
  );
}
