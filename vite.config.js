import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  // Served from https://<user>.github.io/Exalert/ on GitHub Pages
  // (must match the current GitHub repo name exactly — update if renamed again)
  base: process.env.GITHUB_ACTIONS ? "/Exalert/" : "/",
  plugins: [react(), tailwindcss()],
});
