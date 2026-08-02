export const tokens = {
  colors: {
    background: {
      DEFAULT: "#000000",
      secondary: "#0a0a0a",
      tertiary: "#141414",
      elevated: "#1a1a1a",
    },
    surface: {
      DEFAULT: "#1c1c1e",
      secondary: "#2c2c2e",
      tertiary: "#3a3a3c",
    },
    text: {
      primary: "#ffffff",
      secondary: "#a1a1a6",
      tertiary: "#636366",
      disabled: "#48484a",
    },
    accent: {
      DEFAULT: "#3b82f6",
      subtle: "rgba(59, 130, 246, 0.15)",
      muted: "rgba(59, 130, 246, 0.08)",
    },
    success: {
      DEFAULT: "#34c759",
      subtle: "rgba(52, 199, 89, 0.15)",
    },
    warning: {
      DEFAULT: "#ff9f0a",
      subtle: "rgba(255, 159, 10, 0.15)",
    },
    danger: {
      DEFAULT: "#ff453a",
      subtle: "rgba(255, 69, 58, 0.15)",
    },
    border: {
      DEFAULT: "rgba(255, 255, 255, 0.08)",
      strong: "rgba(255, 255, 255, 0.12)",
      subtle: "rgba(255, 255, 255, 0.05)",
    },
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    "2xl": 24,
    "3xl": 32,
    "4xl": 48,
  },
  radii: {
    sm: 8,
    md: 12,
    lg: 18,
    xl: 24,
    "2xl": 32,
    full: 9999,
  },
} as const;

export type ColorTokens = typeof tokens.colors;
export type SpacingTokens = typeof tokens.spacing;
