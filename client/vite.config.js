import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Dev: API calls proxy to Express on :4001. Prod: built client served by Express.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": { target: "http://localhost:4001", changeOrigin: true },
      "/images": { target: "http://localhost:4001", changeOrigin: true },
    },
  },
});
