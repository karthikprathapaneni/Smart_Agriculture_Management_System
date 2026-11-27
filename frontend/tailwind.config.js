/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        agri: {
          50: '#f2f9f1',
          100: '#e1f2df',
          500: '#2e7d32',
          600: '#256628',
          700: '#1e5220',
          800: '#1b431c',
          900: '#163717',
        }
      }
    },
  },
  plugins: [],
}
