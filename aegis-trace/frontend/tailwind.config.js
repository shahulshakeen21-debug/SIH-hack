/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: '#060b15',
        surface: '#0d1527',
        surfaceLight: '#16203a',
        primary: '#00f0ff',
        primaryGlow: 'rgba(0, 240, 255, 0.3)',
        accent: '#ff4a4a',
        success: '#00ff9d',
        warning: '#f59e0b',
        danger: '#ff4a4a',
        textMuted: '#8b9bb4',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        mono: ['Fira Code', 'JetBrains Mono', 'monospace'],
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'glass': 'linear-gradient(135deg, rgba(255,255,255,0.03) 0%, rgba(255,255,255,0.01) 100%)',
      }
    },
  },
  plugins: [],
}
