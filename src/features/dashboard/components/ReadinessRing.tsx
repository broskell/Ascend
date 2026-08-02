import React from "react";
import { View, Text } from "react-native";
import { ProgressRing } from "@/shared/ui/ProgressRing";

interface ReadinessRingProps {
  score: number;
  color: "green" | "yellow" | "red";
}

const COLOR_MAP = {
  green: "#34c759",
  yellow: "#ff9f0a",
  red: "#ff453a",
};

export function ReadinessRing({ score, color }: ReadinessRingProps) {
  return (
    <View className="items-center">
      <ProgressRing
        progress={score}
        value={String(score)}
        unit="Ready"
        color={COLOR_MAP[color]}
        size={140}
        strokeWidth={10}
      />
    </View>
  );
}
