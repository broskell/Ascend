import React, { useState } from "react";
import { View, Text, ScrollView, TouchableOpacity, Switch, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Card } from "@/shared/ui/Card";
import { Button } from "@/shared/ui/Button";
import { shareBackup } from "@/shared/hooks/useBackup";
import { useUIStore } from "@/stores/ui-store";
import { usePrivacyStore } from "@/stores/privacy-store";
import * as FileSystem from "expo-file-system";
import * as Sharing from "expo-sharing";

export default function SettingsScreen() {
  const [exporting, setExporting] = useState(false);
  const theme = useUIStore(s => s.theme);

  const handleExport = async () => {
    setExporting(true);
    try {
      await shareBackup();
    } catch {
      Alert.alert("Export Failed", "Could not create backup.");
    } finally {
      setExporting(false);
    }
  };

  const handleReset = () => {
    Alert.alert(
      "Reset All Data",
      "This will permanently delete all your data including workouts, meals, sleep logs, habits, tasks, and journals. This cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Reset Everything",
          style: "destructive",
          onPress: async () => {
            try {
              const dbPath = `${FileSystem.documentDirectory}SQLite/ascend.db`;
              await FileSystem.deleteAsync(dbPath, { idempotent: true });
              Alert.alert("Reset Complete", "All data cleared. Restart the app to begin fresh.");
            } catch (e) {
              Alert.alert("Error", "Could not reset database.");
            }
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-black" edges={["top"]}>
      <View className="flex-row items-center px-5 pt-2 pb-4">
        <TouchableOpacity onPress={() => router.back()} className="mr-4">
          <Text className="text-accent text-sm">← Back</Text>
        </TouchableOpacity>
        <Text className="text-white text-3xl font-bold tracking-tight">Settings</Text>
      </View>

      <ScrollView className="flex-1 px-5" contentContainerStyle={{ paddingBottom: 32 }}>
        {/* Profile */}
        <Text className="text-text-tertiary text-xs uppercase tracking-wide mb-2 px-1">Profile</Text>
        <Card className="mb-4">
          <TouchableOpacity onPress={() => router.push("/(onboarding)")} className="py-2">
            <Text className="text-white text-sm">Edit Profile & Goals →</Text>
          </TouchableOpacity>
        </Card>

        {/* Appearance */}
        <Text className="text-text-tertiary text-xs uppercase tracking-wide mb-2 px-1">Appearance</Text>
        <Card className="mb-4">
          <View className="py-2">
            <Text className="text-white text-sm">{theme === "dark" ? "🌙 Dark Mode" : "☀️ Light Mode"}</Text>
            <Text className="text-text-tertiary text-xs mt-1">Dark mode is the default theme</Text>
          </View>
        </Card>

        {/* Notifications */}
        <Text className="text-text-tertiary text-xs uppercase tracking-wide mb-2 px-1">Notifications</Text>
        <Card className="mb-4">
          <View className="gap-2">
            <View className="flex-row justify-between items-center py-2">
              <Text className="text-white text-sm">Workout Reminders</Text>
              <Switch trackColor={{ false: "#3a3a3c", true: "#34c759" }} thumbColor="#fff" value={true} />
            </View>
            <View className="flex-row justify-between items-center py-2">
              <Text className="text-white text-sm">Meal Reminders</Text>
              <Switch trackColor={{ false: "#3a3a3c", true: "#34c759" }} thumbColor="#fff" value={true} />
            </View>
            <View className="flex-row justify-between items-center py-2">
              <Text className="text-white text-sm">Smart Notifications</Text>
              <Switch trackColor={{ false: "#3a3a3c", true: "#34c759" }} thumbColor="#fff" value={true} />
            </View>
          </View>
        </Card>

        {/* Data */}
        <Text className="text-text-tertiary text-xs uppercase tracking-wide mb-2 px-1">Data</Text>
        <Card className="mb-4">
          <View className="gap-2">
            <TouchableOpacity onPress={() => router.push("/(stacks)/backup")} className="py-2">
              <Text className="text-white text-sm">Backup & Export →</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => router.push("/(stacks)/privacy")} className="py-2">
              <Text className="text-white text-sm">Privacy Settings →</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => router.push("/(stacks)/flags")} className="py-2">
              <Text className="text-white text-sm">Feature Flags →</Text>
            </TouchableOpacity>
          </View>
        </Card>

        {/* Quick Actions */}
        <Text className="text-text-tertiary text-xs uppercase tracking-wide mb-2 px-1">Quick Actions</Text>
        <Card className="mb-4">
          <View className="gap-3">
            <Button label="Export Database" variant="secondary" size="sm" onPress={handleExport} loading={exporting} />
            <Button label="Reset All Data" variant="danger" size="sm" onPress={handleReset} />
          </View>
        </Card>

        {/* About */}
        <Text className="text-text-tertiary text-xs uppercase tracking-wide mb-2 px-1">About</Text>
        <Card>
          <View className="py-2 gap-1">
            <Text className="text-white text-sm">Ascend v1.0.0</Text>
            <Text className="text-text-tertiary text-xs">Your Personal AI Life OS</Text>
            <Text className="text-text-tertiary text-xs mt-2">Built with Expo • React Native • Drizzle ORM</Text>
            <Text className="text-text-tertiary text-xs">All data stored locally and encrypted</Text>
          </View>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}
