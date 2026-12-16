import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          orange: '#F49A16',
          deep: '#E77A16',
          gold: '#D8A83E',
          pink: '#F8DDE7',
          green: '#69B98A',
          red: '#E85C5C',
          ink: '#252525',
          muted: '#888888',
          canvas: '#FAFAF8',
          line: '#EDEAE3',
        },
      },
      fontFamily: {
        sans: ['IRANYekan', 'Tahoma', 'system-ui', 'sans-serif'],
        editorial: ['Georgia', 'Times New Roman', 'serif'],
      },
      borderRadius: {
        card: '20px',
        pill: '999px',
      },
      boxShadow: {
        soft: '0 10px 30px -18px rgba(37,37,37,0.28)',
        lift: '0 22px 48px -26px rgba(37,37,37,0.38)',
        glow: '0 18px 40px -22px rgba(244,154,22,0.65)',
      },
      maxWidth: {
        shell: '1320px',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        float: {
          '0%,100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-12px)' },
        },
        shimmer: {
          '100%': { transform: 'translateX(-100%)' },
        },
      },
      animation: {
        'fade-up': 'fade-up .6s cubic-bezier(.22,.61,.36,1) both',
        'fade-in': 'fade-in .5s ease both',
        float: 'float 7s ease-in-out infinite',
        shimmer: 'shimmer 1.6s infinite',
      },
    },
  },
  plugins: [],
};

export default config;
