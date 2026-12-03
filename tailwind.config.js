/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Atkinson Hyperlegible"', '"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      colors: {
        surface: '#F8FAFC',
        ink: '#0F172A',
        'brand-green': '#15803D',
        'brand-green-dark': '#14532D',
        'brand-blue': '#1E40AF',
        'brand-blue-dark': '#1E3A8A',
        'brand-red': '#B91C1C',
        'brand-red-dark': '#991B1B',
      },
    },
  },
  plugins: [],
};
