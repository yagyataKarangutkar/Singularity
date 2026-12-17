/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: '#3765E0',
        teal: '#22D3CF',
        soft: '#F3F8FD',
        navy: '#020B22',
        alert: '#F0605D',
        stale: '#F5A524',
        ok: '#16A34A',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        heading: ['Poppins', 'sans-serif'],
        poppins: ['Poppins', 'sans-serif'],
        inter: ['Inter', 'sans-serif'],
      },
      borderRadius: {
        xl2: '1rem',
      },
      boxShadow: {
        card: '0 8px 30px rgba(2, 11, 34, 0.06)',
      },
    },
  },
  plugins: [],
}
