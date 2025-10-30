/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#F97316',
          50: '#fff7ed',
          100: '#ffedd5',
          500: '#f97316',
          600: '#ea580c',
          700: '#c2410c',
          900: '#7c2d12',
        },
        success: { DEFAULT: '#22c55e' },
        warning: { DEFAULT: '#eab308' },
        danger: { DEFAULT: '#ef4444' }
      },
    },
  },
  plugins: [],
}