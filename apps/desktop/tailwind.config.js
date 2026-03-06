export default {
  content: ["./src/**/*.{ts,tsx}", "./index.html"],
  theme: {
    extend: {
      colors: {
        workly: {
          bg: "#0F1117",
          surface: "#161821",
          card: "#1A1C28",
          accent: "#6C5CE7",
          green: "#00D68F",
          orange: "#FFAA00",
          red: "#FF6B6B",
        }
      },
      fontFamily: {
        display: ["DM Sans", "sans-serif"],
        body: ["IBM Plex Sans", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      }
    }
  },
  plugins: [],
};
