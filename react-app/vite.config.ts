import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "node:path";

export default defineConfig({
  root: path.resolve(__dirname),
  base: "/react-assets/",
  plugins: [react(), tailwindcss()],
  build: {
    outDir: path.resolve(__dirname, "../public/react-build"),
    emptyOutDir: true
  }
});
