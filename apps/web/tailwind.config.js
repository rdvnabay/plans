/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        bg: {
          DEFAULT: "#0f0f10",
          secondary: "#18181b",
          tertiary: "#1f1f23",
        },
        border: "#2a2a30",
        primary: "#6366f1",
      },
    },
  },
  plugins: [],
};
