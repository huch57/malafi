module.exports = {
  content: ["./app/**/*.{js,jsx}", "./components/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "var(--color-ink)",
        panel: "var(--color-panel)",
        line: "var(--color-line)",
        brand: "#2563EB",
        cyan: "#06B6D4",
        mint: "#10B981",
        muted: "var(--color-muted)",
      },
      fontFamily: { sans: ["var(--font-arabic)", "system-ui", "sans-serif"] },
    },
  },
  plugins: [],
};
