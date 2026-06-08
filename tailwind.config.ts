
import type {Config} from 'tailwindcss';

export default {
  darkMode: ['class'],
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        body: ['Inter', 'sans-serif'],
        headline: ['Space Grotesk', 'sans-serif'],
        code: ['monospace'],
      },
      colors: {
        background: '#0B0B0B',
        card: {
          DEFAULT: '#161616',
          foreground: '#F5F5F5',
        },
        primary: {
          DEFAULT: '#C8B6FF',
          foreground: '#0B0B0B',
        },
        secondary: {
          DEFAULT: '#F8BBD9',
          foreground: '#0B0B0B',
        },
        foreground: '#F5F5F5',
        popover: {
          DEFAULT: '#161616',
          foreground: '#F5F5F5',
        },
        muted: {
          DEFAULT: '#262626',
          foreground: '#A3A3A3',
        },
        accent: {
          DEFAULT: '#262626',
          foreground: '#F5F5F5',
        },
        border: '#262626',
      },
      borderRadius: {
        lg: '1rem',
        md: '0.75rem',
        sm: '0.5rem',
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic': 'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
} satisfies Config;
