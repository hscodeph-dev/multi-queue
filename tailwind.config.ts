import type { Config } from "tailwindcss";
// Brand colors are CSS variables so Phase 15 can let the Super Admin change them.
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  darkMode: "media",
  theme: {
    extend: {
      colors: {
        primary: "rgb(var(--primary) / <alpha-value>)",
        secondary: "rgb(var(--secondary) / <alpha-value>)",
        surface: "#F8FAFC", ink: "#0F172A", success: "#10B981", warning: "#F59E0B", danger: "#EF4444",
      },
    },
  },
  plugins: [],
};
export default config;
