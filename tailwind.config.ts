import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        luxury: {
          dark: "#121214",
          black: "#0a0a0b",
          gold: "#c5a880",
          "gold-light": "#dfc8a5",
          sand: "#f5f3ef",
          cream: "#faf9f7",
          border: "#262629",
          muted: "#888789",
        },
      },
      fontFamily: {
        serif: ["var(--font-serif)", "Playfair Display", "Didot", "serif"],
        sans: ["var(--font-sans)", "Inter", "sans-serif"],
      },
      letterSpacing: {
        widest2: "0.25em",
        widest3: "0.35em",
      },
    },
  },
  plugins: [],
};
export default config;
