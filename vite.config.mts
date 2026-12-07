import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: "/assets/soluna/",
  publicDir: false,
  build: {
    outDir: path.resolve(__dirname, "assets/soluna"),
    emptyOutDir: true,
    assetsDir: "chunks",
    cssCodeSplit: false,
    sourcemap: false,
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      input: path.resolve(__dirname, "src/features/soluna/main.tsx"),
      output: {
        entryFileNames: "soluna.js",
        chunkFileNames: "chunks/[name]-[hash].js",
        assetFileNames: (assetInfo) => {
          const names = assetInfo.names ?? [];
          const fileName = assetInfo.name ?? names[0] ?? "";
          if (fileName.endsWith(".css")) {
            return "soluna.css";
          }
          return "chunks/[name]-[hash][extname]";
        },
      },
    },
  },
});
