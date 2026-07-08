import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#1E2422",
        paper: "#F7F5F0",
        panel: "#FFFFFF",
        sage: {
          100: "#EEF1EC",
          200: "#DAE0DA",
          300: "#B9C4B7",
        },
        clinic: {
          50: "#eefff1",
          100: "#0c6f27",
          300: "#b4fec6",
          500: "#0c6f27",
          600: "#0c5b23",
          900: "#002e0e",
        },
        flag: {
          50: "#FBEEE9",
          400: "#E08A5E",
          600: "#B85A30",
          900: "#5A2A15",
        },
      },
      fontFamily: {
        display: ["Fraunces", "serif"],
        sans: ["Inter", "sans-serif"],
        mono: ["IBM Plex Mono", "monospace"],
      },
      borderRadius: {
        card: "14px",
      },
    },
  },
  plugins: [],
};
export default config;
