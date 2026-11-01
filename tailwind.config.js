/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        dark: '#0f172a',
        darker: '#020617',
        primary: '#6366f1',
        secondary: '#a855f7',
        accent: '#22d3ee',
      }
    },
  },
  plugins: [],
}
