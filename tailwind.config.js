/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          50: '#f8fafc',
          100: '#e8ecf3',
          200: '#d5dae3',
          300: '#b0b9c9',
          400: '#8492a8',
          500: '#64748b',
          600: '#505d72',
          700: '#414b5d',
          800: '#38404f',
          900: '#20243a',
          950: '#0b1220',
        },
        violet: {
          50: '#f3f0ff',
          100: '#e9e3ff',
          200: '#d5c9ff',
          300: '#b8a3ff',
          400: '#9a78ff',
          500: '#7c52ff',
          600: '#635bdb',
          700: '#5046c7',
          800: '#4338a8',
          900: '#362e85',
        },
        tealbrand: {
          50: '#eefbf8',
          100: '#d3f5ec',
          200: '#aaeadb',
          300: '#72d9c2',
          400: '#35bfa5',
          500: '#17a589',
          600: '#11846e',
          700: '#106959',
          800: '#115449',
          900: '#12463d',
        },
        amberbrand: {
          400: '#ffb547',
          500: '#f59e0b',
        },
        sky: {
          50: '#eef6ff',
          100: '#d9ecff',
          200: '#bcdeff',
          300: '#8ec9ff',
          400: '#59abff',
          500: '#3389ff',
          600: '#1c6cf0',
          700: '#1556d6',
          800: '#1847ad',
          900: '#1a3e88',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 0 80px -10px rgba(99, 91, 219, 0.45)',
        'glow-teal': '0 0 80px -10px rgba(23, 165, 137, 0.42)',
        'glow-blue': '0 0 80px -10px rgba(51, 137, 255, 0.4)',
        card: '0 1px 2px rgba(32,36,58,0.04), 0 12px 32px -12px rgba(32,36,58,0.1)',
        'card-hover': '0 1px 2px rgba(32,36,58,0.06), 0 24px 48px -16px rgba(32,36,58,0.16)',
      },
      borderRadius: {
        '2xl': '1.25rem',
        '3xl': '1.75rem',
        '4xl': '2.25rem',
      },
      backgroundImage: {
        'grid-faint':
          'linear-gradient(to right, rgba(11,18,32,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(11,18,32,0.04) 1px, transparent 1px)',
        'radial-fade':
          'radial-gradient(circle at 50% 0%, rgba(99,91,219,0.12), transparent 60%)',
      },
      keyframes: {
        'float-slow': {
          '0%,100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-12px)' },
        },
        'pulse-ring': {
          '0%': { transform: 'scale(0.95)', opacity: '0.6' },
          '70%': { transform: 'scale(1.3)', opacity: '0' },
          '100%': { opacity: '0' },
        },
        shimmer: {
          '100%': { transform: 'translateX(100%)' },
        },
      },
      animation: {
        'float-slow': 'float-slow 6s ease-in-out infinite',
        'pulse-ring': 'pulse-ring 2.4s ease-out infinite',
        shimmer: 'shimmer 2s infinite',
      },
    },
  },
  plugins: [],
};
