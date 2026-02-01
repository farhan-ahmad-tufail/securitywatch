/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                background: '#0a0a0a', // Deep black/gray
                surface: '#121212',    // Slightly lighter for cards
                primary: '#3b82f6',    // Blue
                danger: '#ef4444',     // Red for attacks
                success: '#22c55e',    // Green for safe
                warning: '#eab308',    // Yellow
                neonCyan: '#00f2ff',   // Cyberpunk accent
            },
            animation: {
                'pulse-fast': 'pulse 1s cubic-bezier(0.4, 0, 0.6, 1) infinite',
            }
        },
    },
    plugins: [],
}
