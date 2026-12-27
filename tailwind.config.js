/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,html}'],
  theme: {
    extend: {
      colors: {
        linen: '#F7F3EC',
        ivory: '#EDE6DA',
        sand: '#DFD4C4',
        espresso: '#3B2B20',
        'espresso-deep': '#2E2118',
        ink: '#2C2119',
        muted: '#5A4E42',
        'light-ink': '#F7F3EC',
        'light-muted': '#D7CBB9',
        terracotta: '#875F45',
        'terracotta-dark': '#7A533A',
        'terracotta-hover': '#68452F',
        'slate-cta': '#4A6680',
        'slate-cta-hover': '#3B5369',
      },
      fontFamily: {
        primary: ['"Playfair Display"', 'Georgia', 'serif'],
        secondary: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        editorial: '0 18px 48px -20px rgba(44, 33, 25, 0.16)',
        card: '0 10px 30px -15px rgba(44, 33, 25, 0.10)',
        floating: '0 14px 34px -8px rgba(46, 33, 24, 0.32)',
      },
      borderRadius: {
        arch: '14rem 14rem 1.75rem 1.75rem',
      },
    },
  },
  plugins: [],
};
