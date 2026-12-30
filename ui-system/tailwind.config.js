/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        tech: {
          primary: '#3b82f6', // Blue (Normal)
          success: '#10b981', // Emerald (Success / Optimal)
          warning: '#f59e0b', // Amber (Warning / Lampu Aktif)
          danger: '#ef4444',  // Red (Danger / Kritis)
          bg: '#f8fafc',      // Slate-50 (Surface)
        },
        'brand-warning': '#f59e0b',
      },
      spacing: {
        'safe-area': '1.25rem', // Padding standar untuk kenyamanan mobile
        'safe-pad': '1.25rem',  // Tugas 5.C: Jarak safe-pad
      },
    },
  },
  plugins: [],
};
