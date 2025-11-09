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
        dark: {
          bg: '#0f172a',
          surface: '#1e293b',
          surfaceHover: '#334155',
          border: '#334155',
          text: '#f1f5f9',
          textSecondary: '#cbd5e1',
          accent: '#8b5cf6',
          accentHover: '#7c3aed',
        }
      }
    },
  },
  plugins: [],
}
