/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#3B82F6',
        secondary: '#8B5CF6',
        success: '#10B981',
        warning: '#F59E0B',
        danger: '#EF4444',
      },
      boxShadow: {
        glass: '0 40px 120px rgba(15, 23, 42, 0.18)',
        soft: '0 18px 50px rgba(15, 23, 42, 0.12)',
      },
      borderRadius: {
        xl: '24px',
      },
    },
  },
  plugins: [],
};
