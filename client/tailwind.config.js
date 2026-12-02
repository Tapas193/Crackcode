/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          bg: '#F8FAFC',
          card: '#FFFFFF',
          navy: '#142B52',
          navyDark: '#0D1E3A',
          navyLight: '#1E3A66',
          navyLighter: '#2D4E82',
          blue: '#2563EB',
          blueHover: '#1D4ED8',
          blueLight: '#EFF6FF',
          text: '#172033',
          muted: '#64748B',
          border: '#E2E8F0',
          success: '#16A34A',
          successLight: '#DCFCE7',
          successText: '#15803D',
          warning: '#D97706',
          warningLight: '#FEF3C7',
          warningText: '#B45309',
          danger: '#DC2626',
          dangerLight: '#FEE2E2',
          dangerText: '#B91C1C',
        },
        navy: {
          DEFAULT: '#142B52',
          50: '#F0F5FF',
          100: '#E0EBFE',
          200: '#BAE0FD',
          500: '#2563EB',
          600: '#1D4ED8',
          700: '#1E40AF',
          800: '#1E3A66',
          900: '#142B52',
          950: '#0D1E3A',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace']
      },
      boxShadow: {
        'card': '0 1px 3px 0 rgba(15, 23, 42, 0.05), 0 1px 2px -1px rgba(15, 23, 42, 0.05)',
        'card-hover': '0 4px 12px 0 rgba(20, 43, 82, 0.08), 0 2px 4px -2px rgba(20, 43, 82, 0.04)',
      }
    },
  },
  plugins: [],
}
