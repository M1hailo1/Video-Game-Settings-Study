import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  // relative paths so the build works under /Video-Game-Settings-Study/ on GitHub Pages
  // (fine with the hash router, every page is index.html)
  base: './',
})
