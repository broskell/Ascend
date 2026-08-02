import React from "react";
import { TouchableOpacity, Text, ActivityIndicator, type TouchableOpacityProps } from "react-native";

interface ButtonProps extends TouchableOpacityProps {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  label: string;
}

export function Button({ variant = "primary", size = "md", loading, label, className, disabled, ...props }: ButtonProps) {
  const baseClasses = "items-center justify-center rounded-lg";
  const variantClasses = {
    primary: "bg-white active:bg-gray-200",
    secondary: "bg-surface-secondary border border-border active:bg-surface-tertiary",
    ghost: "bg-transparent active:bg-white/5",
    danger: "bg-danger active:bg-red-700",
  };
  const sizeClasses = {
    sm: "h-9 px-3",
    md: "h-11 px-5",
    lg: "h-14 px-6",
  };
  const textVariantClasses = {
    primary: "text-black font-semibold",
    secondary: "text-text-primary font-semibold",
    ghost: "text-text-secondary font-medium",
    danger: "text-white font-semibold",
  };
  const textSizeClasses = {
    sm: "text-sm",
    md: "text-base",
    lg: "text-lg",
  };
  const disabledClass = disabled || loading ? "opacity-50" : "";

  return (
    <TouchableOpacity
      className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${disabledClass} ${className ?? ""}`}
      disabled={disabled || loading}
      activeOpacity={0.7}
      {...props}
    >
      {loading ? (
        <ActivityIndicator color={variant === "primary" ? "#000" : "#fff"} size="small" />
      ) : (
        <Text className={`${textVariantClasses[variant]} ${textSizeClasses[size]}`}>{label}</Text>
      )}
    </TouchableOpacity>
  );
}
