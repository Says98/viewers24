/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'sans-serif'],
        heading: ['"Outfit"', 'sans-serif'],
      },
      colors: {
        // Viewers24 Gold & Charcoal Palette
        brand: {
          50: '#fefce8',
          100: '#fef9c3',
          200: '#fef08a',
          300: '#fde047',
          400: '#facc15',
          500: '#d4af37', // Signature Metallic Gold
          600: '#ca8a04',
          700: '#a16207',
          800: '#854d0e',
          900: '#713f12',
          950: '#1c1505',
        },
        gold: {
          300: '#f3e5ab',
          400: '#e6c659',
          500: '#d4af37',
          600: '#b89228',
          700: '#91711c',
          800: '#695112',
          900: '#42330a',
          950: '#1a1403',
        },
        // Logo accent (#804299) — use sparingly as supporting detail
        plum: {
          50: '#f8f3fa',
          100: '#efe4f4',
          200: '#dcc6e6',
          300: '#c19ad3',
          400: '#9e68b5',
          500: '#804299',
          600: '#6b3782',
          700: '#562c68',
          800: '#41224e',
          900: '#2c1735',
        },
        onyx: {
          800: '#1e222b',
          900: '#13161c',
          950: '#0a0c0f',
        }
      },
      backgroundImage: {
        'gold-gradient': 'linear-gradient(135deg, #f3e5ab 0%, #d4af37 50%, #aa8214 100%)',
        'gold-gradient-hover': 'linear-gradient(135deg, #fbf2cc 0%, #e6c659 50%, #c4991c 100%)',
        'dark-gold-glow': 'radial-gradient(circle, rgba(212, 175, 55, 0.15) 0%, rgba(10, 12, 15, 0) 70%)',
      },
      animation: {
        'fade-in': 'fadeIn 0.45s ease-out forwards',
        'slide-up': 'slideUp 0.55s cubic-bezier(0.22, 1, 0.36, 1) forwards',
        'slide-down': 'slideDown 0.35s ease-out forwards',
        'pulse-gold': 'pulseGold 2s infinite',
        float: 'float 6s ease-in-out infinite',
        'float-delayed': 'float 7.5s ease-in-out 1.2s infinite',
        shimmer: 'shimmer 1.6s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideDown: {
          '0%': { opacity: '0', transform: 'translateY(-16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        pulseGold: {
          '0%, 100%': { opacity: '1', boxShadow: '0 0 15px rgba(212, 175, 55, 0.4)' },
          '50%': { opacity: '0.8', boxShadow: '0 0 5px rgba(212, 175, 55, 0.1)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '200% 0' },
          '100%': { backgroundPosition: '-200% 0' },
        }
      }
    },
  },
  plugins: [],
}
