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
        "upu-blue": "#003DA5",
        "upu-gold": "#FFB81C",
        "upu-dark": "#1a1a2e",
      },
    },
  },
  plugins: [],
};
export default config;
