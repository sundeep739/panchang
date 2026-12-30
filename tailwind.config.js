/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Warm paper and ink, after the printed almanacs.
        paper: {
          DEFAULT: '#FBF6EE',
          deep: '#F4EADA',
        },
        ink: {
          DEFAULT: '#2B2118',
          soft: '#4A3C2F',
          muted: '#7C6A57',
          faint: '#8E7C66',
        },
        line: {
          DEFAULT: '#ECE1CF',
          strong: '#DCCBB0',
        },
        saffron: {
          50: '#fff8ed',
          100: '#ffefd4',
          200: '#ffdbab',
          300: '#ffc078',
          400: '#ff9d3c',
          500: '#ff8010',
          600: '#e8650a',
          700: '#c74202',
          800: '#9b3306',
          900: '#7c2b0b',
        },
        kumkum: {
          50: '#fdf3f2',
          100: '#fbe4e1',
          200: '#f6c9c3',
          500: '#c8372a',
          600: '#b42318',
          700: '#912018',
        },
        night: {
          50: '#f1f0fb',
          100: '#e4e1f6',
          500: '#5b4fc4',
          600: '#4a3fa8',
          700: '#3b3286',
          900: '#221d4d',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Fraunces', 'Georgia', 'serif'],
        serif: ['"Noto Serif Devanagari"', 'Georgia', 'serif'],
        deva: ['"Noto Sans Devanagari"', '"Nirmala UI"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 1px 2px rgba(60, 40, 10, 0.04), 0 6px 20px -10px rgba(120, 80, 20, 0.18)',
        lift: '0 2px 4px rgba(60, 40, 10, 0.05), 0 14px 32px -12px rgba(120, 80, 20, 0.28)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        pulse: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.45' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.3s ease-out both',
        'soft-pulse': 'pulse 2s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
