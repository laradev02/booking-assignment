import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx,scss}"],
  theme: {
    extend: {
      colors: {
        neutral: {
          100: "#F3F3F3",
          200: "#C6C6C6",
          300: "#5E5E5E",
          400: "#1F1F1F",
        },
        ink: "#1F1F1F",
        muted: "#5E5E5E",
        line: "#C6C6C6",
        surface: "#F3F3F3",
        overlay: "rgba(0,0,0,0.5)",
        success: {
          DEFAULT: "#127310",
          light: "#EDFAEC",
        },
        danger: "#E02626",
      },
      fontFamily: {
        sans: ["var(--font-roboto)", "Roboto", "system-ui", "sans-serif"],
        serif: ["var(--font-playfair)", "'Playfair Display'", "Georgia", "serif"],
      },
      fontSize: {
        eyebrow: ["13px", { lineHeight: "16px", letterSpacing: "0.2px", fontWeight: "600" }],
        body: ["16px", { lineHeight: "24px", letterSpacing: "0.2px" }],
        display: ["23px", { lineHeight: "1", letterSpacing: "0.2px" }],
      },
      boxShadow: {
        card: "0px 4px 18px 0px rgba(0,0,0,0.1)",
      },
      maxWidth: {
        modal: "860px",
        shell: "1440px",
      },
    },
  },
  plugins: [],
};

export default config;
