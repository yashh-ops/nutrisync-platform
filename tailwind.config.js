/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Palette from the redesign brief: cream #F5F4E9, forest #294634 (700), deep #203B2C (900), sage #DDE5D8 (100),
        // white #FCFCF7 (card), text #202D24 (ink). `subtle` is the brief's secondary grey-green #777B70; it is only 3.9:1
        // on cream, so it is for large or decorative text. Small secondary text uses `muted`, which passes AA.
        brand: {
          50: '#EEF1E8',
          100: '#DDE5D8',
          200: '#BFD0B7',
          400: '#7FA38A',
          600: '#3F6B4D',
          700: '#294634',
          800: '#243F2F',
          900: '#203B2C',
        },
        cream: '#F5F4E9',
        card: '#FCFCF7',
        line: '#E3E3D3',
        ink: '#202D24',
        muted: '#5F6659',
        subtle: '#777B70',
        accent: '#D9A441',
        danger: { DEFAULT: '#B3412F', dark: '#8F3324', soft: '#FBEAE6' },
      },
      // Newsreader for headings, Public Sans for everything you read or tap, IBM Plex Mono for small data labels.
      fontFamily: {
        sans: ['"Public Sans"', 'ui-sans-serif', 'system-ui', 'Segoe UI', 'Roboto', 'sans-serif'],
        display: ['Newsreader', 'Georgia', 'Cambria', 'Times New Roman', 'serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
      },
      // Restrained corners (cards 12 px, fields 8 px): soft enough for photo cards, not the inflated look.
      borderRadius: { xl: '0.5rem', '2xl': '0.75rem', '3xl': '1rem' },
      boxShadow: {
        soft: '0 1px 0 rgba(34, 48, 31, 0.04)',
        lift: '0 10px 30px -12px rgba(28, 56, 38, 0.28)',
        float: '0 8px 28px rgba(28, 56, 38, 0.32)',
      },
      // Motion is used to show state (arriving, filling, opening), never as decoration. All of it is switched off
      // for people who ask for reduced motion (see index.css).
      keyframes: {
        route: { '0%': { transform: 'scaleX(0)', opacity: '1' }, '70%': { transform: 'scaleX(0.85)', opacity: '1' }, '100%': { transform: 'scaleX(1)', opacity: '0' } },
        rise: { from: { opacity: '0', transform: 'translateY(10px)' }, to: { opacity: '1', transform: 'none' } },
        fade: { from: { opacity: '0' }, to: { opacity: '1' } },
        'sheet-up': { from: { transform: 'translateY(100%)' }, to: { transform: 'none' } },
        'grow-x': { from: { transform: 'scaleX(0)' }, to: { transform: 'scaleX(1)' } },
        'grow-y': { from: { transform: 'scaleY(0)' }, to: { transform: 'scaleY(1)' } },
        shimmer: { from: { backgroundPosition: '200% 0' }, to: { backgroundPosition: '-200% 0' } },
        pop: { from: { opacity: '0', transform: 'scale(0.97)' }, to: { opacity: '1', transform: 'none' } },
      },
      animation: {
        route: 'route 520ms cubic-bezier(0.2, 0.8, 0.2, 1) both',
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
