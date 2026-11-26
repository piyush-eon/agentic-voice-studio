const colors = require("./src/constants/colors");

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors,
      borderRadius: {
        tile: "22px",
        card: "18px",
        button: "14px",
        chip: "10px",
        tag: "6px",
      },
    },
  },
  plugins: [],
};
