/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: "#090909",
          950: "#050505",
          900: "#0D0D0D",
          800: "#141414",
          700: "#1C1C1C",
          600: "#262626",
        },
        cream: {
          DEFAULT: "#D4BEA2",
          light: "#EDE0CC",
          dark: "#958068",
        },
        bone: "#F7F1E7",
        mist: "#B6AA9B",
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', "Georgia", "'Times New Roman'", "serif"],
        sans: ['"Inter"', "'Helvetica Neue'", "Arial", "system-ui", "sans-serif"],
      },
      letterSpacing: {
        luxe: "0.28em",
      },
      maxWidth: {
        "8xl": "88rem",
      },
      transitionTimingFunction: {
        silk: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
    },
  },
  plugins: [],
};
