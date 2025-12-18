/** @type {import('tailwindcss').Config} */
module.exports = {
    content: ["./*.{html,js}"],
    theme: {
        extend: {
            fontFamily: {
                sans: ['"Outfit"', 'sans-serif'],
                display: ['"Press Start 2P"', 'cursive'], // Keeping the pixel font for headers/accents if needed
            },
            colors: {
                brand: {
                    50: '#eff4ff',
                    100: '#dbe6fe',
                    200: '#bfd3fe',
                    300: '#93bbfd',
                    400: '#609afa',
                    500: '#3b82f6',
                    600: '#2563eb',
                    700: '#1d4ed8',
                    800: '#1e40af',
                    900: '#1e3a8a',
                    950: '#172554',
                },
                accent: {
                    light: '#36c1f5',
                    DEFAULT: '#10aae6',
                    dark: '#047098',
                }
            },
            container: {
                center: true,
                padding: '1.5rem',
            },
        },
    },
    plugins: [],
}
