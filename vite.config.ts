import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // GitHub Pages serves the app from /<repository>/. Override with VITE_BASE if the repo is renamed.
  base: process.env.VITE_BASE ?? '/kampagnen-studio/',
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      // The studio, and the landing page of a campaign as its own small page (no studio code in its bundle).
      input: {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        landingpage: fileURLToPath(new URL('./landingpage.html', import.meta.url)),
      },
    },
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})
