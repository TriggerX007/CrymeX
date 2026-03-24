/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        teal: '#00e5c8',
        red: '#ff5c7a',
        orange: '#ffaa44',
        navy: '#0d1a3a',
        text: '#ffffff',
        subtext: 'rgba(255,255,255,0.5)',
        glass: 'rgba(255,255,255,0.07)'
      },
      fontFamily: {
        sans: ['"DM Sans"', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
