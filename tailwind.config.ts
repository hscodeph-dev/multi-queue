import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  darkMode: "media",
  theme: {
    extend: {
      colors: {
        primary: "#2563EB", secondary: "#4F46E5", surface: "#F8FAFC",
        ink: "#0F172A", success: "#10B981", warning: "#F59E0B", danger: "#EF4444",
      },
      borderRadius: { xl: "1rem", "2xl": "1.5rem" },
    },
  },
  plugins: [],
};
export default config;
