/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Bricolage Grotesque"', 'system-ui', 'sans-serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        cream: '#FFF8EC',
        ink: '#18181B',
        lime: '#C6FF3D',
        coral: '#FF5C35',
        sky: '#38BDF8',
        pink: '#FF6BD6',
        grape: '#9B5DE5',
        sunny: '#FFD60A',
        mint: '#2DD4BF',
        primary: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
          800: '#1e40af',
          900: '#1e3a8a',
        },
        neutral: {
          50: '#fafafa',
          100: '#f4f4f5',
          200: '#e4e4e7',
          300: '#d4d4d8',
          400: '#a1a1aa',
          500: '#71717a',
          600: '#52525b',
          700: '#3f3f46',
          800: '#27272a',
          900: '#18181b',
        },
      },
      boxShadow: {
        'pop-sm': '3px 3px 0px 0px #18181B',
        'pop': '5px 5px 0px 0px #18181B',
        'pop-lg': '8px 8px 0px 0px #18181B',
        'pop-coral': '5px 5px 0px 0px #FF5C35',
        'pop-lime': '5px 5px 0px 0px #C6FF3D',
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px) rotate(var(--tw-rotate, 0deg))' },
          '50%': { transform: 'translateY(-10px) rotate(var(--tw-rotate, 0deg))' },
        },
        wiggle: {
          '0%, 100%': { transform: 'rotate(-2deg)' },
          '50%': { transform: 'rotate(2deg)' },
        },
        rev: {
          '0%, 100%': { transform: 'translateX(0px)' },
          '25%': { transform: 'translateX(2px)' },
          '75%': { transform: 'translateX(-2px)' },
        },
      },
      animation: {
        marquee: 'marquee 26s linear infinite',
        'marquee-slow': 'marquee 38s linear infinite',
        float: 'float 4s ease-in-out infinite',
        wiggle: 'wiggle 2.2s ease-in-out infinite',
        rev: 'rev 0.25s linear infinite',
      },
    },
  },
  plugins: [],
}
