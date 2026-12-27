/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,html}'],
  theme: {
    extend: {
      colors: {
        stone: '#F6F4F1',
        'stone-soft': '#ECE8E2',
        'stone-border': '#DDD6CE',
        cocoa: '#241F1D',
        'cocoa-deep': '#1D1917',
        ink: '#1F1B19',
        muted: '#574F49',
        'light-ink': '#F6F4F1',
        'light-muted': '#CFC7BF',
        walnut: '#6E4F3F',
        'walnut-hover': '#573D30',
        taupe: '#9A8478',
      },
      fontFamily: {
        primary: ['"Playfair Display"', 'Georgia', 'serif'],
        secondary: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        editorial: '0 20px 50px -22px rgba(31, 27, 25, 0.16)',
        card: '0 10px 28px -16px rgba(31, 27, 25, 0.10)',
        floating: '0 14px 34px -8px rgba(29, 25, 23, 0.34)',
      },
    },
  },
  plugins: [],
};
