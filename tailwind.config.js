/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        theater: {
          950: '#101114',
          900: '#16181D',
          850: '#1E2027',
          800: '#24262E',
          750: '#2C2F38',
          700: '#343842',
          600: '#464A56',
        },
        ink: {
          primary: '#F6F1EA',
          secondary: '#D6D0C6',
          muted: '#9E998E',
          faint: '#6F6B62',
        },
        cinema: {
          red: '#E84A27',       // --riso-vermilion (Suppenstudios Plakatrot)
          'red-hover': '#D43D1C',
          'red-deep': '#B83214',
          velvet: '#2C1612',
          green: '#3D8B68',     // Gedaempftes Print-Pine
          'green-dim': '#2F7053',
          'green-dark': '#173327',
          gold: '#D4A359',      // Gedaempftes Messing / Ocker
          'gold-dark': '#B3843E',
          champagne: '#EED9B4',
          crimson: '#E84A27',
          amber: '#C98A3A',
          emerald: '#3D8B68',
        }
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
        serif: ['Newsreader', 'Georgia', 'serif'],
        sans: ['Plus Jakarta Sans', 'system-ui', 'sans-serif'],
        mono: ['Space Mono', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'fadeIn': 'fadeIn 0.25s ease-out',
        'slideUp': 'slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
        'zoomIn': 'zoomIn 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
        'filmStrip': 'filmStrip 24s linear infinite',
        'heartPop': 'heartPop 0.35s ease-out',
      },
      keyframes: {
        fadeIn: {
          from: { opacity: '0' },
          to:   { opacity: '1' },
        },
        slideUp: {
          from: { opacity: '0', transform: 'translateY(16px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
        zoomIn: {
          from: { opacity: '0', transform: 'scale(0.96)' },
          to:   { opacity: '1', transform: 'scale(1)' },
        },
        filmStrip: {
          '0%':   { transform: 'translateY(0)' },
          '100%': { transform: 'translateY(-50%)' },
        },
        heartPop: {
          '0%':   { transform: 'scale(1)' },
          '40%':  { transform: 'scale(1.4)' },
          '70%':  { transform: 'scale(0.92)' },
          '100%': { transform: 'scale(1)' },
        }
      }
    },
  },
  plugins: [],
}
