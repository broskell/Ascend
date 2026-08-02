import React from "react";
import { View, Text, ScrollView, TouchableOpacity, Switch } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Card } from "@/shared/ui/Card";
import { useFeatureFlags } from "@/engine/flags/feature-flags";

export default function FlagsScreen() {
  const { flags, setFlag, resetAll } = useFeatureFlags();

  const flagEntries = Object.entries(flags);

  return (
    <SafeAreaView className="flex-1 bg-black" edges={["top"]}>
      <View className="flex-row items-center px-5 pt-2 pb-4">
        <TouchableOpacity onPress={() => router.back()} className="mr-4">
          <Text className="text-accent text-base">← Back</Text>
        </TouchableOpacity>
        <Text className="text-white text-3xl font-bold tracking-tight">Feature Flags</Text>
      </View>

      <ScrollView className="flex-1 px-5" contentContainerStyle={{ paddingBottom: 32 }}>
        <Text className="text-text-tertiary text-xs mb-4">
          Experimental features — toggle to enable/disable modules. Some modules require others to be enabled.
        </Text>

        <View className="gap-3">
          {flagEntries.map(([key, flag]) => (
            <Card key={key}>
              <View className="flex-row items-center justify-between">
                <View className="flex-1 mr-4">
                  <Text className="text-white text-base font-medium">{flag.name}</Text>
                  <Text className="text-text-tertiary text-xs mt-1">{flag.description}</Text>
                </View>
                <Switch
                  value={flag.enabled}
                  onValueChange={(v) => setFlag(key, v)}
                  trackColor={{ false: "#3a3a3c", true: "#34c759" }}
                  thumbColor="#ffffff"
                />
              </View>
            </Card>
          ))}
        </View>

        <TouchableOpacity
          onPress={resetAll}
          className="mt-6 py-3 items-center"
        >
          <Text className="text-danger text-sm font-medium">Reset All Flags to Default</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}
