/** @type {import('tailwindcss').Config} */
// Design tokens are defined as CSS variables in src/styles/tokens.css
// so the brand (colors, radii) can be changed from Settings later
// without touching this file or component code.
function withOpacity(variable) {
  return ({ opacityValue }) =>
    opacityValue !== undefined
      ? `rgb(var(${variable}) / ${opacityValue})`
      : `rgb(var(${variable}))`;
}

module.exports = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: withOpacity("--color-navy"),
          50: withOpacity("--color-navy-50"),
          100: withOpacity("--color-navy-100"),
          700: withOpacity("--color-navy-700"),
          800: withOpacity("--color-navy-800"),
          900: withOpacity("--color-navy-900"),
        },
        lime: {
          DEFAULT: withOpacity("--color-lime"),
          400: withOpacity("--color-lime-400"),
          500: withOpacity("--color-lime-500"),
          600: withOpacity("--color-lime-600"),
        },
        maroon: {
          DEFAULT: withOpacity("--color-maroon"),
          500: withOpacity("--color-maroon-500"),
          600: withOpacity("--color-maroon-600"),
        },
        charcoal: {
          DEFAULT: withOpacity("--color-charcoal"),
          700: withOpacity("--color-charcoal-700"),
          900: withOpacity("--color-charcoal-900"),
        },
        surface: withOpacity("--color-surface"),
        "surface-muted": withOpacity("--color-surface-muted"),
        border: withOpacity("--color-border"),
        success: withOpacity("--color-success"),
        warning: withOpacity("--color-warning"),
        error: withOpacity("--color-error"),
        info: withOpacity("--color-info"),
      },
      fontFamily: {
        arabic: ["var(--font-arabic)", "Tahoma", "sans-serif"],
        latin: ["var(--font-latin)", "system-ui", "sans-serif"],
      },
      borderRadius: {
        sm: "var(--radius-sm)",
        md: "var(--radius-md)",
        lg: "var(--radius-lg)",
        xl: "var(--radius-xl)",
        "2xl": "var(--radius-2xl)",
      },
      boxShadow: {
        soft: "0 2px 8px 0 rgb(15 23 42 / 0.06), 0 1px 2px 0 rgb(15 23 42 / 0.04)",
        card: "0 4px 16px 0 rgb(15 23 42 / 0.08)",
        raised: "0 12px 32px -8px rgb(15 23 42 / 0.16)",
      },
      container: {
        center: true,
        padding: { DEFAULT: "1rem", md: "2rem", lg: "3rem" },
      },
    },
  },
  plugins: [require("tailwindcss-rtl")],
};
