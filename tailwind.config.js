/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Mapping 'primary' to a Red scale (based on user's Brand Red #B71C1C) for red-dominant theme
        primary: {
          50: '#fef2f2',
          100: '#fee2e2',
          200: '#fecaca',
          300: '#fca5a5',
          400: '#f87171',
          500: '#ef4444',
          600: '#dc2626',
          700: '#b91c1c', // Close to Brand Red #B71C1C
          800: '#991b1b',
          900: '#7f1d1d',
          950: '#450a0a', // Deep Dark Red for Sidebar
        },
        // Mapping 'secondary' to the Gold scale (User's Gold #D4AF37)
        secondary: {
          50: '#fbf8e8',
          100: '#f6efc9',
          200: '#edde99',
          300: '#e3c866',
          400: '#d4af37', // User's Gold
          500: '#b5922b',
          600: '#8f701e',
          700: '#6b5116',
          800: '#4d3912',
          900: '#33250e',
          950: '#1c1306',
        },
        // Custom palette from user request
        brand: {
          black: '#000000',
          white: '#FFFFFF',
          gold: '#D4AF37',
          pearl: '#F2E9E1',
          ivory: '#FFFFF0',
          green: '#2E7D32',
          silver: '#C0C0C0',
          grey: '#777777',
          red: '#B71C1C',
          blue: '#1E3A8A',
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        serif: ['Merriweather', 'serif'], // Added for the emblem/tagline
      }
    },
  },
  plugins: [],
}
