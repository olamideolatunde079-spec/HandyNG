import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#245C43',
          hover: '#1D4B36',
          active: '#173C2B',
          light: '#EBF2EE',
          subtle: '#F3F8F5',
          border: '#C5D8CD',
        },
        canvas: '#F5F6F3',
        surface: '#FFFFFF',
        ink: {
          DEFAULT: '#252B28',
          secondary: '#4D5450',
          muted: '#858B86',
        },
        line: {
          DEFAULT: '#E5E9E5',
          strong: '#D0D6D0',
        },
        status: {
          success: '#27834A',
          'success-bg': '#EDF7F0',
          'success-border': '#BBE2C8',
          warning: '#D99024',
          'warning-bg': '#FDF6E9',
          'warning-border': '#F3D8A8',
          error: '#D64545',
          'error-bg': '#FDEEEE',
          'error-border': '#F3BABA',
          info: '#3478C5',
          'info-bg': '#EEF4FC',
          'info-border': '#C1D8F2',
        },
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px 0 rgba(37, 43, 40, 0.04)',
        elevated: '0 4px 12px -2px rgba(37, 43, 40, 0.08), 0 2px 4px -2px rgba(37, 43, 40, 0.04)',
      },
    },
  },
  plugins: [],
};

export default config;
