/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#EEF4EC',
          100: '#DCE8D8',
          200: '#BBD2B3',
          400: '#6FA07C',
          600: '#3F7550',
          700: '#2F5D3E',
          800: '#264B33',
          900: '#1C3826',
        },
        cream: '#F5F4EA',
        card: '#FCFBF6',
        line: '#E2E1D2',
        ink: '#22301F',
        muted: '#5F6B5A',
        accent: '#D9A441',
        danger: { DEFAULT: '#B3412F', dark: '#8F3324', soft: '#FBEAE6' },
      },
      // Newsreader for headings, Public Sans for everything you read or tap, IBM Plex Mono for small data labels.
      fontFamily: {
        sans: ['"Public Sans"', 'ui-sans-serif', 'system-ui', 'Segoe UI', 'Roboto', 'sans-serif'],
        display: ['Newsreader', 'Georgia', 'Cambria', 'Times New Roman', 'serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
      },
      // Moderate corners (cards 14 px, fields 10 px): soft enough for photo cards, not the fully inflated look.
      borderRadius: { xl: '0.625rem', '2xl': '0.875rem', '3xl': '1.125rem' },
      boxShadow: {
        soft: '0 1px 0 rgba(34, 48, 31, 0.04)',
        lift: '0 10px 30px -12px rgba(28, 56, 38, 0.28)',
        float: '0 8px 28px rgba(28, 56, 38, 0.32)',
      },
      // Motion is used to show state (arriving, filling, opening), never as decoration. All of it is switched off
      // for people who ask for reduced motion (see index.css).
      keyframes: {
        rise: { from: { opacity: '0', transform: 'translateY(10px)' }, to: { opacity: '1', transform: 'none' } },
        fade: { from: { opacity: '0' }, to: { opacity: '1' } },
        'sheet-up': { from: { transform: 'translateY(100%)' }, to: { transform: 'none' } },
        'grow-x': { from: { transform: 'scaleX(0)' }, to: { transform: 'scaleX(1)' } },
        'grow-y': { from: { transform: 'scaleY(0)' }, to: { transform: 'scaleY(1)' } },
        shimmer: { from: { backgroundPosition: '200% 0' }, to: { backgroundPosition: '-200% 0' } },
        pop: { from: { opacity: '0', transform: 'scale(0.97)' }, to: { opacity: '1', transform: 'none' } },
      },
      animation: {
        rise: 'rise 480ms cubic-bezier(0.2, 0.7, 0.2, 1) both',
        fade: 'fade 300ms ease-out both',
        'sheet-up': 'sheet-up 340ms cubic-bezier(0.2, 0.8, 0.2, 1) both',
        'grow-x': 'grow-x 800ms cubic-bezier(0.2, 0.7, 0.2, 1) both',
        'grow-y': 'grow-y 700ms cubic-bezier(0.2, 0.7, 0.2, 1) both',
        shimmer: 'shimmer 1.6s linear infinite',
        pop: 'pop 220ms ease-out both',
      },
    },
  },
  plugins: [],
};
