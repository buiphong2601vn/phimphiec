import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        abyss: '#0b1329',
        ocean: {
          200: '#bae6fd',
          300: '#7dd3fc',
          400: '#38bdf8',
          500: '#0ea5e9',
          600: '#0284c7',
          700: '#0369a1',
          800: '#075985',
        },
        accent: 'rgb(var(--accent-rgb) / <alpha-value>)',
      },
      fontFamily: {
        sans: [
          '"Plus Jakarta Sans"',
          'Inter',
          'system-ui',
          '-apple-system',
          'Segoe UI',
          'Roboto',
          'sans-serif',
        ],
      },
      boxShadow: {
        glass: 'inset 0 1px 0 0 rgba(255,255,255,0.22), 0 8px 32px rgba(2,6,23,0.45)',
        'glass-lg': 'inset 0 1px 0 0 rgba(255,255,255,0.28), 0 24px 64px rgba(2,6,23,0.6)',
        'glow-accent': '0 0 24px rgb(var(--accent-rgb) / 0.45)',
        'glow-accent-lg': '0 0 48px rgb(var(--accent-rgb) / 0.5)',
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '-600px 0' },
          '100%': { backgroundPosition: '600px 0' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-12px)' },
        },
        'pulse-glow': {
          '0%, 100%': { opacity: '0.55' },
          '50%': { opacity: '1' },
        },
        aurora: {
          '0%, 100%': { transform: 'translate(0,0) scale(1)' },
          '33%': { transform: 'translate(50px,-40px) scale(1.1)' },
          '66%': { transform: 'translate(-40px,30px) scale(0.94)' },
        },
      },
      animation: {
        shimmer: 'shimmer 1.6s infinite linear',
        float: 'float 7s ease-in-out infinite',
        'pulse-glow': 'pulse-glow 2.4s ease-in-out infinite',
        aurora: 'aurora 20s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};

export default config;
