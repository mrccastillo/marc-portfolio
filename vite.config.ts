import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { createTestimonialApi, handleTestimonialRequest, isTestimonialApiRequest } from './server/testimonials.ts'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), ['MONGODB_', 'CLOUDINARY_'])

  return {
    base: './',
    plugins: [react(), tailwindcss(), {
      name: 'testimonial-api',
      configureServer(server) {
        const api = createTestimonialApi(env)
        server.middlewares.use((request, response, next) => {
          if (isTestimonialApiRequest(request)) void handleTestimonialRequest(api, request, response)
          else next()
        })
        server.httpServer?.once('close', api.close)
      },
    }],
    server: {
      fs: {
        deny: [
          '.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/server/**', '**/api/**',
          '**/.testimonial-data/**', '**/*.{sqlite,sqlite-wal,sqlite-shm,sqlite-journal}',
        ],
      },
    },
    build: {
      rollupOptions: { input: { portfolio: 'index.html', testimonial: 'testimonial.html' } },
    },
  }
})
