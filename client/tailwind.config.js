/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        cream: { 50: "#FDFBF7", 100: "#FAF7F2", 200: "#F2EDE4" },
        taupe: {
          50: "#F6F3EF",
          100: "#E8E0D5",
          200: "#D4C7B5",
          300: "#B8A88F",
          400: "#9C8B7A",
          500: "#7E6F5E",
          600: "#635547",
          700: "#4A3F34",
          800: "#332B23",
          900: "#1F1A15",
        },
        blush: { 100: "#F5E6E6", 200: "#E8C9C9", 300: "#D4A5A5", 400: "#C08A8A", 500: "#A66E6E" },
        gold: { 400: "#C9A867", 500: "#B8975B", 600: "#9C7E47" },
        ink: "#2C2420",
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', "Georgia", "serif"],
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
