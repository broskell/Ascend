import React, { useState } from "react";
import { View, Text, ScrollView, TouchableOpacity, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Card } from "@/shared/ui/Card";
import { Button } from "@/shared/ui/Button";
import { shareBackup } from "@/shared/hooks/useBackup";

export default function BackupScreen() {
  const [exporting, setExporting] = useState(false);

  const handleExport = async () => {
    setExporting(true);
    try {
      await shareBackup();
    } catch {
      Alert.alert("Export Failed", "Could not create backup. Please try again.");
    } finally {
      setExporting(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-black" edges={["top"]}>
      <View className="flex-row items-center px-5 pt-2 pb-4">
        <TouchableOpacity onPress={() => router.back()} className="mr-4">
          <Text className="text-accent text-base">← Back</Text>
        </TouchableOpacity>
        <Text className="text-white text-3xl font-bold tracking-tight">Backup</Text>
      </View>

      <ScrollView className="flex-1 px-5" contentContainerStyle={{ paddingBottom: 32 }}>
        <Card className="mb-4">
          <Text className="text-white text-lg font-semibold mb-4">Export Database</Text>
          <Text className="text-text-secondary text-sm mb-4">
            Your data is stored locally and encrypted. Export a backup to keep it safe. All sensitive fields are encrypted in the export.
          </Text>
          <Button
            label={exporting ? "Exporting..." : "Export Backup"}
            onPress={handleExport}
            loading={exporting}
          />
        </Card>

        <Card>
          <Text className="text-white text-lg font-semibold mb-2">Auto Backup</Text>
          <Text className="text-text-secondary text-sm mb-4">
            Automatic backups run daily at 3am and are stored securely on your device. You can also manually export anytime.
          </Text>
          <Text className="text-text-tertiary text-xs">Auto-backup status: Enabled • Daily at 3am</Text>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}
