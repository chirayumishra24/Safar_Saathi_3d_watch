/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink:       '#0A0B0F',
        surface:   '#11151C',
        surface2:  '#171C26',
        gold:      '#D39A4A',
        terracotta:'#C85A32',
        success:   '#22C55E',
        nav:       '#38BDF8',
        ai:        '#8B5CF6',
        sos:       '#EF4444',
        cream:     '#F5E9D0',
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
}
