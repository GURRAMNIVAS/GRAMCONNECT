/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        forest: '#123D2E',
        emerald: '#16A36A',
        mint: '#DDF5E8',
        offwhite: '#F7FAF7',
        darktext: '#172B24',
      }
    },
  },
  plugins: [],
}