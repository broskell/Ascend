import { useEffect, useState } from "react";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { View, ActivityIndicator, Text } from "react-native";
import { useDatabase } from "@/shared/hooks/useDatabase";
import { useUIStore } from "@/stores/ui-store";
import { usePrivacyStore } from "@/stores/privacy-store";
import { registerAllJobs, jobScheduler } from "@/engine/jobs/job-registry";
import { initDatabase } from "@/db/init";
import { seedData } from "@/db/seed";

export default function RootLayout() {
  const [dbReady, setDbReady] = useState(false);
  const [dbError, setDbError] = useState<Error | null>(null);
  const isLocked = usePrivacyStore((s) => s.isLocked);
  const theme = useUIStore((s) => s.theme);

  useEffect(() => {
    initDatabase()
      .then(async () => {
        await seedData();
        setDbReady(true);
        registerAllJobs();
        jobScheduler.start();
      })
      .catch((e) => setDbError(e instanceof Error ? e : new Error(String(e))));
    return () => jobScheduler.stop();
  }, []);

  if (!dbReady) {
    return (
      <View className="flex-1 items-center justify-center bg-black">
        <ActivityIndicator size="large" color="#fff" />
        <Text className="text-text-secondary mt-4 text-sm">Loading Ascend...</Text>
      </View>
    );
  }

  if (dbError) {
    return (
      <View className="flex-1 items-center justify-center bg-black px-8">
        <Text className="text-danger text-lg font-semibold mb-2">Database Error</Text>
        <Text className="text-text-secondary text-sm text-center">{dbError.message}</Text>
      </View>
    );
  }

  return (
    <>
      <StatusBar style={theme === "dark" ? "light" : "dark"} />
      <Stack screenOptions={{ headerShown: false, animation: "fade", contentStyle: { backgroundColor: "#000" } }}>
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(app)" />
        <Stack.Screen name="(onboarding)" options={{ presentation: "modal" }} />
      </Stack>
    </>
  );
}
