import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    container: {
      center: true,
      padding: { DEFAULT: "1rem", lg: "2rem" },
      screens: { "2xl": "1280px" },
    },
    extend: {
      colors: {
        brand: {
          50: "#E6F7EE",
          100: "#C2EAD2",
          200: "#8AD4A6",
          300: "#52BE7A",
          400: "#2BAE63",
          500: "#00A859",
          600: "#008448",
          700: "#005C36",
          800: "#003F25",
          900: "#002616",
        },
        accent: {
          DEFAULT: "#F5A623",
          dark: "#C8841A",
        },
        ink: {
          DEFAULT: "#0F172A",
          mute: "#64748B",
        },
        soft: "#F8FAFC",
      },
      fontFamily: {
        sans: ["var(--font-be-vietnam-pro)", "system-ui", "sans-serif"],
      },
      borderRadius: {
        DEFAULT: "0.75rem",
      },
    },
  },
  plugins: [],
};

export default config;
