import { fileURLToPath, URL } from "node:url"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  build: {
    sourcemap: false,
    rolldownOptions: {
      output: {
        // Strip console.* and debugger statements from production builds
        minify: {
          compress: { dropConsole: true, dropDebugger: true },
        },
        comments: { legal: false },
      },
    },
  },
  // Vitest (npm test)
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test/setup.js"],
    css: false,
    // Dummy EmailJS values so the contact form takes its "configured" path in tests
    env: {
      VITE_EMAILJS_SERVICE_ID: "test-service",
      VITE_EMAILJS_TEMPLATE_ID: "test-template",
      VITE_EMAILJS_PUBLIC_KEY: "test-public-key",
    },
  },
})
