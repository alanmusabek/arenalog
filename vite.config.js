import { readFileSync } from "node:fs";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Creates dist/sw.js from src/sw.js during "npm run build".
// Built files have random names (assets/index-a1b2c3.js), so the real list of files is
// written into the service worker, plus a new version number for every build.
function serviceWorker() {
  return {
    name: "service-worker",
    apply: "build",
    enforce: "post",
    generateBundle(options, bundle) {
      const code = readFileSync("src/sw.js", "utf8")
        .replace("__VERSION__", Date.now())
        .replace("__BUILD_FILES__", JSON.stringify(Object.keys(bundle)));
      this.emitFile({ type: "asset", fileName: "sw.js", source: code });
    },
  };
}

export default defineConfig({
  plugins: [react(), serviceWorker()],
  base: "./", // relative paths: works on GitHub Pages under /repo-name/
  build: {
    // Firebase is big and changes rarely, so it gets its own file that browsers can keep cached.
    rollupOptions: { output: { manualChunks: { firebase: ["firebase/app", "firebase/auth", "firebase/firestore"] } } },
    chunkSizeWarningLimit: 700,
  },
  test: {
    environment: "jsdom",
    setupFiles: "./tests/setup.js",
  },
});
