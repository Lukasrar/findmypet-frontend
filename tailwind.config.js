/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: "#2563EB",
        "primary-hover": "#1D4ED8",
        "primary-soft": "#DBEAFE",
        ink: "#111318",
        graphite: "#2A2E37",
        muted: "#6B7280",
        canvas: "#F7F8FA",
        danger: "#DC2626",
        whatsapp: "#25D366",
        border: {
          DEFAULT: "#EEF0F3",
          strong: "#E5E7EB",
        },
      },
      borderRadius: {
        card: "14px",
        control: "10px",
      },
      fontFamily: {
        sans: ["Inter", "sans-serif"],
      },
    },
  },
  plugins: [],
};
