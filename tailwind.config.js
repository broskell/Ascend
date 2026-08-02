/** @type {import('tailwindcss').Config} */
module.exports = {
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
    },
  },
};
