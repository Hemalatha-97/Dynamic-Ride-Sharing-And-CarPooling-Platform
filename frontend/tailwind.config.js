/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
        "./src/**/**/*.{js,ts,jsx,tsx}"
    ],
    theme: {
        extend: {
            colors: {
                primary: "#310047", // Darker Violet
                secondary: "#4ECDC4", // Mint Green
                accent: "#FF6B6B", // Soft Red for alerts/accents
                "primary-hover": "#250036", // Even Darker Violet
                "secondary-hover": "#3DBEB1", // Darker Mint
                "text-main": "#1e293b", // Slate 800
                "text-muted": "#64748b", // Slate 500
                "bg-light": "#F7F9FC", // Soft off-white
                "bg-dark": "#0f172a", // Slate 900
                "surface": "#ffffff", // White
                "btn-primary": "#310047", // Darker Violet
                "btn-primary-hover": "#250036", // Even Darker Violet
                "btn-secondary": "#4ECDC4", // Mint Green
                "btn-secondary-hover": "#3DBEB1", // Darker Mint
            },
            fontFamily: {
                sans: ['Inter', 'sans-serif'],
            },
            backgroundImage: {
                'hero-gradient': "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
            }
        },
    },
    plugins: [],
}
