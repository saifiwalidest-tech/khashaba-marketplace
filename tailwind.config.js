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
        khashaba: {
          darkGreen: '#173F35',
          forest: '#173F35',
          green: '#4C956C',
          lightGreen: '#68B087',
          wood: '#BA824A',
          woodLight: '#D8A472',
          woodDark: '#8F5E2B',
          beige: '#F5F1E8',
          charcoal: '#252D2A',
          white: '#FFFFFF',
          sand: '#EAE3D2',
        }
      },
      fontFamily: {
        cairo: ['Cairo', 'Tajawal', 'sans-serif'],
        tajawal: ['Tajawal', 'Cairo', 'sans-serif'],
        inter: ['Inter', 'sans-serif']
      }
    },
  },
  plugins: [],
}
