import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  // Served from https://<user>.github.io/Xevents/ on GitHub Pages
  // (the GitHub repo is still named "Xevents" — update this if it's ever renamed to Ex-Alertbook)
  base: process.env.GITHUB_ACTIONS ? "/Xevents/" : "/",
  plugins: [react(), tailwindcss()],
});
