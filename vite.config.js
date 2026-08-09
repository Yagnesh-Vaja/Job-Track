import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],

  // Vitest reads its config from here too — one config file for build + tests.
  test: {
    environment: "jsdom", // a fake DOM for the tests to render into
    globals: true, // describe/it/expect available without importing
    setupFiles: "./src/test/setup.js",
    css: false, // don't bother processing CSS in tests
    // The default "forks" pool can't spawn workers when the project lives on a
    // OneDrive-synced path on Windows. Threads work fine and start faster.
    pool: "threads",
  },
});
