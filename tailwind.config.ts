import type { Config } from "tailwindcss";
// @ts-expect-error
import { default as flattenColorPalette } from "tailwindcss/lib/util/flattenColorPalette";
import svgToDataUri from "mini-svg-data-uri";

function addVariablesForColors({ addBase, theme }: any) {
  let allColors = flattenColorPalette(theme("colors"));
  let newVars = Object.fromEntries(
    Object.entries(allColors).map(([key, val]) => [`--${key}`, val])
  );
  addBase({ ":root": newVars });
}

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        border:     "hsl(var(--border))",
        glass: {
          border: "var(--glass-border)",
          bg:     "var(--glass-bg)",
        },
        muted: {
          DEFAULT:    "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        card: {
          DEFAULT:    "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        primary: {
          DEFAULT:    "#FF7A00",
          glow:       "#FFA64D",
          foreground: "#FFFFFF",
          hover:      "#FF8F2B",
          // Readable orange for text and links on light surfaces (AA)
          ink:        "#B93C0B",
          // Solid orange for large panels carrying white text (AA)
          deep:       "#D4400F",
        },
        accent: {
          blue:  "#3B82F6",
          amber: "#F59E0B",
          slate: "#64748B",
        },
        // Refined Light Slate-Gray scale for architectural accents & pills
        steel: {
          50:  "#F8FAFC",
          100: "#F1F5F9",
          200: "#E2E8F0",
          300: "#CBD5E1",
          400: "#94A3B8",
          500: "#64748B",
          600: "#475569",
          700: "#334155",
          800: "#1E293B",
          900: "#0F172A",
        },
        // Backward-compatible aliases mapped to cool slate neutrals
        parchment: {
          50:  "#F8FAFC",
          100: "#F1F5F9",
          200: "#E2E8F0",
          300: "#CBD5E1",
          400: "#94A3B8",
          500: "#64748B",
          600: "#475569",
          700: "#334155",
          800: "#1E293B",
          900: "#0F172A",
        },
        espresso: {
          50:  "#F8FAFC",
          100: "#F1F5F9",
          900: "#0F172A",
        },
      },
      fontFamily: {
        display: ["var(--font-fraunces)", "Fraunces", "Georgia", "serif"],
        sans:    ["var(--font-inter)", "Inter", "system-ui", "sans-serif"],
        mono:    ["var(--font-jetbrains-mono)", "JetBrains Mono", "monospace"],
      },
      fontSize: {
        "display-xl":  ["clamp(3rem, 7vw, 5.75rem)", { lineHeight: "0.98", letterSpacing: "-0.04em" }],
        "display-lg":  ["clamp(2.5rem, 5vw, 4.25rem)", { lineHeight: "1.02", letterSpacing: "-0.035em" }],
        "display-md":  ["clamp(2rem, 3.6vw, 3rem)",    { lineHeight: "1.06", letterSpacing: "-0.03em" }],
        "display-sm":  ["clamp(1.5rem, 2.4vw, 2rem)",  { lineHeight: "1.12", letterSpacing: "-0.02em" }],
      },
      borderRadius: {
        lg:   "var(--radius)",
        md:   "calc(var(--radius) - 1px)",
        sm:   "calc(var(--radius) - 2px)",
        xl:   "calc(var(--radius) + 2px)",
        "2xl":"calc(var(--radius) + 4px)",
        "3xl":"calc(var(--radius) + 8px)",
        "4xl":"calc(var(--radius) + 12px)",
      },
      boxShadow: {
        subtle:     "0 1px 2px rgba(15, 23, 42, 0.05)",
        card:       "0 1px 2px rgba(15, 23, 42, 0.05)",
        "card-lg":  "0 12px 32px -16px rgba(15, 23, 42, 0.18)",
        warm:       "0 1px 2px rgba(15, 23, 42, 0.05)",
        "warm-lg":  "0 12px 32px -16px rgba(15, 23, 42, 0.18)",
      },
      transitionTimingFunction: {
        brand: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
      keyframes: {
        "fade-up": {
          "0%":   { opacity: "0", transform: "translateY(20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in": {
          from: { opacity: "0" },
          to:   { opacity: "1" },
        },
        "slide-right": {
          "0%":   { transform: "scaleX(0)", transformOrigin: "left" },
          "100%": { transform: "scaleX(1)", transformOrigin: "left" },
        },
        "number-up": {
          "0%":   { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "fade-up":     "fade-up 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards",
        "fade-in":     "fade-in 0.4s ease-out forwards",
        "slide-right": "slide-right 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards",
      },
    },
  },
  plugins: [
    require("tailwindcss-animate"),
    addVariablesForColors,
    function ({ matchUtilities, theme }: any) {
      matchUtilities(
        {
          "bg-dot": (value: any) => ({
            backgroundImage: `url("${svgToDataUri(
              `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="16" height="16" fill="none"><circle fill="${value}" cx="10" cy="10" r="1.5"></circle></svg>`
            )}")`,
          }),
        },
        { values: flattenColorPalette(theme("backgroundColor")), type: "color" }
      );
    },
  ],
};

export default config;
