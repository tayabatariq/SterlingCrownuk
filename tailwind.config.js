/** Tailwind build config. After changing classes in index.html or script.js, rebuild styles.css:
 *  tailwindcss.exe -c tailwind.config.js -i tailwind.input.css -o styles.css --minify
 */
module.exports = {
  content: ['./index.html', './script.js'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
      },
      colors: {
        burgundy: '#800020',
        sand: '#F3E6D5',
        cream: '#FFF9F2',
        rose: '#D45060',
        night: { DEFAULT: '#140B0E', card: '#1F1418' },
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.5s ease-out both',
      },
    },
  },
};
