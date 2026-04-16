/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{vue,js}'],
  darkMode: 'class', // 使用 class 策略控制深色模式
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        serif: ['Lora', 'Georgia', 'Cambria', 'Times New Roman', 'serif'],
        mono: ['JetBrains Mono', 'SFMono-Regular', 'Consolas', 'monospace'],
      },
      colors: {
        // 浅色模式颜色 (马良写作风格)
        light: {
          background: '#f9f8f5', // rgb(249, 248, 245)
          foreground: '#0d0d0d', // rgb(13, 13, 13)
          card: '#ffffff',
          'card-border': '#eae8e3',
          primary: '#b30000', // 暗红色，文学感
          secondary: '#0066cc', // 深蓝色
          muted: '#6b7280',
        },
        // 深色模式颜色 (现有风格优化)
        dark: {
          background: '#0b0d10',
          foreground: '#f4f7fb',
          card: '#0f1115',
          'card-border': '#2d3748',
          primary: '#49dcb1', // 现有绿色
          secondary: '#60a5fa',
          muted: '#9aa4b2',
        },
      },
      boxShadow: {
        glow: '0 0 0 1px rgba(88, 166, 255, 0.12), 0 16px 42px rgba(0, 0, 0, 0.34)',
        'card-light': '0 2px 8px rgba(0, 0, 0, 0.06), 0 1px 2px rgba(0, 0, 0, 0.04)',
        'card-dark': '0 4px 16px rgba(0, 0, 0, 0.32), 0 2px 4px rgba(0, 0, 0, 0.16)',
      },
      maxWidth: {
        'container': '1280px', // 马良写作的容器宽度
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
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(4px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        pulseSoft: 'pulseSoft 2.4s ease-in-out infinite',
        streamCursor: 'streamCursor 1s step-end infinite',
        fadeIn: 'fadeIn 0.3s ease-out',
      },
    },
  },
  plugins: [],
}