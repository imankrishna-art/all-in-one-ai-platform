/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        serif: [
          '"Source Serif 4"',
          '"Newsreader"',
          'Georgia',
          '"Noto Serif Bengali"',
          'serif',
        ],
        bn: [
          '"Noto Serif Bengali"',
          '"Source Serif 4"',
          'Georgia',
          'serif',
        ],
        mono: [
          '"JetBrains Mono"',
          'ui-monospace',
          'SFMono-Regular',
          'Menlo',
          'Monaco',
          'Consolas',
          'monospace',
        ],
      },
      borderRadius: {
        glass: '20px',
        'glass-lg': '24px',
      },
      boxShadow: {
        glass: '0 8px 32px rgba(15, 23, 42, 0.06), 0 1px 2px rgba(15, 23, 42, 0.04)',
        'glass-lg': '0 20px 60px rgba(15, 23, 42, 0.10), 0 2px 8px rgba(15, 23, 42, 0.05)',
        'glass-dark': '0 12px 40px rgba(0, 0, 0, 0.45), 0 1px 0 rgba(255, 255, 255, 0.06) inset',
      },
      transitionTimingFunction: {
        spring: 'cubic-bezier(0.22, 1, 0.36, 1)',
        'spring-pop': 'cubic-bezier(0.34, 1.38, 0.64, 1)',
      },
    },
  },
  plugins: [],
};
