import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./components/**/*.{js,ts,jsx,tsx,mdx}", "./app/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        mist: "#FAFAF8",
        pine: "#141414",
        filament: "#F04A0A",
      },
    },
  },
  plugins: [],
};
export default config;
