/** @type {import('tailwindcss').Config} */
const withOpacity = (varName) => `rgb(var(${varName}) / <alpha-value>)`;

export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,html}'],
  theme: {
    extend: {
      colors: {
        canvas: withOpacity('--canvas-rgb'),
        surface: withOpacity('--surface-rgb'),
        'surface-subtle': withOpacity('--surface-subtle-rgb'),
        'surface-hover': withOpacity('--surface-hover-rgb'),
        line: withOpacity('--line-rgb'),
        'line-strong': withOpacity('--line-strong-rgb'),
        ink: withOpacity('--ink-rgb'),
        'ink-secondary': withOpacity('--ink-secondary-rgb'),
        'ink-muted': withOpacity('--ink-muted-rgb'),
        brand: withOpacity('--brand-rgb'),
        'brand-hover': withOpacity('--brand-hover-rgb'),
        'brand-fg': withOpacity('--brand-fg-rgb'),
        'brand-soft': withOpacity('--brand-soft-rgb'),
        sage: withOpacity('--sage-rgb'),
        'sage-hover': withOpacity('--sage-hover-rgb'),
        'sage-fg': withOpacity('--sage-fg-rgb'),
        'sage-soft': withOpacity('--sage-soft-rgb'),
        'sage-border': withOpacity('--sage-border-rgb'),
        'sage-text': withOpacity('--sage-text-rgb'),
        'focus-ring': withOpacity('--focus-ring-rgb'),
      },
      fontFamily: {
        primary: ['"Fraunces"', 'Georgia', 'serif'],
        secondary: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        editorial: '0 20px 50px -22px rgba(50, 30, 17, 0.16)',
        card: '0 10px 28px -16px rgba(50, 30, 17, 0.10)',
        floating: '0 14px 34px -8px rgba(22, 17, 15, 0.36)',
      },
    },
  },
  plugins: [],
};
