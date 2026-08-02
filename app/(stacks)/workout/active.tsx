import React, { useState, useCallback, useEffect, useRef } from "react";
import { View, Text, ScrollView, TouchableOpacity, TextInput, Alert, ActivityIndicator } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { WorkoutRepo, WorkoutExerciseRepo, ExerciseSetRepo, ExerciseRepo } from "@/db/repositories/fitness-repo";
import { FitnessService } from "@/features/fitness/services/fitness-service";
import { CheckInService } from "@/features/health/services/health-service";
import { Card } from "@/shared/ui/Card";
import { Button } from "@/shared/ui/Button";
import { useTimer } from "@/shared/hooks/useTimer";
import { todayDateString } from "@/shared/utils/dates";

const PUSH_EXERCISES = ["Bench Press", "Incline Dumbbell Press", "Overhead Press", "Lateral Raises", "Tricep Pushdowns", "Cable Flyes"];
const PULL_EXERCISES = ["Pull Ups", "Barbell Rows", "Lat Pulldowns", "Face Pulls", "Bicep Curls", "Hammer Curls"];
const LEGS_EXERCISES = ["Squats", "Leg Press", "Romanian Deadlifts", "Leg Extensions", "Leg Curls", "Calf Raises"];
const UPPER_EXERCISES = ["Bench Press", "Pull Ups", "Overhead Press", "Barbell Rows", "Lateral Raises", "Bicep Curls"];
const ARMS_EXERCISES = ["Bicep Curls", "Tricep Pushdowns", "Hammer Curls", "Overhead Tricep Extensions", "Preacher Curls", "Close Grip Bench"];

const EXERCISES_BY_TYPE: Record<string, string[]> = {
  push: PUSH_EXERCISES,
  pull: PULL_EXERCISES,
  legs: LEGS_EXERCISES,
  upper: UPPER_EXERCISES,
  arms: ARMS_EXERCISES,
};

function uuid() { return `${Date.now()}_${Math.random().toString(36).slice(2, 9)}`; }
const uid = uuid;

export default function ActiveWorkoutScreen() {
  const params = useLocalSearchParams<{ id: string; type: string }>();
  const workoutId = params.id;
  const workoutType = params.type ?? "custom";

  const [workoutName, setWorkoutName] = useState(workoutType.charAt(0).toUpperCase() + workoutType.slice(1));
  const [workoutIdState, setWorkoutIdState] = useState<string | undefined>(params.id);
  const [exercises, setExercises] = useState<{
    id: string; exerciseId: string; name: string; sortOrder: number;
    sets: { id: string; setNumber: number; reps: string; weightKg: string; completed: boolean; isWarmup: boolean }[];
  }[]>([]);
  const [notes, setNotes] = useState("");
  const [effort, setEffort] = useState<number | undefined>();
  const [started, setStarted] = useState(!!params.id);
  const [showPreCheck, setShowPreCheck] = useState(!params.id);
  const workoutTimer = useTimer(0);
  const restTimer = useTimer(0);
  const [restActive, setRestActive] = useState(false);
  const [restFor, setRestFor] = useState<string | null>(null);
  const hasStartedRef = useRef(false);

  // Pre-workout check
  const [prSleptWell, setPrSleptWell] = useState(false);
  const [prAteWell, setPrAteWell] = useState(false);
  const [prHydrated, setPrHydrated] = useState(false);
  const [prMood, setPrMood] = useState(5);
  const [prEnergy, setPrEnergy] = useState(5);
  const [prMotivation, setPrMotivation] = useState(7);
  const [prSoreness, setPrSoreness] = useState(3);
  const [prMasturbation, setPrMasturbation] = useState(false);
  const [prMasturbationCount, setPrMasturbationCount] = useState(0);
  const [prMasturbationFeeling, setPrMasturbationFeeling] = useState("no_effect");

  const initWorkout = useCallback(async () => {
    if (!workoutId) return;
    const wo = await WorkoutRepo.getById(workoutId);
    if (!wo) return;
    setWorkoutName(wo.name);
    if (wo.notes) setNotes(wo.notes);
    if (wo.perceivedEffort) setEffort(wo.perceivedEffort);

    const wexList = await WorkoutExerciseRepo.getByWorkout(workoutId);
    const exs = [];
    for (const wex of wexList) {
      const ex = await ExerciseRepo.getById(wex.exerciseId);
      const sets = await ExerciseSetRepo.getByWorkoutExercise(wex.id);
      exs.push({
        id: wex.id,
        exerciseId: wex.exerciseId,
        name: ex?.name ?? "Unknown",
        sortOrder: wex.sortOrder,
        sets: sets.map(s => ({
          id: s.id, setNumber: s.setNumber,
          reps: s.reps?.toString() ?? "",
          weightKg: s.weightKg?.toString() ?? "",
          completed: !!(s.reps && s.weightKg),
          isWarmup: s.isWarmup,
        })),
      });
    }
    setExercises(exs);
  }, [workoutId]);

  useEffect(() => { initWorkout(); }, [initWorkout]);

  // CRITICAL: We must wait for state to actually contain data before auto-starting
  // On first load, workoutId exists but exercises might not be populated yet because
  // the DB query is async. The hasStartedRef guards this.
  useEffect(() => {
    if (hasStartedRef.current) return;
    if (!params.id) return; // Need an existing workout to auto-start
    if (exercises.length === 0) return; // Not loaded yet
    hasStartedRef.current = true;
    workoutTimer.start();
    setShowPreCheck(false);
    setStarted(true);
  }, [params.id, exercises.length]);

  const startWorkout = useCallback(async () => {
    let wId = workoutIdState;
    // Create workout in DB if not exists
    if (!wId) {
      wId = await FitnessService.createWorkout(workoutName, workoutType, todayDateString());
      setWorkoutIdState(wId);
    }
    if (exercises.length === 0) {
      try {
        const exerciseNames = EXERCISES_BY_TYPE[workoutType] ?? PUSH_EXERCISES;
        const allExercises = await ExerciseRepo.getAll();
        const exs = [];
        let order = 0;
        for (const name of exerciseNames) {
          const found = allExercises.find(e => e.name.toLowerCase() === name.toLowerCase());
          if (found) {
            exs.push({ exerciseId: found.id, name: found.name, sortOrder: order++,
              sets: [
                { id: `set_${uid()}`, setNumber: 1, reps: "", weightKg: "", completed: false, isWarmup: true },
                { id: `set_${uid()}`, setNumber: 2, reps: "", weightKg: "", completed: false, isWarmup: false },
                { id: `set_${uid()}`, setNumber: 3, reps: "", weightKg: "", completed: false, isWarmup: false },
              ],
              id: `pending_${order}_${Date.now()}`,
            });
          }
        }
        setExercises(exs);
        // Persist DB state after setting exercises
        await WorkoutRepo.update(wId, { startedAt: new Date().toISOString() });
        await CheckInService.logPreWorkoutCheck({
          mood: prMood, energy: prEnergy, soreness: prSoreness, motivation: prMotivation,
          sleptWell: prSleptWell, ateWell: prAteWell, hydrated: prHydrated,
          masturbation: prMasturbation, masturbationCount: prMasturbationCount, masturbationFeeling: prMasturbationFeeling,
        });
      } catch (e) {
        console.error("Start workout failed:", e);
      }
    }
    workoutTimer.start();
    setStarted(true);
    setShowPreCheck(false);
  }, [exercises.length, workoutIdState, workoutName, workoutType, prMood, prEnergy, prSoreness, prMotivation, prSleptWell, prAteWell, prHydrated, prMasturbation, prMasturbationCount, prMasturbationFeeling]);

  const addSet = useCallback((exerciseIndex: number) => {
    setExercises(prev => {
      const updated = [...prev];
      const maxSet = Math.max(0, ...updated[exerciseIndex].sets.map(s => s.setNumber));
      updated[exerciseIndex] = {
        ...updated[exerciseIndex],
        sets: [...updated[exerciseIndex].sets, { id: `new_${uid()}`, setNumber: maxSet + 1, reps: "", weightKg: "", completed: false, isWarmup: false }],
      };
      return updated;
    });
  }, []);

  const updateSet = useCallback((exerciseIndex: number, setIndex: number, field: "reps" | "weightKg", value: string) => {
    setExercises(prev => {
      const updated = [...prev];
      const sets = [...updated[exerciseIndex].sets];
      sets[setIndex] = { ...sets[setIndex], [field]: value, completed: true };
      updated[exerciseIndex] = { ...updated[exerciseIndex], sets };
      return updated;
    });
  }, []);

  const completeSet = useCallback((exerciseIndex: number, setIndex: number, exName: string) => {
    setRestActive(true);
    setRestFor(exName);
    restTimer.reset();
    restTimer.start();
  }, [restTimer]);

  const finishRest = useCallback(() => {
    setRestActive(false);
    setRestFor(null);
    restTimer.stop();
    restTimer.reset();
  }, [restTimer]);

  const finishWorkout = useCallback(async () => {
    const wId = workoutIdState;
    if (!wId) {
      Alert.alert("Error", "Workout not saved — no workout record found. Please start again.");
      return;
    }
    try {
      workoutTimer.stop();
      await WorkoutRepo.update(wId, {
        completedAt: new Date().toISOString(),
        durationSeconds: workoutTimer.elapsed,
        notes,
        perceivedEffort: effort,
      });

      await WorkoutExerciseRepo.deleteWorkoutExercises(wId);
      for (const ex of exercises) {
        const weId = await WorkoutExerciseRepo.create({
          workoutId: wId, exerciseId: ex.exerciseId, sortOrder: ex.sortOrder,
        });
        for (const s of ex.sets) {
          if (s.reps && s.weightKg) {
            await ExerciseSetRepo.create({
              workoutExerciseId: weId, setNumber: s.setNumber,
              reps: s.reps ? parseInt(s.reps) : undefined, weightKg: s.weightKg ? parseFloat(s.weightKg) : undefined,
              isWarmup: s.isWarmup,
            });
          }
        }
      }

      Alert.alert("Workout Complete", `Duration: ${Math.floor(workoutTimer.elapsed / 60)}m ${workoutTimer.elapsed % 60}s`, [
        { text: "Done", onPress: () => router.back() },
      ]);
    } catch (e) {
      console.error("Finish workout error:", e);
    }
  }, [exercises, notes, effort, workoutTimer, workoutId]);

  const formatTime = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, "0")}`;

  if (showPreCheck) {
    return (
      <SafeAreaView className="flex-1 bg-black" edges={["top"]}>
        <ScrollView className="flex-1 px-5" contentContainerStyle={{ paddingBottom: 40 }}>
          <Text className="text-white text-2xl font-bold mt-4 mb-6">Pre-Workout Check</Text>

          <Card className="mb-4">
            <Text className="text-white font-semibold mb-3">Physical Readiness</Text>
            {[{ label: "Slept well?", value: prSleptWell, set: setPrSleptWell },
              { label: "Ate a meal?", value: prAteWell, set: setPrAteWell },
              { label: "Drank enough water?", value: prHydrated, set: setPrHydrated }].map((q) => (
              <TouchableOpacity key={q.label} onPress={() => q.set(!q.value)} className="flex-row items-center justify-between py-2">
                <Text className="text-text-secondary">{q.label}</Text>
                <View className={`w-6 h-6 rounded border ${q.value ? "bg-success border-success" : "border-text-tertiary"}`} />
              </TouchableOpacity>
            ))}
          </Card>

          <Card className="mb-4">
            <View className="flex-row justify-around">
              {[{ label: "Mood", value: prMood, set: setPrMood },
                { label: "Energy", value: prEnergy, set: setPrEnergy },
                { label: "Motivation", value: prMotivation, set: setPrMotivation },
                { label: "Soreness", value: prSoreness, set: setPrSoreness }].map((m) => (
                <View key={m.label} className="items-center">
                  <Text className="text-text-tertiary text-xs mb-1">{m.label}</Text>
                  <Text className="text-white text-lg font-bold">{m.value}</Text>
                  <View className="flex-row mt-1 gap-1">
                    <TouchableOpacity onPress={() => m.set(Math.max(1, m.value - 1))} className="w-6 h-6 rounded bg-surface-secondary items-center justify-center">
                      <Text className="text-text-secondary text-xs">-</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => m.set(Math.min(10, m.value + 1))} className="w-6 h-6 rounded bg-surface-secondary items-center justify-center">
                      <Text className="text-text-secondary text-xs">+</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
            </View>
          </Card>

          <Card className="mb-4">
            <Text className="text-white font-semibold mb-2">🔒 Private</Text>
            <Text className="text-text-tertiary text-xs mb-3">Stored encrypted. Used as one recovery signal among many.</Text>
            <TouchableOpacity onPress={() => setPrMasturbation(!prMasturbation)} className="flex-row items-center justify-between py-2">
              <Text className="text-text-secondary">Masturbation today?</Text>
              <View className={`w-14 h-7 rounded-full ${prMasturbation ? "bg-success" : "bg-surface-tertiary"}`}>
                <View className={`w-6 h-6 rounded-full bg-white m-0.5 ${prMasturbation ? "ml-7" : "ml-0"}`} />
              </View>
            </TouchableOpacity>
            {prMasturbation && (
              <View className="mt-3 gap-2">
                <View className="flex-row items-center justify-between">
                  <Text className="text-text-secondary text-sm">Times</Text>
                  <View className="flex-row gap-2">
                    {[0, 1, 2, 3].map(n => (
                      <TouchableOpacity key={n} onPress={() => setPrMasturbationCount(n)} className={`w-10 h-8 rounded items-center justify-center ${prMasturbationCount === n ? "bg-accent" : "bg-surface-secondary"}`}>
                        <Text className={prMasturbationCount === n ? "text-white text-sm font-medium" : "text-text-secondary text-sm"}>{n}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
                <Text className="text-text-secondary text-sm">Feeling</Text>
                <View className="flex-row gap-2">
                  {["No Effect", "Slightly Tired", "Very Tired"].map(f => {
                    const key = f.toLowerCase().replace(/ /g, "_");
                    return (
                      <TouchableOpacity key={f} onPress={() => setPrMasturbationFeeling(key)} className={`flex-1 py-2 rounded-lg items-center ${prMasturbationFeeling === key ? "bg-accent" : "bg-surface-secondary"}`}>
                        <Text className={`text-xs ${prMasturbationFeeling === key ? "text-white font-medium" : "text-text-secondary"}`}>{f}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            )}
          </Card>

          <Button label="Start Workout" onPress={startWorkout} />
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-black" edges={["top"]}>
      {restActive && (
        <View className="absolute inset-0 bg-black/90 z-50 items-center justify-center">
          <Text className="text-text-secondary text-lg mb-2">Rest — {restFor}</Text>
          <Text className="text-white text-6xl font-bold mb-8">{formatTime(restTimer.elapsed)}</Text>
          <View className="flex-row gap-4">
            <Button label="Skip Rest" variant="ghost" onPress={finishRest} />
            <Button label="Rest Complete" onPress={() => { restTimer.stop(); finishRest(); }} />
          </View>
        </View>
      )}

      <View className="flex-row items-center justify-between px-5 pt-2 pb-2">
        <TouchableOpacity onPress={() => router.back()}>
          <Text className="text-accent text-sm">← Exit</Text>
        </TouchableOpacity>
        <Text className="text-white text-xl font-bold">{workoutName}</Text>
        <View className="bg-surface-secondary px-3 py-1 rounded-full">
          <Text className="text-white font-mono text-sm">{formatTime(workoutTimer.elapsed)}</Text>
        </View>
      </View>

      <ScrollView className="flex-1 px-5" contentContainerStyle={{ paddingBottom: 100 }}>
        {exercises.map((ex, exIdx) => (
          <Card key={ex.id} className="mb-3">
            <Text className="text-white font-semibold mb-2">{ex.name}</Text>
            <View className="flex-row mb-2 px-1">
              <Text className="text-text-tertiary text-xs w-12">Set</Text>
              <Text className="text-text-tertiary text-xs flex-1">Reps</Text>
              <Text className="text-text-tertiary text-xs flex-1">Kg</Text>
              <Text className="text-text-tertiary text-xs w-20 text-right">Done</Text>
            </View>
            {ex.sets.map((s, sIdx) => (
              <View key={s.id} className="flex-row items-center py-1.5 border-b border-border last:border-b-0">
                <View className="w-12 flex-row items-center gap-1">
                  {s.isWarmup && <Text className="text-warning text-xs">W</Text>}
                  <Text className="text-text-secondary text-sm">{s.setNumber}</Text>
                </View>
                <TextInput
                  className="flex-1 bg-surface-secondary rounded px-2 py-1.5 text-white text-sm"
                  value={s.reps} onChangeText={(v) => updateSet(exIdx, sIdx, "reps", v)}
                  keyboardType="numeric" placeholder="0" placeholderTextColor="#48484a"
                />
                <TextInput
                  className="flex-1 bg-surface-secondary rounded px-2 py-1.5 text-white text-sm mx-1"
                  value={s.weightKg} onChangeText={(v) => updateSet(exIdx, sIdx, "weightKg", v)}
                  keyboardType="numeric" placeholder="0" placeholderTextColor="#48484a"
                />
                <TouchableOpacity
                  onPress={() => { completeSet(exIdx, sIdx, ex.name); }}
                  className={`w-16 py-1.5 rounded items-center ${s.completed ? "bg-success" : "bg-surface-secondary"}`}
                >
                  <Text className="text-xs text-white">{s.completed ? "✓" : "Log"}</Text>
                </TouchableOpacity>
              </View>
            ))}
            <TouchableOpacity onPress={() => addSet(exIdx)} className="mt-2 py-1.5 rounded items-center border border-border border-dashed">
              <Text className="text-text-tertiary text-sm">+ Add Set</Text>
            </TouchableOpacity>
          </Card>
        ))}

        <View className="mt-2">
          <Text className="text-text-secondary text-xs mb-2">Workout Notes</Text>
          <TextInput
            className="bg-surface rounded-lg p-3 text-white text-sm min-h-[60px]" multiline
            value={notes} onChangeText={setNotes} placeholder="Any notes about this workout..."
            placeholderTextColor="#48484a" textAlignVertical="top"
          />
        </View>

        <View className="mt-4">
          <Text className="text-text-secondary text-xs mb-2">Perceived Effort (1-10)</Text>
          <View className="flex-row gap-2">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => (
              <TouchableOpacity key={n} onPress={() => setEffort(n)} className={`w-9 h-9 rounded-lg items-center justify-center ${effort === n ? "bg-white" : "bg-surface-secondary"}`}>
                <Text className={`font-medium ${effort === n ? "text-black" : "text-text-secondary"}`}>{n}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </ScrollView>

      <View className="absolute bottom-0 left-0 right-0 p-5 bg-black/95 border-t border-border">
        <Button label={`Finish Workout (${formatTime(workoutTimer.elapsed)})`} onPress={finishWorkout} variant="primary" />
      </View>
    </SafeAreaView>
  );
}
