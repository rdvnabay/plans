import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      "@personalhub/api-client": path.resolve(__dirname, "../../packages/api-client/src"),
      "@personalhub/shared": path.resolve(__dirname, "../../packages/shared/src"),
      "@personalhub/ui": path.resolve(__dirname, "../../packages/ui"),
      "@personalhub/ui-tokens": path.resolve(__dirname, "../../packages/ui-tokens/src"),
    },
  },
  server: {
    port: 3000,
  },
});
