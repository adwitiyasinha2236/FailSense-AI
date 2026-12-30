import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./lib/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "#171717",
        paper: "#F8F9FB",
        brand: "#2563EB",
        success: "#16A34A",
        warning: "#F59E0B",
        critical: "#DC2626",
      },
      boxShadow: {
        soft: "0 18px 50px rgba(23, 23, 23, 0.06)",
        card: "0 3px 14px rgba(23, 23, 23, 0.04), 0 1px 3px rgba(23, 23, 23, 0.03)",
      },
      fontFamily: {
        sans: ["Inter Variable", "Arial", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
