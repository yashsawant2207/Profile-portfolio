import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        obsidian: '#0B0B0C',
        midnight: '#081426',
        archival: '#F4F3EF',
        paper: '#F6F5F0',
        ink: {
          primary: '#F2F0EB',
          secondary: '#8C8A84',
          dark: '#0B0B0C',
          muted: '#52504B',
        },
        signal: '#D95D39',
      },
      fontFamily: {
        display: ['var(--font-display)', 'sans-serif'],
        serif: ['var(--font-serif)', 'serif'],
        mono: ['var(--font-mono)', 'monospace'],
        sans: ['var(--font-sans)', 'sans-serif'],
      },
      borderColor: {
        hairline: 'rgba(242, 240, 235, 0.12)',
        'hairline-strong': 'rgba(242, 240, 235, 0.24)',
        'dark-hairline': 'rgba(11, 11, 12, 0.14)',
      },
      letterSpacing: {
        tightest: '-0.04em',
        editorial: '-0.025em',
        index: '0.14em',
      },
    },
  },
  plugins: [],
};

export default config;
