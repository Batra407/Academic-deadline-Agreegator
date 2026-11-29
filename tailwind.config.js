/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: '#0A0A0C',
        surface: {
          DEFAULT: '#131318',
          card: '#17171D',
          elevated: '#1C1C24',
          border: 'rgba(255, 255, 255, 0.06)'
        },
        accent: {
          DEFAULT: '#F5C044',
          end: '#E8A94C',
          glow: 'rgba(245, 192, 68, 0.22)',
          muted: 'rgba(245, 192, 68, 0.12)'
        },
        txt: {
          primary: '#F5F5F5',
          secondary: '#92949C',
          muted: '#62646D'
        },
        semantic: {
          exam: '#F0616D',
          lab: '#5B8DEF',
          study: '#4ADE80',
          project: '#C084FC',
          assignment: '#F5C044',
        }
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'Inter', 'sans-serif'],
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto', 'sans-serif'],
      },
      borderRadius: {
        card: '12px',
        btn: '8px',
        modal: '16px',
      },
      boxShadow: {
        'glow-gold': '0 0 28px -6px rgba(245, 192, 68, 0.35)',
        'card-subtle': '0 10px 30px -12px rgba(0, 0, 0, 0.65)',
      }
    },
  },
  plugins: [],
}
