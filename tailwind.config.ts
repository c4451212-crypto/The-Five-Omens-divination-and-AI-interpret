import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        cinnabar: '#C9372C',
        ink: '#1A1A1A',
        paper: '#F5F0E8',
        gold: '#D4AF37',
        wuxing: {
          wood: '#2E5C4F',
          fire: '#C9372C',
          earth: '#8B6914',
          metal: '#C0C0C0',
          water: '#1E3A5F'
        }
      }
    }
  },
  plugins: []
} satisfies Config;

