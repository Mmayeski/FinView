import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        heading: ['"Caveat"', 'cursive'],
        body: ['"Patrick Hand"', 'cursive'],
      },
      colors: {
        sketch: {
          black: '#1a1a1a',
          white: '#fefefe',
          paper: '#f9f7f3',
          muted: '#6b7280',
          'green-soft': '#d4edda',
          'red-soft': '#f8d7da',
          'green-accent': '#a3d9a5',
          'red-accent': '#e8a0a0',
        },
      },
      boxShadow: {
        sketch: '2px 3px 0px #1a1a1a',
        'sketch-sm': '1px 2px 0px #1a1a1a',
      },
      animation: {
        'draw-in': 'drawIn 0.6s ease-out forwards',
      },
      keyframes: {
        drawIn: {
          '0%': { opacity: '0', transform: 'scale(0.95)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
      },
    },
  },
  plugins: [],
};

export default config;
