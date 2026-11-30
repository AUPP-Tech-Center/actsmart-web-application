import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          blue: "#142562",
          blueHover: "#0e1a47",
          green: "#009639",
          greenHover: "#007a2e",
          yellow: "#ffd300",
          yellowHover: "#e6be00",
          sky: "#8fc7ea",
          skyLight: "#f0f7fc",
          bg: "#f4f7fb",
          surface: "#ffffff",
          ink: "#142562",
          body: "#1e293b",
          muted: "#5a6878",
          line: "#e2e8f0",
          lineLight: "#edf2f7",
          error: "#dc2626",
        },
      },
      fontFamily: {
        sans: ["var(--font-ubuntu)", "Ubuntu", "Kantumruy Pro", "sans-serif"],
        khmer: ["var(--font-kantumruy)", "Kantumruy Pro", "sans-serif"],
      },
      boxShadow: {
        card: "0 20px 50px rgba(20, 37, 98, 0.07)",
        cardHover: "0 24px 60px rgba(20, 37, 98, 0.12)",
        subtle: "0 4px 12px rgba(20, 37, 98, 0.03)",
      },
      borderRadius: {
        card: "16px",
      },
    },
  },
  plugins: [],
};

export default config;
