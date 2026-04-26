import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./hooks/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        midnight: "#070b1a",
        abyss: "#0f1630",
        glow: "#45b6ff",
        faith: "#75e2ff",
        wine: "#6d244d",
        gold: "#d8b45f"
      },
      boxShadow: {
        glass: "0 20px 80px rgba(17, 26, 63, 0.32)",
        glow: "0 0 0 1px rgba(138, 201, 255, 0.16), 0 18px 70px rgba(69, 182, 255, 0.16)"
      },
      borderRadius: {
        glass: "30px"
      },
      keyframes: {
        floaty: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-4px)" }
        }
      },
      animation: {
        floaty: "floaty 6s ease-in-out infinite"
      }
    }
  },
  plugins: []
};

export default config;
