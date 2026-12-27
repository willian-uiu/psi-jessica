/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,html}'],
  theme: {
    extend: {
      colors: {
        body: '#c9bcaa',
        light: '#E2DED2',
        'dark-accent': '#C9BCA9',
        overlay: '#3C2D20',
        footer: '#473426',
        'text-body': '#473426',
        'text-light': '#E2DED2',
        'text-dark-base': '#2F2E2C',
        'text-secondary': '#4E483A',
        'text-bio': '#35261b',
        'cta-hero': '#4A6680',
        'cta-hero-hover': '#3D556B',
        'cta-main': '#875F45',
        'cta-main-hover': '#724E37',
      },
      fontFamily: {
        primary: ['"Playfair Display"', 'Georgia', 'serif'],
        secondary: ['"Quicksand"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 10px 30px -10px rgba(71, 52, 38, 0.14)',
        elevated: '0 20px 45px -15px rgba(47, 46, 44, 0.22)',
      },
    },
  },
  plugins: [],
};
