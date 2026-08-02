import { Platform } from "react-native";

export const typography = {
  fontFamily: {
    regular: Platform.select({
      ios: "Inter",
      android: "Inter-Regular",
      default: "Inter",
    }),
    medium: Platform.select({
      ios: "Inter-Medium",
      android: "Inter-Medium",
      default: "Inter-Medium",
    }),
    semibold: Platform.select({
      ios: "Inter-SemiBold",
      android: "Inter-SemiBold",
      default: "Inter-SemiBold",
    }),
    bold: Platform.select({
      ios: "Inter-Bold",
      android: "Inter-Bold",
      default: "Inter-Bold",
    }),
    mono: Platform.select({
      ios: "JetBrains Mono",
      android: "JetBrainsMono-Regular",
      default: "JetBrains Mono",
    }),
  },
  scale: {
    xs: { fontSize: 12, lineHeight: 16, letterSpacing: 0.01 },
    sm: { fontSize: 14, lineHeight: 20, letterSpacing: 0.005 },
    base: { fontSize: 16, lineHeight: 24, letterSpacing: 0 },
    lg: { fontSize: 18, lineHeight: 26, letterSpacing: -0.005 },
    xl: { fontSize: 20, lineHeight: 28, letterSpacing: -0.01 },
    "2xl": { fontSize: 24, lineHeight: 32, letterSpacing: -0.015 },
    "3xl": { fontSize: 32, lineHeight: 40, letterSpacing: -0.02 },
    "4xl": { fontSize: 40, lineHeight: 48, letterSpacing: -0.025 },
  },
} as const;

export type TypographyScale = keyof typeof typography.scale;
