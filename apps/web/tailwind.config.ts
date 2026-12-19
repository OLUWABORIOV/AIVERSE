import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        cobalt: "#12339C",
        navy: "#0A1D5C",
        cyanBrand: "#45B8EC",
        amberBrand: "#E59819",
        iceTint: "#E6F6FD",
        bg: "#F4F7FC",
        canvas: "#FFFFFF",
        bone: "#E6F6FD",
        ink: "#0B1533",
        inkHover: "#0A1D5C",
        accent: "#E59819",
        muted: "#4A5A82",
        mutedAlt: "#3B4B75",
        bodyDark: "#243259",
        stone: "#D9E2F2",
        line: "#E2E9F6",
        rowLine: "#EDF2FA",
        openGreen: "#047857",
      },
      fontFamily: {
        sans: ["var(--font-plus-jakarta)", "var(--font-poppins)", "Arial", "sans-serif"],
        display: ["var(--font-plus-jakarta)", "var(--font-poppins)", "Arial", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
