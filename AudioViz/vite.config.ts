import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // Must match the GitHub repository name, because GitHub Pages
  // serves the site from https://<username>.github.io/AudioVis/
  base: '/AudioVis/',
  plugins: [react()],
})
