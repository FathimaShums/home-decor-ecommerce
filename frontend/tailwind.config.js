/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                primary: {
                    50: '#fef3e2',
                    100: '#fce7c5',
                    200: '#f9d08b',
                    300: '#f6b851',
                    400: '#f3a017',
                    500: '#e88d0c',
                    600: '#c87109',
                    700: '#a05407',
                    800: '#783d04',
                    900: '#502602',
                },
                secondary: {
                    50: '#e6f7f7',
                    100: '#cceeee',
                    200: '#99dddd',
                    300: '#66cccc',
                    400: '#33bbbb',
                    500: '#00aaaa',
                    600: '#008888',
                    700: '#006666',
                    800: '#004444',
                    900: '#002222',
                },
            },
            fontFamily: {
                sans: ['Inter', 'sans-serif'],
                display: ['Outfit', 'sans-serif'],
            },
        },
    },
    plugins: [],
}
