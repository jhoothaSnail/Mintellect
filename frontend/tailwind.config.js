/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        ink: '#172033',
        paper: '#f7f8fb',
        mint: '#10b981',
        coral: '#f9735b',
        marine: '#2563eb',
      },
      boxShadow: {
        panel: '0 18px 55px rgba(31, 41, 55, 0.08)',
      },
    },
  },
  plugins: [],
};
