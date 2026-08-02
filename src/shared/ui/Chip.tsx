import React from "react";
import { View, Text, TouchableOpacity } from "react-native";

interface ChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  color?: string;
}

export function Chip({ label, selected = false, onPress, color }: ChipProps) {
  const bgClass = selected
    ? color
      ? ""
      : "bg-accent-subtle border-accent/30"
    : "bg-surface-secondary border-border";
  const textClass = selected ? (color ? "" : "text-accent") : "text-text-secondary";

  return (
    <TouchableOpacity
      onPress={onPress}
      className={`px-3 py-1.5 rounded-full border ${bgClass}`}
      style={color ? { backgroundColor: selected ? `${color}20` : undefined, borderColor: selected ? color : undefined } : undefined}
      activeOpacity={0.7}
    >
      <Text className={`text-sm font-medium ${textClass}`} style={color ? { color: selected ? color : undefined } : undefined}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}
