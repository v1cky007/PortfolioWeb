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
})
