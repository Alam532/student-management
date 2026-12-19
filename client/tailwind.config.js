/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eef4ff',
          100: '#dce8ff',
          500: '#3867d6',
          600: '#2c56bd',
          700: '#24469b'
        }
      }
    }
  },
  plugins: []
};
