/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        aerospace: {
          deep: '#060913',
          surface: '#0b1120',
          card: 'rgba(14, 23, 42, 0.78)',
          cardHover: 'rgba(20, 33, 61, 0.88)',
          borderSubtle: 'rgba(255, 255, 255, 0.08)',
          borderGlow: 'rgba(0, 240, 255, 0.28)',
          cyan: '#00f0ff',
          amber: '#ff9f1c',
          emerald: '#00f5a0',
          ruby: '#ff3366',
          moon: '#a5b4fc'
        }
      },
      fontFamily: {
        display: ['"Chakra Petch"', 'sans-serif'],
        sans: ['Inter', 'sans-serif'],
        mono: ['"Space Mono"', 'monospace']
      }
    },
  },
  plugins: [],
}
