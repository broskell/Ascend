import React from "react";
import { View, Text, ScrollView, TouchableOpacity, Switch } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Card } from "@/shared/ui/Card";
import { usePrivacyStore } from "@/stores/privacy-store";

export default function PrivacyScreen() {
  const {
    autoLockTimeout,
    hideInSwitcher,
    hiddenSections,
    setAutoLockTimeout,
    setHideInSwitcher,
    toggleHiddenSection,
    lock,
  } = usePrivacyStore();

  const timeoutOptions = [
    { label: "30 seconds", value: 30000 },
    { label: "1 minute", value: 60000 },
    { label: "2 minutes", value: 120000 },
    { label: "5 minutes", value: 300000 },
    { label: "10 minutes", value: 600000 },
  ];

  return (
    <SafeAreaView className="flex-1 bg-black" edges={["top"]}>
      <View className="flex-row items-center px-5 pt-2 pb-4">
        <TouchableOpacity onPress={() => router.back()} className="mr-4">
          <Text className="text-accent text-base">← Back</Text>
        </TouchableOpacity>
        <Text className="text-white text-3xl font-bold tracking-tight">Privacy</Text>
      </View>

      <ScrollView className="flex-1 px-5" contentContainerStyle={{ paddingBottom: 32 }}>
        <Card className="mb-4">
          <Text className="text-white text-base font-semibold mb-3">Auto-Lock</Text>
          <View className="gap-2">
            {timeoutOptions.map((opt) => (
              <TouchableOpacity
                key={opt.value}
                onPress={() => setAutoLockTimeout(opt.value)}
                className={`py-2 px-3 rounded-lg ${autoLockTimeout === opt.value ? "bg-accent-subtle" : ""}`}
              >
                <Text className={autoLockTimeout === opt.value ? "text-accent font-medium" : "text-text-secondary"}>
                  {opt.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </Card>

        <Card className="mb-4">
          <View className="flex-row items-center justify-between">
            <View className="flex-1 mr-4">
              <Text className="text-white text-base font-medium">Hide in App Switcher</Text>
              <Text className="text-text-tertiary text-xs mt-1">
                Blur the app preview when switching apps
              </Text>
            </View>
            <Switch
              value={hideInSwitcher}
              onValueChange={setHideInSwitcher}
              trackColor={{ false: "#3a3a3c", true: "#34c759" }}
              thumbColor="#ffffff"
            />
          </View>
        </Card>

        <Card>
          <Text className="text-white text-base font-semibold mb-3">Hidden Sections</Text>
          <Text className="text-text-tertiary text-xs mb-3">
            These sections require re-authentication and are excluded from unencrypted exports.
          </Text>
          {hiddenSections.map((section) => (
            <View key={section} className="flex-row items-center justify-between py-2 border-b border-border last:border-b-0">
              <Text className="text-white">{section.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}</Text>
              <Switch
                value={true}
                onValueChange={() => toggleHiddenSection(section)}
                trackColor={{ false: "#3a3a3c", true: "#34c759" }}
                thumbColor="#ffffff"
              />
            </View>
          ))}
        </Card>

        <TouchableOpacity
          onPress={lock}
          className="mt-6 bg-danger rounded-xl py-4 items-center active:bg-red-700"
        >
          <Text className="text-white text-base font-semibold">Lock App Now</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}
