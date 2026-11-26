const colors = require("./src/constants/colors");

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  // The app is light only (userInterfaceStyle in app.json). On web NativeWind can only apply
  // that fixed scheme in "class" mode; the default "media" mode throws on the upgrade page.
  darkMode: "class",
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
