/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        space: {
          900: '#090a0f',
          800: '#12141d',
          700: '#1b1e2b',
          600: '#25293c',
        },
        neon: {
          blue: '#00f0ff',
          purple: '#b000ff',
          pink: '#ff00aa',
        }
      },
      fontFamily: {
        sans: ['"DM Sans"', 'sans-serif'],
        heading: ['"Bebas Neue"', 'cursive'],
        serif: ['"Cormorant"', 'serif'],
      }
    },
  },
  plugins: [],
}
