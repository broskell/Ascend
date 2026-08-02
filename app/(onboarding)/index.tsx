import React, { useState, useCallback } from "react";
import { View, Text, TouchableOpacity, TextInput, ScrollView, Switch } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import Animated, { FadeIn, FadeOut, SlideInRight, SlideOutLeft } from "react-native-reanimated";
import { UserProfileRepo } from "@/db/repositories/fitness-repo";
import { usePrivacyStore } from "@/stores/privacy-store";

const TOTAL_STEPS = 7;

const GOAL_OPTIONS = [
  { label: "Build Muscle", value: "muscle", desc: "Gain weight and strength" },
  { label: "Lose Fat", value: "fat_loss", desc: "Get leaner" },
  { label: "Body Recomposition", value: "recomp", desc: "Build muscle while losing fat" },
  { label: "Maintain", value: "maintain", desc: "Stay at current weight" },
];

const EXPERIENCE_OPTIONS = ["Beginner", "Intermediate", "Advanced"];
const WORKOUT_DAYS = [3, 4, 5, 6];
const FOOD_PREFS = ["Non-Vegetarian", "Vegetarian", "Eggetarian", "Vegan", "No Preference"];

export default function OnboardingScreen() {
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  const [goalWeight, setGoalWeight] = useState("");
  const [goal, setGoal] = useState("muscle");
  const [experience, setExperience] = useState("Intermediate");
  const [workoutDays, setWorkoutDays] = useState(5);
  const [foodPref, setFoodPref] = useState("Non-Vegetarian");
  const [proteinTarget, setProteinTarget] = useState("100");
  const [waterTarget, setWaterTarget] = useState("2500");
  const [reminders, setReminders] = useState(true);

  const canProceed = () => {
    switch (step) {
      case 0: return name.trim().length > 0 && age.trim().length > 0;
      case 1: return height.trim().length > 0 && weight.trim().length > 0 && goalWeight.trim().length > 0;
      case 2: return true;
      case 3: return true;
      case 4: return true;
      case 5: return true;
      case 6: return true;
      default: return true;
    }
  };

  const nextStep = useCallback(() => {
    if (step < TOTAL_STEPS - 1) {
      setStep(s => s + 1);
    } else {
      finishOnboarding();
    }
  }, [step, name, age, height, weight, goalWeight, goal, experience, workoutDays, foodPref, proteinTarget, waterTarget, reminders]);

  const finishOnboarding = async () => {
    await UserProfileRepo.upsert({
      displayName: name,
      height: parseFloat(height) || 175,
      goalWeight: parseFloat(goalWeight) || 75,
      birthDate: `${new Date().getFullYear() - (parseInt(age) || 22)}-01-01`,
      preferences: JSON.stringify({
        goal,
        experience,
        workoutDays,
        foodPref,
        proteinTarget: parseInt(proteinTarget) || 100,
        waterTarget: parseInt(waterTarget) || 2500,
      }),
    });

    // Store locally that onboarding is done
    usePrivacyStore.getState().unlock();
    router.replace("/(app)/(tabs)");
  };

  const progressPct = ((step + 1) / TOTAL_STEPS) * 100;

  return (
    <SafeAreaView className="flex-1 bg-black" edges={["top", "bottom"]}>
      {/* Progress bar */}
      <View className="h-0.5 bg-border">
        <View className="h-full bg-white" style={{ width: `${progressPct}%` }} />
      </View>

      <View className="flex-row justify-between items-center px-5 py-4">
        <Text className="text-text-tertiary text-sm">{step + 1} of {TOTAL_STEPS}</Text>
        {step > 0 && (
          <TouchableOpacity onPress={() => setStep(s => s - 1)}>
            <Text className="text-accent text-sm">Back</Text>
          </TouchableOpacity>
        )}
      </View>

      <ScrollView className="flex-1 px-5" contentContainerStyle={{ flexGrow: 1, justifyContent: "center", paddingBottom: 40 }}>
        {step === 0 && (
          <Animated.View entering={SlideInRight} exiting={SlideOutLeft}>
            <Text className="text-white text-2xl font-bold mb-2">Welcome to Ascend</Text>
            <Text className="text-text-secondary text-sm mb-8">Your personal AI life operating system.</Text>
            <View className="gap-4">
              <View>
                <Text className="text-text-secondary text-xs mb-2 font-medium">Your Name</Text>
                <TextInput className="bg-surface rounded-xl px-4 py-4 text-white text-base" value={name} onChangeText={setName} placeholder="Enter your name" placeholderTextColor="#48484a" autoFocus />
              </View>
              <View>
                <Text className="text-text-secondary text-xs mb-2 font-medium">Age</Text>
                <TextInput className="bg-surface rounded-xl px-4 py-4 text-white text-base" value={age} onChangeText={setAge} placeholder="22" placeholderTextColor="#48484a" keyboardType="numeric" />
              </View>
            </View>
          </Animated.View>
        )}

        {step === 1 && (
          <Animated.View entering={SlideInRight}>
            <Text className="text-white text-2xl font-bold mb-2">Body Metrics</Text>
            <Text className="text-text-secondary text-sm mb-8">This helps calculate your nutrition targets.</Text>
            <View className="gap-4">
              <View>
                <Text className="text-text-secondary text-xs mb-2 font-medium">Height (cm)</Text>
                <TextInput className="bg-surface rounded-xl px-4 py-4 text-white text-base" value={height} onChangeText={setHeight} placeholder="175" placeholderTextColor="#48484a" keyboardType="numeric" />
              </View>
              <View>
                <Text className="text-text-secondary text-xs mb-2 font-medium">Current Weight (kg)</Text>
                <TextInput className="bg-surface rounded-xl px-4 py-4 text-white text-base" value={weight} onChangeText={setWeight} placeholder="70" placeholderTextColor="#48484a" keyboardType="numeric" />
              </View>
              <View>
                <Text className="text-text-secondary text-xs mb-2 font-medium">Goal Weight (kg)</Text>
                <TextInput className="bg-surface rounded-xl px-4 py-4 text-white text-base" value={goalWeight} onChangeText={setGoalWeight} placeholder="75" placeholderTextColor="#48484a" keyboardType="numeric" />
              </View>
            </View>
          </Animated.View>
        )}

        {step === 2 && (
          <Animated.View entering={SlideInRight}>
            <Text className="text-white text-2xl font-bold mb-2">Your Goal</Text>
            <Text className="text-text-secondary text-sm mb-8">What do you want to achieve?</Text>
            <View className="gap-3">
              {GOAL_OPTIONS.map((opt) => (
                <TouchableOpacity
                  key={opt.value}
                  onPress={() => setGoal(opt.value)}
                  className={`p-4 rounded-xl border ${goal === opt.value ? "border-white bg-white/10" : "border-border bg-surface"}`}
                >
                  <Text className={`font-semibold ${goal === opt.value ? "text-white" : "text-text-secondary"}`}>{opt.label}</Text>
                  <Text className={`text-xs mt-1 ${goal === opt.value ? "text-white/70" : "text-text-tertiary"}`}>{opt.desc}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </Animated.View>
        )}

        {step === 3 && (
          <Animated.View entering={SlideInRight}>
            <Text className="text-white text-2xl font-bold mb-2">Training</Text>
            <Text className="text-text-secondary text-sm mb-8">Tell us about your workout experience.</Text>
            <View className="gap-4">
              <View>
                <Text className="text-text-secondary text-xs mb-3 font-medium">Experience Level</Text>
                <View className="flex-row gap-2">
                  {EXPERIENCE_OPTIONS.map((opt) => (
                    <TouchableOpacity key={opt} onPress={() => setExperience(opt)} className={`flex-1 py-3 rounded-xl border ${experience === opt ? "border-white bg-white/10" : "border-border bg-surface"}`}>
                      <Text className={`text-center font-medium ${experience === opt ? "text-white" : "text-text-secondary"}`}>{opt}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
              <View>
                <Text className="text-text-secondary text-xs mb-3 font-medium">Workout Days per Week</Text>
                <View className="flex-row gap-2">
                  {WORKOUT_DAYS.map((n) => (
                    <TouchableOpacity key={n} onPress={() => setWorkoutDays(n)} className={`flex-1 py-3 rounded-xl border ${workoutDays === n ? "border-white bg-white/10" : "border-border bg-surface"}`}>
                      <Text className={`text-center font-medium ${workoutDays === n ? "text-white" : "text-text-secondary"}`}>{n}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </View>
          </Animated.View>
        )}

        {step === 4 && (
          <Animated.View entering={SlideInRight}>
            <Text className="text-white text-2xl font-bold mb-2">Nutrition</Text>
            <Text className="text-text-secondary text-sm mb-8">Let's set up your nutrition preferences.</Text>
            <View className="gap-4">
              <View>
                <Text className="text-text-secondary text-xs mb-3 font-medium">Food Preference</Text>
                <View className="flex-row flex-wrap gap-2">
                  {FOOD_PREFS.map((opt) => (
                    <TouchableOpacity key={opt} onPress={() => setFoodPref(opt)} className={`px-4 py-3 rounded-xl border ${foodPref === opt ? "border-white bg-white/10" : "border-border bg-surface"}`}>
                      <Text className={`font-medium ${foodPref === opt ? "text-white" : "text-text-secondary"}`}>{opt}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
              <View className="flex-row gap-3">
                <View className="flex-1">
                  <Text className="text-text-secondary text-xs mb-2 font-medium">Protein Target (g)</Text>
                  <TextInput className="bg-surface rounded-xl px-4 py-4 text-white text-base" value={proteinTarget} onChangeText={setProteinTarget} keyboardType="numeric" placeholderTextColor="#48484a" />
                </View>
                <View className="flex-1">
                  <Text className="text-text-secondary text-xs mb-2 font-medium">Water (ml)</Text>
                  <TextInput className="bg-surface rounded-xl px-4 py-4 text-white text-base" value={waterTarget} onChangeText={setWaterTarget} keyboardType="numeric" placeholderTextColor="#48484a" />
                </View>
              </View>
            </View>
          </Animated.View>
        )}

        {step === 5 && (
          <Animated.View entering={SlideInRight}>
            <Text className="text-white text-2xl font-bold mb-2">Reminders</Text>
            <Text className="text-text-secondary text-sm mb-8">We'll help you stay on track.</Text>
            <View className="bg-surface rounded-xl p-4 border border-border">
              <View className="flex-row items-center justify-between">
                <View>
                  <Text className="text-white font-medium">Enable Reminders</Text>
                  <Text className="text-text-tertiary text-xs mt-1">Workout, meals, check-ins, sleep</Text>
                </View>
                <Switch value={reminders} onValueChange={setReminders} trackColor={{ false: "#3a3a3c", true: "#34c759" }} thumbColor="#fff" />
              </View>
            </View>
          </Animated.View>
        )}

        {step === 6 && (
          <Animated.View entering={SlideInRight} className="items-center">
            <Text className="text-white text-3xl font-bold mb-4">You're All Set!</Text>
            <Text className="text-text-secondary text-sm text-center mb-8 leading-relaxed">
              Ascend will track your fitness, nutrition, sleep, and habits.{'\n\n'}
              The AI Coach will learn from your data and give personalized insights.{'\n\n'}
              Everything is stored locally and encrypted.
            </Text>
            <View className="bg-surface rounded-xl p-5 border border-border w-full mb-8">
              <Text className="text-text-secondary text-xs mb-2">Your Profile</Text>
              <Text className="text-white text-sm">{name || "Athlete"}, {age || "--"} years</Text>
              <Text className="text-white text-sm">{height || "--"}cm • {weight || "--"}kg → {goalWeight || "--"}kg</Text>
              <Text className="text-white text-sm">{goal.replace(/_/g, " ")} • {workoutDays}d/week</Text>
              <Text className="text-white text-sm">{foodPref} • {proteinTarget}g protein</Text>
            </View>
          </Animated.View>
        )}
      </ScrollView>

      {/* Bottom button */}
      <View className="px-5 py-4 border-t border-border">
        <TouchableOpacity
          onPress={nextStep}
          disabled={!canProceed()}
          className={`py-4 rounded-2xl items-center ${canProceed() ? "bg-white" : "bg-surface-tertiary"}`}
        >
          <Text className={`text-lg font-semibold ${canProceed() ? "text-black" : "text-text-tertiary"}`}>
            {step === TOTAL_STEPS - 1 ? "Start Using Ascend" : "Continue"}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
