/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          "Inter",
          "-apple-system",
          "BlinkMacSystemFont",
          '"Segoe UI"',
          "Roboto",
          "sans-serif",
        ],
      },
      colors: {
        canvas: "#F7F7F5",
        surface: "#FFFFFF",
        ink: {
          DEFAULT: "#18212F",
          muted: "#526071",
          subtle: "#6E7B8B",
        },
        brand: {
          DEFAULT: "#1E3A5F",
          hover: "#162C49",
          soft: "#EEF3F8",
          border: "#C9D7E6",
        },
        confirmed: {
          bg: "#EDF6F0",
          text: "#1E5C3A",
          border: "#C6E2CF",
        },
        unclear: {
          bg: "#FDF6E7",
          text: "#8A530B",
          border: "#EED7A2",
        },
        missing: {
          bg: "#FAF1F1",
          text: "#8A3030",
          border: "#E7CBCB",
        },
        vague: {
          bg: "#F1F3FA",
          text: "#33457A",
          border: "#D0D8EC",
        },
      },
      boxShadow: {
        card: "0 1px 2px rgba(24, 33, 47, 0.04), 0 1px 3px rgba(24, 33, 47, 0.03)",
        elevated: "0 10px 30px rgba(24, 33, 47, 0.08)",
      },
    },
  },
  plugins: [],
};
