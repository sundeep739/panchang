/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        saffron: {
          50: '#fff8ed',
          100: '#ffefd4',
          200: '#ffdbab',
          300: '#ffc078',
          400: '#ff9d3c',
          500: '#ff8010',
          600: '#f45d04',
          700: '#c74202',
          800: '#9b3306',
          900: '#7c2b0b',
        },
        indigo: {
          950: '#161228',
        },
      },
      fontFamily: {
        sans: ['Inter var', 'Inter', 'system-ui', 'sans-serif'],
        serif: ['"Noto Serif Devanagari"', 'Georgia', 'serif'],
        deva: ['"Noto Sans Devanagari"', '"Nirmala UI"', 'system-ui', 'sans-serif'],
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.25s ease-out both',
      },
    },
  },
  plugins: [],
}
