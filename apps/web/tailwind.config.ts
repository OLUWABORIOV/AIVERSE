import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        obsidian: "#070B14",
        obsidianElevated: "#0E1525",
        obsidianCard: "#121B2E",
        sovereign: "#0F4C5C",
        cyber: "#0D9488",
        cyanAccent: "#22D3EE",
        sand: "#F6F3EC",
        sandDeep: "#ECE6DA",
        parchment: "#FAF8F4",
        stoneLine: "#E2DCD0",
        espresso: "#11151E",
        terracotta: "#C86D3B",
        terracottaSoft: "#F5E6DC",
        ice: "#F8FAFC",
        ink: "#11151E",
      },
      fontFamily: {
        serif: ["var(--font-serif)", "Georgia", "serif"],
        display: ["var(--font-jakarta)", "system-ui", "sans-serif"],
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      boxShadow: {
        card: "0 2px 10px rgba(17, 21, 30, 0.05)",
        cardHover: "0 18px 40px rgba(15, 76, 92, 0.12)",
        atelier: "0 24px 60px rgba(7, 11, 20, 0.22)",
        glowCyan: "0 0 40px rgba(34, 211, 238, 0.16)",
      },
    },
  },
  plugins: [],
};

export default config;
