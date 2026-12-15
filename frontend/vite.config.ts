import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    host: "0.0.0.0",
    port: 5173,
    strictPort: true,
    // O preview do ambiente usa um host externo; em desenvolvimento liberamos o acesso.
    allowedHosts: true,
    proxy: {
      "/api": {
        target: "http://localhost:3333",
        changeOrigin: true,
      },
      "/socket.io": {
        target: "http://localhost:3333",
        changeOrigin: true,
        ws: true,
      },
      "/uploads": {
        target: "http://localhost:3333",
        changeOrigin: true,
      },
    },
  },
  preview: {
    host: "0.0.0.0",
    port: 4173,
  },
});
