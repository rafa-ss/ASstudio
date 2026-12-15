/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: "rgb(var(--theme-ink) / <alpha-value>)",
          950: "rgb(var(--theme-ink-950) / <alpha-value>)",
          900: "rgb(var(--theme-ink-900) / <alpha-value>)",
          800: "rgb(var(--theme-ink-800) / <alpha-value>)",
          700: "rgb(var(--theme-ink-700) / <alpha-value>)",
          600: "rgb(var(--theme-ink-600) / <alpha-value>)",
        },
        cream: {
          DEFAULT: "rgb(var(--theme-cream) / <alpha-value>)",
          light: "rgb(var(--theme-cream-light) / <alpha-value>)",
          dark: "rgb(var(--theme-cream-dark) / <alpha-value>)",
        },
        bone: "rgb(var(--theme-bone) / <alpha-value>)",
        mist: "rgb(var(--theme-mist) / <alpha-value>)",
        onAccent: "rgb(var(--theme-on-accent) / <alpha-value>)",
      },
      fontFamily: {
        display: ["var(--theme-font-display)"],
        sans: ["var(--theme-font-body)"],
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
