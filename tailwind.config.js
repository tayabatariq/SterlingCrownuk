/** Tailwind build config. After changing classes in index.html or script.js, rebuild styles.css:
 *  tailwindcss.exe -c tailwind.config.js -i tailwind.input.css -o styles.css --minify
 */
module.exports = {
  content: ['./index.html', './contact.html', './script.js'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'], // headings
        serif: ['"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'], // accent words (same family, kept simple)
      },
      colors: {
        // Pastel palette (colorhunt.co/palette/fff9d2ffebccbfddf08cc0eb).
        // Token names kept so existing classes still work.
        burgundy: '#2E6A9E', // primary: deep pastel blue (buttons, links, light-mode accents)
        sky: '#BFDDF0',      // soft blue
        sand: '#FFEBCC',     // peach
        cream: '#FFF9D2',    // butter yellow (light page background)
        rose: '#8CC0EB',     // pastel blue (decorations + dark-mode accent)
        night: { DEFAULT: '#000000', card: '#141414' }, // dark mode: black page, near-black cards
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
