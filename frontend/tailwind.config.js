/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
<<<<<<< HEAD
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
=======
    "./src/**/*.{js,jsx,ts,tsx}",
    "./public/index.html"
  ],
  theme: {
    extend: {
      colors: {
        h2t: {
          dark: '#111111',
          softblack: '#1A1A1A',
          gold: '#111111', // Updated to pure black as per user design preference
          surface: '#FFFFFF',
          offwhite: '#F8F8F8',
          lightgray: '#F3F3F3',
          gray: '#737373',
          border: '#E5E5E5',
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        editorial: ['Inter', 'sans-serif']
      },
      borderRadius: {
        DEFAULT: '0px',
        none: '0px',
        sm: '0px',
        md: '0px',
        lg: '0px',
        full: '9999px'
      },
      letterSpacing: {
        editorial: '0.2em',
        widest: '0.25em',
        tightest: '-0.04em'
      },
      animation: {
        marquee: 'marquee 25s linear infinite',
        fadeIn: 'fadeIn 0.3s ease-in-out'
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' }
        },
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(-6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' }
        }
      }
    },
  },
  plugins: [],
}
>>>>>>> c6d6ec107404b3e37dfee78f48da1472539c70a3
