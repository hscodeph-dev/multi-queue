import type { Config } from "tailwindcss";
// Palette: Primary #2563EB, Secondary Blue #3B82F6, Accent Purple #7C3AED; white background; slate neutrals (#F8FAFC, #E2E8F0, #64748B, #0F172A).
// Brand colors stay CSS variables so a later phase can let the Super Admin change them.
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  darkMode: "class", // light by default; dark only when the visitor switches it on
  theme: {
    extend: {
      colors: {
        primary: "rgb(var(--primary) / <alpha-value>)", secondary: "rgb(var(--secondary) / <alpha-value>)",
        accent: "#7C3AED", surface: "#F8FAFC", ink: "#0F172A", success: "#10B981", warning: "#F59E0B", danger: "#EF4444",
      },
    },
  },
  plugins: [],
};
export default config;
