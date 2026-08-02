import React from "react";
import { View, Text, ScrollView, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Card } from "@/shared/ui/Card";

const MORE_ITEMS = [
  { label: "Today Timeline", icon: "⏱️", route: "/(stacks)/timeline" },
  { label: "Journal", icon: "📝", route: "/(stacks)/journal" },
  { label: "Goals", icon: "🎯", route: "/(stacks)/goals" },
  { label: "Tasks", icon: "✅", route: "/(stacks)/tasks" },
  { label: "Habits", icon: "🔄", route: "/(stacks)/habits" },
  { label: "Weekly Assessment", icon: "📊", route: "/(stacks)/assessments/weekly" },
  { label: "Progress Photos", icon: "📸", route: "/(stacks)/photos" },
  { label: "Onboarding", icon: "🚀", route: "/(onboarding)" },
  { label: "Settings", icon: "⚙️", route: "/(stacks)/settings" },
  { label: "Backup & Export", icon: "💾", route: "/(stacks)/backup" },
  { label: "Privacy", icon: "🔒", route: "/(stacks)/privacy" },
  { label: "Feature Flags", icon: "🚩", route: "/(stacks)/flags" },
];

export default function MoreScreen() {
  return (
    <SafeAreaView className="flex-1 bg-black" edges={["top"]}>
      <View className="flex-row items-center px-5 pt-2 pb-4">
        <TouchableOpacity onPress={() => router.back()} className="mr-4">
          <Text className="text-accent text-base">← Back</Text>
        </TouchableOpacity>
        <Text className="text-white text-3xl font-bold tracking-tight">More</Text>
      </View>

      <ScrollView className="flex-1 px-5" contentContainerStyle={{ paddingBottom: 32 }}>
        <View className="gap-3">
          {MORE_ITEMS.map((item) => (
            <TouchableOpacity
              key={item.label}
              onPress={() => {
                try { router.push(item.route as any); } catch { /* route may not exist yet */ }
              }}
              activeOpacity={0.6}
            >
              <Card>
                <View className="flex-row items-center gap-4">
                  <Text className="text-2xl">{item.icon}</Text>
                  <Text className="text-white text-base font-medium flex-1">{item.label}</Text>
                  <Text className="text-text-tertiary">→</Text>
                </View>
              </Card>
            </TouchableOpacity>
          ))}
        </View>

        <View className="mt-8 items-center">
          <Text className="text-text-tertiary text-xs">Ascend v1.0.0 — Phase 2</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
