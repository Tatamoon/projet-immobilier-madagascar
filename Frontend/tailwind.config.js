/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Fond général clair
        page: {
          50: '#f5f5f5', // fond global très doux
          100: '#e5e5e5',
        },
        // Palette "primary" sobre (gris foncé pour éventuels accents)
        primary: {
          50:  '#f3f4f6',
          100: '#e5e7eb',
          200: '#d1d5db',
          500: '#4b5563', // équivalent gray-700
          600: '#374151', // équivalent gray-800
          700: '#111827', // équivalent gray-900 (si besoin de très foncé)
        },
        // Gris / texte (on garde neutral Tailwind classique)
        neutral: {
          50:  '#f9fafb',
          100: '#f3f4f6',
          200: '#e5e7eb',
          500: '#6b7280',
          700: '#374151',
          900: '#111827',
        },
      },
      fontFamily: {
        sans: ['system-ui', 'ui-sans-serif', 'sans-serif'],
      },
      boxShadow: {
        // ombre légère pour les cartes (entre shadow-sm et shadow-md)
        card: '0 12px 30px -20px rgba(15, 23, 42, 0.25)',
      },
      borderRadius: {
        xl: '1.2rem',
        '3xl': '1.75rem',
      },
    },
  },
  plugins: [],
};