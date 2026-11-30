import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // Relative asset paths work both on GitHub Pages (a project subpath) and
  // on the future custom domain at the site root.
  base: './',
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        // The pipeline dashboard API listens on WEB_API_PORT (4310 by default).
        target: 'http://127.0.0.1:4310',
        changeOrigin: true,
      },
    },
  },
})
