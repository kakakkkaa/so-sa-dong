/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: '#1B1E26' },
        surface: '#232733',
        surface2: '#2C313D',
        line: '#343A47',
        text: '#E8E4DA',
        muted: '#9A968B',
        faint: '#6A6760',
        thesis: '#7BA0C9', // 正
        antithesis: '#C68F63', // 反
        synth: '#C9B27E', // 合
      },
      fontFamily: {
        serif: ['"Noto Serif KR"', 'Fraunces', 'ui-serif', 'Georgia', 'serif'],
        sans: [
          '"Pretendard Variable"',
          'Pretendard',
          'ui-sans-serif',
          'system-ui',
          'sans-serif',
        ],
      },
    },
  },
  plugins: [],
};
