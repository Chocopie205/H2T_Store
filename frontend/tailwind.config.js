/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./*.html",
    "./pages/**/*.html",
    "./js/**/*.js",
    "./js/**/**/*.js",
    "!./node_modules/**",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: '#1A1A1A', // Sumi Ink Black
          light: '#2E2E2E',
          deep: '#111111',
        },
        washi: {
          DEFAULT: '#F7F7F5', // Washi Chalk / Off-white
          light: '#FAFAF9',
          dark: '#EFEFEA',
        },
        sand: {
          DEFAULT: '#9E8A78', // Warm Sand / Taupe
          light: '#B8A696',
          dark: '#847160',
        },
        stone: {
          DEFAULT: '#767676', // Muted Stone
          light: '#A3A3A3',
          dark: '#525252',
        },
        subtle: '#EAEAEA', // Subtle Border
        crimson: '#E60012', // Iconic Brand Red
      },
      fontFamily: {
        sans: ['"Inter"', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        editorial: ['"Cormorant Garamond"', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [],
};
