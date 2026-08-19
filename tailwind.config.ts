import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        background: "#0a0c10",
        surface: "#161b22",
        "surface-container": "#161b22",
        "surface-container-low": "#0f141b",
        "surface-container-high": "#252a32",
        "on-background": "#dee2ec",
        "on-surface": "#dee2ec",
        "on-surface-variant": "#c2c6d6",
        outline: "#8c909f",
        "outline-variant": "#30363d",
        primary: "#4d8eff",
        "on-primary": "#00204a",
        "primary-container": "#1b3a73",
        secondary: "#a855f7",
        "on-secondary-container": "#e9d9ff",
        "secondary-container": "#3c1a6b",
      },
      spacing: {
        "container-max": "1120px",
        "margin-desktop": "40px",
        "margin-mobile": "20px",
        "section-gap": "80px",
        gutter: "24px",
        "element-gap": "24px",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "sans-serif"],
        mono: ["var(--font-jetbrains-mono)", "monospace"],
      },
      fontSize: {
        display: ["48px", { lineHeight: "1.1", letterSpacing: "-0.02em", fontWeight: "700" }],
        "headline-lg": ["32px", { lineHeight: "1.2", letterSpacing: "-0.01em", fontWeight: "600" }],
        "headline-md": ["24px", { lineHeight: "1.3", fontWeight: "600" }],
        "body-lg": ["18px", { lineHeight: "1.6", fontWeight: "400" }],
        "label-md": ["14px", { lineHeight: "1.4", letterSpacing: "0.05em", fontWeight: "500" }],
        caption: ["12px", { lineHeight: "1.4", fontWeight: "400" }],
      },
      keyframes: {
        "slide-up": {
          from: { opacity: "0", transform: "translateY(16px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "slide-up": "slide-up 0.4s ease-out forwards",
      },
    },
  },
  plugins: [],
};

export default config;
