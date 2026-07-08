/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        gov: {
          50: '#f0f7ff',
          100: '#e0effe',
          200: '#bbdffd',
          300: '#7cc3fb',
          400: '#34a5f7',
          500: '#0b8be7',
          600: '#006ec4',
          700: '#02579e',
          800: '#064b81',
          900: '#0b3f6c',
          950: '#072847',
        }
      }
    },
  },
  plugins: [],
}
