/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f0fdf4',
          100: '#dcfce7',
          500: '#10a37f', // ChatGPT Emerald / Siri Cyan gradient
          600: '#0e906f',
          700: '#0b7258',
        },
        siri: {
          blue: '#2997ff',
          purple: '#af52de',
          pink: '#ff2d55',
          cyan: '#5ac8fa',
          glow: 'rgba(90, 200, 250, 0.4)'
        },
        dark: {
          bg: '#0d0d0d',
          surface: '#171717',
          card: '#212121',
          border: '#2f2f2f',
          text: '#ececec',
          muted: '#8e8ea0',
        }
      },
      fontFamily: {
        sans: [
          'Inter',
          '-apple-system',
          'BlinkMacSystemFont',
          'Segoe UI',
          'Roboto',
          'sans-serif',
        ],
        mono: ['JetBrains Mono', 'Fira Code', 'Consolas', 'monospace'],
      },
      animation: {
        'pulse-subtle': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'spin-slow': 'spin 8s linear infinite',
        'bounce-soft': 'bounce 1.5s infinite',
        'glow': 'glow 2.5s ease-in-out infinite alternate',
      },
      keyframes: {
        glow: {
          '0%': { filter: 'drop-shadow(0 0 15px rgba(41, 151, 255, 0.4))' },
          '100%': { filter: 'drop-shadow(0 0 35px rgba(175, 82, 222, 0.7))' },
        }
      }
    },
  },
  plugins: [],
}
