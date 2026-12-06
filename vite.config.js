import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import legacy from "@vitejs/plugin-legacy";

export default defineConfig({
  plugins: [
    react(),
    // Older phones (old Android Chrome/WebView, Samsung Internet, iOS 12-14 Safari)
    // can't run the modern bundle and would show a blank page. They get a
    // transpiled + polyfilled copy instead; modern browsers are unaffected.
    // If this plugin is upgraded, refresh the script hashes in vercel.json's CSP
    // from `import { cspHashes } from "@vitejs/plugin-legacy"`.
    legacy({ targets: ["defaults", "chrome >= 61", "safari >= 11", "ios >= 11", "samsung >= 8", "android >= 5", "firefox >= 60"] })
  ],
  server: { port: 5173 }
});
