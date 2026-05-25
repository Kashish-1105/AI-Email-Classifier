/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#6366f1', // Sleek Indigo/Purple
          dark: '#4f46e5',
          light: '#818cf8',
        },
        accent: {
          DEFAULT: '#14b8a6', // Refreshing Teal
          dark: '#0d9488',
          light: '#2dd4bf',
        },
        bgMain: '#f8fafc',    // Modern Soft Background Slate
        cardWhite: '#ffffff', // Card pure white
      },
      fontFamily: {
        sans: ['Inter', 'Outfit', 'sans-serif'],
      },
      boxShadow: {
        premium: '0 4px 20px -2px rgba(99, 102, 241, 0.05), 0 2px 12px -4px rgba(20, 184, 166, 0.05)',
        card: '0 1px 3px 0 rgba(0, 0, 0, 0.05), 0 1px 2px -1px rgba(0, 0, 0, 0.05)',
      }
    },
  },
  plugins: [],
}
