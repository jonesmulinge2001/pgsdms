/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{html,ts}"],
  theme: {
    extend: {
      colors: {
        cu: {
          50: '#E6F0ED',
          100: '#C0D9D1',
          300: '#5FA491',
          500: '#0F6E56', 
          700: '#0B5843',
          900: '#073B2D',
        },
      },
    },
  },
  plugins: [],
};