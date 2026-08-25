import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  // Served from https://<user>.github.io/Ex-Alertbook/ on GitHub Pages
  base: process.env.GITHUB_ACTIONS ? "/Ex-Alertbook/" : "/",
  plugins: [react(), tailwindcss()],
});
