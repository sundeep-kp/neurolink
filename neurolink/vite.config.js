import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 5174,

    // Only the hostname – no "https://"
    allowedHosts: ["winded-overpresumptuous-jami.ngrok-free.dev"],

    proxy: {
      "/api": {
        target: "http://localhost:3000",
        changeOrigin: true,
      }
    }
  }
});
