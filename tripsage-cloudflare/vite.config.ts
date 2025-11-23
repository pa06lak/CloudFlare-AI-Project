import path from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { cloudflare } from "@cloudflare/vite-plugin";
import tailwindcss from "@tailwindcss/vite";

const useRemoteDev = process.env.CLOUDFLARE_DEV_REMOTE === "true";

export default defineConfig({
  plugins: [
    cloudflare({
      // Default to local mode to avoid workers.dev subdomain requirements in dev.
      dev: { remote: useRemoteDev }
    }),
    react(),
    tailwindcss()
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src")
    }
  }
});
