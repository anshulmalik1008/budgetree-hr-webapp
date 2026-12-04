/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['"Inter Variable"', 'Inter', 'system-ui', 'sans-serif'] },
      colors: {
        brand: { 50: '#ECFDF5', 100: '#E7F5EE', 200: '#BFE8D3', 300: '#86D4AE', 400: '#34B385', 500: '#0DA678', 600: '#059669', 700: '#047857', 800: '#065F46', 900: '#064E3B' },
        ink: 'rgb(var(--ink) / <alpha-value>)', body: 'rgb(var(--body) / <alpha-value>)', muted: 'rgb(var(--muted) / <alpha-value>)', line: 'rgb(var(--line) / <alpha-value>)', line2: 'rgb(var(--line2) / <alpha-value>)', canvas: 'rgb(var(--canvas) / <alpha-value>)', soft: 'rgb(var(--soft) / <alpha-value>)', surface: 'rgb(var(--surface) / <alpha-value>)', deep: 'rgb(var(--deep) / <alpha-value>)', gold: { DEFAULT: 'rgb(var(--gold) / <alpha-value>)', soft: 'rgb(var(--gold-soft) / <alpha-value>)' }, coral: '#F0866A',
      },
      boxShadow: {
        card: 'var(--shadow-card)',
        pop: 'var(--shadow-pop)',
        glow: '0 8px 24px rgba(4,120,87,.28)',
      },
      backgroundImage: {
        brand: 'linear-gradient(135deg,#065F46 0%,#047857 55%,#0DA678 100%)',
        mesh: 'radial-gradient(at 20% 10%, rgba(13,166,120,.18) 0, transparent 50%), radial-gradient(at 80% 0%, rgba(4,120,87,.14) 0, transparent 45%)',
      },
      keyframes: {
        shimmer: { '0%': { backgroundPosition: '-400px 0' }, '100%': { backgroundPosition: '400px 0' } },
        floaty: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-6px)' } },
        pulsering: { '0%': { boxShadow: '0 0 0 0 rgba(13,166,120,.5)' }, '100%': { boxShadow: '0 0 0 14px rgba(13,166,120,0)' } },
      },
      animation: { shimmer: 'shimmer 1.4s linear infinite', floaty: 'floaty 4s ease-in-out infinite', pulsering: 'pulsering 1.6s ease-out infinite' },
    },
  },
  plugins: [],
};
