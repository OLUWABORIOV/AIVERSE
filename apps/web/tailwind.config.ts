import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        obsidian: "#0B1120",
        sovereign: "#0F4C5C",
        cyber: "#0D9488",
        cyanAccent: "#06B6D4",
        ice: "#F8FAFC",
        ink: "#0F172A",
      },
      fontFamily: {
        display: ["var(--font-jakarta)", "system-ui", "sans-serif"],
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      boxShadow: {
        card: "0 2px 8px rgba(15, 23, 42, 0.06)",
        cardHover: "0 14px 32px rgba(15, 76, 92, 0.12)",
      },
    },
  },
  plugins: [],
};
export default config;
