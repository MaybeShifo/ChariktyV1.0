import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        sand: "#F4EFE7",
        ink: "#171717",
        gold: "#B68C3A",
        teal: "#0E5E6F",
        coral: "#E07A5F"
      },
      boxShadow: {
        card: "0 18px 60px rgba(23, 23, 23, 0.08)"
      },
      backgroundImage: {
        "grid-fade":
          "linear-gradient(rgba(23,23,23,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(23,23,23,0.04) 1px, transparent 1px)"
      },
      fontFamily: {
        sans: ["var(--font-inter)"],
        display: ["var(--font-space-grotesk)"]
      }
    }
  },
  plugins: []
};

export default config;
