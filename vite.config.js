import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import path from "path";
import { fileURLToPath } from "url";
import { defineConfig } from "vite";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default defineConfig({
  resolve: {
    alias: {
      // match your actual folder: src/libs/...
      "wawa-lipsync": path.resolve(__dirname, "src/libs/wawa-lipsync/src"),
    },
  },
  plugins: [react(), tailwindcss()],
});
