import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          orange: '#E08A1E',
          deep: '#B26A12',
          gold: '#B4883F',
          goldsoft: '#E9D9B8',
          pink: '#F5DBE4',
          green: '#4F9268',
          red: '#C9564F',
          ink: '#241E17',
          soft: '#4A4136',
          muted: '#7C7266',
          canvas: '#F6F1E7',
          surface: '#FFFCF6',
          cream: '#FBF3E4',
          sand: '#EFE5D3',
          line: '#E6DCC9',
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
        soft: '0 12px 30px -20px rgba(36,30,23,0.35)',
        lift: '0 26px 52px -30px rgba(36,30,23,0.45)',
        glow: '0 18px 40px -24px rgba(180,136,63,0.55)',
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
