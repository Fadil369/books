import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// Relative base so the build works on any GitHub Pages path (user.github.io/brainsait-books/).
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
})
