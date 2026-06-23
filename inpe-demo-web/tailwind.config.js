/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: "#1E3A8A",
          light: "#3B82F6",
        },
        gold: {
          DEFAULT: "#F59E0B",
        },
        darkbg: "#0F172A",
        textprimary: "#F8FAFC",
        textsecondary: "#94A3B8",
        successc: "#10B981",
        warningc: "#F59E0B",
        errorc: "#EF4444",
        infoc: "#3B82F6",
      },
    },
  },
  plugins: [],
};