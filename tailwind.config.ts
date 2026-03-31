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
        anote: {
          navy: "#0a1628",
          blue: "#1e3a5f",
          accent: "#2563eb",
          light: "#60a5fa",
        },
      },
    },
  },
  plugins: [],
};
export default config;
