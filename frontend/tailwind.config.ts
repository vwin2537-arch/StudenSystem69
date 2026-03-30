import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        forest: {
          50: '#f2f7f2',
          100: '#ddeadd',
          200: '#bad4bc',
          300: '#91b192',
          400: '#688d69',
          500: '#4f7350',
          600: '#3a573a',
          700: '#304631',
          800: '#273828',
          900: '#1f2d20',
        },
        earth: {
          100: '#f5ede3',
          200: '#e4d1b5',
          300: '#c8ab82',
          400: '#a67f53',
          500: '#895f39',
        },
      },
      boxShadow: {
        soft: '0 20px 45px -25px rgba(31, 45, 32, 0.35)',
      },
    },
  },
  plugins: [],
};

export default config;
