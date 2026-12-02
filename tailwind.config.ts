import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#0a1628',
          900: '#0f213d',
          800: '#1a3154',
          700: '#27436e',
        },
        brand: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          500: '#2563eb',
          600: '#1d4ed8',
          700: '#1e40af',
        },
      },
      fontFamily: {
        sans: [
          'Inter',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'Roboto',
          'sans-serif',
        ],
      },
      boxShadow: {
        card: '0 1px 2px 0 rgba(15, 33, 61, 0.04), 0 1px 3px 0 rgba(15, 33, 61, 0.03)',
        'card-hover':
          '0 4px 12px -2px rgba(15, 33, 61, 0.08), 0 2px 6px -1px rgba(15, 33, 61, 0.04)',
      },
    },
  },
  plugins: [],
} satisfies Config;
