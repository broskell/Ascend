import type { Config } from "tailwindcss";

export default {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  darkMode: "class",
  theme: {
    extend: {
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
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
      fontSize: {
        xs: ["12px", { lineHeight: "16px", letterSpacing: "0.01em" }],
        sm: ["14px", { lineHeight: "20px", letterSpacing: "0.005em" }],
        base: ["16px", { lineHeight: "24px", letterSpacing: "0em" }],
        lg: ["18px", { lineHeight: "26px", letterSpacing: "-0.005em" }],
        xl: ["20px", { lineHeight: "28px", letterSpacing: "-0.01em" }],
        "2xl": ["24px", { lineHeight: "32px", letterSpacing: "-0.015em" }],
        "3xl": ["32px", { lineHeight: "40px", letterSpacing: "-0.02em" }],
        "4xl": ["40px", { lineHeight: "48px", letterSpacing: "-0.025em" }],
      },
      spacing: {
        0: "0px",
        1: "4px",
        2: "8px",
        3: "12px",
        4: "16px",
        5: "20px",
        6: "24px",
        8: "32px",
        10: "40px",
        12: "48px",
        16: "64px",
        20: "80px",
      },
      borderRadius: {
        sm: "8px",
        DEFAULT: "12px",
        md: "14px",
        lg: "18px",
        xl: "24px",
        "2xl": "32px",
        full: "9999px",
      },
    },
  },
} satisfies Config;
