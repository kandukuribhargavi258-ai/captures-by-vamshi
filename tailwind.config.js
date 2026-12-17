/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: '#060607',
        charcoal: {
          950: '#0B0B0D',
          900: '#121215',
          850: '#17171B',
          800: '#1E1E24',
          700: '#2A2A32',
        },
        ivory: {
          50: '#FAF7F2',
          100: '#F5F0E8',
          200: '#EAE3D5',
          300: '#D6CCB9',
          400: '#B5AA96',
        },
        champagne: {
          100: '#F3EAD8',
          200: '#E6D5B8',
          300: '#D8C3A5',
          400: '#C9AF88',
        },
        gold: {
          300: '#DFBE7D',
          400: '#CFA861',
          500: '#C5A059',
          600: '#A88442',
          700: '#85652E',
        },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      letterSpacing: {
        editorial: '0.22em',
        widest2: '0.32em',
      },
      backgroundImage: {
        'gold-gradient': 'linear-gradient(135deg, #DFBE7D 0%, #C5A059 50%, #A88442 100%)',
        'charcoal-radial': 'radial-gradient(circle at top center, #1E1E24 0%, #0B0B0D 70%)',
      },
    },
  },
  plugins: [],
};
