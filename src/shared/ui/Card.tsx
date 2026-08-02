import React from "react";
import { View, type ViewProps } from "react-native";

interface CardProps extends ViewProps {
  variant?: "default" | "elevated" | "subtle";
  padded?: boolean;
}

export function Card({ variant = "default", padded = true, className, children, ...props }: CardProps) {
  const baseClasses = "rounded-xl border border-border";
  const variantClasses = {
    default: "bg-surface",
    elevated: "bg-background-elevated",
    subtle: "bg-background-secondary",
  };
  const paddingClass = padded ? "p-4" : "";

  return (
    <View className={`${baseClasses} ${variantClasses[variant]} ${paddingClass} ${className ?? ""}`} {...props}>
      {children}
    </View>
  );
}
