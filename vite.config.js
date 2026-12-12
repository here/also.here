import { defineConfig } from "vite";
import { cloudflare } from "@cloudflare/vite-plugin";

// Worker only: no client build. The site itself is proxied from GitHub Pages.
export default defineConfig({
  plugins: [cloudflare()],
});
