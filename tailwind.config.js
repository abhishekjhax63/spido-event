/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // SPIDO EVENT material system
        absolute: '#030407',
        obsidian: '#08090E',
        crimson: {
          DEFAULT: '#E50932',
          deep: '#850C25',
        },
        electric: '#185ADB',
        titanium: '#A7B1C2',
        platinum: '#F4F6FA',
      },
      fontFamily: {
        display: ['"Chakra Petch"', '"Rajdhani"', 'system-ui', 'sans-serif'],
        body: ['"Inter"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      letterSpacing: {
        ultra: '0.55em',
      },
      boxShadow: {
        'crimson-glow': '0 0 40px -8px rgba(229, 9, 50, 0.65)',
        'electric-glow': '0 0 40px -8px rgba(24, 90, 219, 0.65)',
      },
    },
  },
  plugins: [],
}
