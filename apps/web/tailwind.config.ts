import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        bg: "#EDEBE6",
        canvas: "#FBFAF7",
        bone: "#F4F2ED",
        ink: "#111111",
        inkHover: "#2A2A2A",
        accent: "#FFE500",
        muted: "#5F5B54",
        mutedAlt: "#625E57",
        bodyDark: "#3C3A36",
        stone: "#D8D3CA",
        line: "#E6E2DA",
        rowLine: "#ECE8E1",
        openGreen: "#1F9D55",
      },
      fontFamily: {
        sans: ["var(--font-poppins)", "Arial", "sans-serif"],
        display: ["var(--font-poppins)", "Arial", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
