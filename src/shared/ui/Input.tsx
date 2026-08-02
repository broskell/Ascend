import React from "react";
import { TextInput, View, Text, type TextInputProps } from "react-native";

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
}

export function Input({ label, error, className, ...props }: InputProps) {
  return (
    <View className="mb-4">
      {label && <Text className="text-text-secondary text-sm mb-2 font-medium">{label}</Text>}
      <TextInput
        className={`bg-surface border border-border rounded-lg px-4 py-3 text-white text-base ${
          error ? "border-danger" : ""
        } ${className ?? ""}`}
        placeholderTextColor="#636366"
        {...props}
      />
      {error && <Text className="text-danger text-xs mt-1">{error}</Text>}
    </View>
  );
}
