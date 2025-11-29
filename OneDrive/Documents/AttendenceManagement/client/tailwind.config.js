/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx,js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#2563eb',
          light: '#60a5fa',
          dark: '#1d4ed8',
        },
        success: '#22c55e',
        warning: '#f97316',
        danger: '#ef4444',
      },
      backgroundImage: {
        'app-gradient': 'linear-gradient(135deg, rgba(14,165,233,0.08), rgba(59,130,246,0.12))',
        'card-gradient': 'linear-gradient(135deg, rgba(255,255,255,0.9), rgba(230,244,255,0.9))',
      },
      boxShadow: {
        card: '0 25px 45px -15px rgb(15 23 42 / 0.25)',
      },
    },
  },
  plugins: [],
};

