import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { cp, mkdir } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'

const publicRoutes = ['product', 'how-it-works', 'quality', 'pricing', 'journal', 'privacy', 'terms', 'payments', 'en', 'en/product', 'en/how-it-works', 'en/quality', 'en/pricing', 'en/journal', 'en/privacy', 'en/terms', 'en/payments', 'journal/fakt-ne-ssylka-a-otvetstvennost', 'journal/kontent-plan-kak-vybirat-temy', 'journal/chto-proveryaet-ai-redakciya']
const staticRoutePages = () => ({
  name: 'askwise-static-route-pages',
  async closeBundle() {
    const output = resolve(process.cwd(), 'dist')
    await Promise.all(publicRoutes.map(async (route) => {
      const target = resolve(output, route, 'index.html')
      await mkdir(dirname(target), { recursive: true })
      await cp(resolve(output, 'index.html'), target)
    }))
  },
})

// https://vite.dev/config/
export default defineConfig({
  // Askwise is deployed at its own domain; absolute paths work from generated
  // static route pages as well as from the landing page.
  base: '/',
  plugins: [react(), staticRoutePages()],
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
