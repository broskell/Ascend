import { useEffect, useCallback } from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { router } from "expo-router";
import * as LocalAuthentication from "expo-local-authentication";
import { usePrivacyStore } from "@/stores/privacy-store";

export default function AuthScreen() {
  const unlock = usePrivacyStore((s) => s.unlock);

  const authenticate = useCallback(async () => {
    try {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();

      if (hasHardware && isEnrolled) {
        const result = await LocalAuthentication.authenticateAsync({
          promptMessage: "Unlock Ascend",
          fallbackLabel: "Enter PIN",
          disableDeviceFallback: false,
        });
        if (result.success) {
          unlock();
          router.replace("/(app)/(tabs)");
        }
      } else {
        // No biometrics available — use PIN fallback
        // For now, bypass
        unlock();
        router.replace("/(app)/(tabs)");
      }
    } catch {
      // Fallback: allow entry
      unlock();
      router.replace("/(app)/(tabs)");
    }
  }, [unlock]);

  useEffect(() => {
    authenticate();
  }, [authenticate]);

  return (
    <View className="flex-1 items-center justify-center bg-black px-8">
      <Text className="text-white text-4xl font-bold mb-2 tracking-tight">Ascend</Text>
      <Text className="text-text-secondary text-sm mb-12">Your Personal AI Life OS</Text>
      <TouchableOpacity
        onPress={authenticate}
        className="bg-white px-8 py-3 rounded-xl active:bg-gray-200"
      >
        <Text className="text-black text-lg font-semibold">Unlock</Text>
      </TouchableOpacity>
    </View>
  );
}
