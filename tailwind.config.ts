import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        obsidian: 'var(--bg-obsidian)',
        midnight: 'var(--bg-midnight)',
        archival: 'var(--surface-archival)',
        paper: 'var(--surface-card)',
        elevated: 'var(--surface-elevated)',
        ink: {
          primary: 'var(--ink-primary)',
          secondary: 'var(--ink-secondary)',
          dark: 'var(--ink-dark)',
          muted: 'var(--ink-dark-muted)',
        },
        signal: 'var(--accent-signal)',
      },
      fontFamily: {
        display: ['var(--font-display)', 'sans-serif'],
        serif: ['var(--font-serif)', 'serif'],
        mono: ['var(--font-mono)', 'monospace'],
        sans: ['var(--font-sans)', 'sans-serif'],
      },
      borderColor: {
        hairline: 'var(--border-hairline)',
        'hairline-strong': 'var(--border-hairline-strong)',
        'dark-hairline': 'var(--border-dark-hairline)',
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
