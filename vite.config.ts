import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Relative base so the build works on GitHub Pages (/designHomes/) and on a custom domain.
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  // three.js is lazy-loaded in its own chunk; it's expected to be large.
  build: { chunkSizeWarningLimit: 1000 },
})
