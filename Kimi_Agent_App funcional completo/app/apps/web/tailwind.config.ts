import type { Config } from "tailwindcss";

// MyDocSecure Design Language (MDL) — Calm Enterprise
// Paleta (docs/02-architecture/05-FRONTEND)
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#1d4ed8", // Deep Blue
          50: "#eff6ff",
          100: "#dbeafe",
          600: "#1d4ed8",
          700: "#1e40af",
          900: "#1e3a8a",
        },
        slate: {
          DEFAULT: "#64748b",
        },
        accent: {
          DEFAULT: "#059669", // Emerald Green
          50: "#ecfdf5",
          600: "#059669",
          700: "#047857",
        },
        background: "#f8fafc", // Very Light Gray
        card: "#ffffff",
        warning: {
          DEFAULT: "#d97706", // Soft Amber
          50: "#fffbeb",
        },
        danger: {
          DEFAULT: "#dc2626", // Muted Red
          50: "#fef2f2",
        },
        success: {
          DEFAULT: "#16a34a", // Soft Green
          50: "#f0fdf4",
        },
      },
      borderRadius: {
        mdl: "14px", // cantos 12–16px
      },
      boxShadow: {
        soft: "0 1px 2px rgba(15, 23, 42, 0.04), 0 4px 16px rgba(15, 23, 42, 0.06)",
        lift: "0 2px 6px rgba(15, 23, 42, 0.06), 0 12px 32px rgba(15, 23, 42, 0.1)",
      },
    },
  },
  plugins: [],
};

export default config;
