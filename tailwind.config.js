/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{vue,js}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'SFMono-Regular', 'Consolas', 'monospace'],
      },
      boxShadow: {
        glow: '0 0 0 1px rgba(88, 166, 255, 0.12), 0 16px 42px rgba(0, 0, 0, 0.34)',
      },
      keyframes: {
        pulseSoft: {
          '0%, 100%': { opacity: '0.48', transform: 'scale(0.96)' },
          '50%': { opacity: '1', transform: 'scale(1)' },
        },
        streamCursor: {
          '0%, 48%': { opacity: '1' },
          '49%, 100%': { opacity: '0' },
        },
      },
      animation: {
        pulseSoft: 'pulseSoft 2.4s ease-in-out infinite',
        streamCursor: 'streamCursor 1s step-end infinite',
      },
    },
  },
  plugins: [],
}
