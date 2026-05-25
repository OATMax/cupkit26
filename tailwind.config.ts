import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/app/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
    "./src/lib/**/*.{ts,tsx}",
    "./src/data/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // World Cup 2026 palette (original, non-FIFA)
        ink: "#0a0a0a",
        paper: "#F7F7F7",
        pitch: {
          DEFAULT: "#0a4d2a",
          deep: "#063a1f",
          light: "#16703f",
        },
        kit: {
          red: "#c8102e",
          deep: "#9a0c23",
        },
        gold: {
          DEFAULT: "#d4af37",
          deep: "#a8862a",
        },
        smoke: "#141414",
        chalk: "#e6e6e6",
        ash: "#8a8a8a",
      },
      fontFamily: {
        display: ["var(--font-anton)", "Impact", "Helvetica Neue Condensed Black", "sans-serif"],
        body: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      fontSize: {
        "display-xl": ["clamp(56px, 9vw, 152px)", { lineHeight: "0.88", letterSpacing: "-0.02em" }],
        "display-lg": ["clamp(44px, 6.5vw, 104px)", { lineHeight: "0.92", letterSpacing: "-0.01em" }],
        "display-md": ["clamp(32px, 4.5vw, 64px)", { lineHeight: "0.95", letterSpacing: "0" }],
      },
      borderRadius: {
        chip: "8px",
        card: "16px",
        pill: "9999px",
      },
      boxShadow: {
        card: "0 8px 28px rgba(0,0,0,0.35)",
        kit: "0 0 0 1px rgba(212,175,55,0.35), 0 12px 36px rgba(0,0,0,0.55)",
      },
    },
  },
  plugins: [],
};
export default config;
