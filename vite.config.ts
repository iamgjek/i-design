import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import sendEmail from './api/send-email.js'

export default defineConfig({
  build: { manifest: true },
  plugins: [
    react(),
    {
      name: 'local-contact-api',
      configureServer(server) {
        const env = loadEnv(server.config.mode, server.config.envDir, 'RESEND_')
        for (const [key, value] of Object.entries(env)) process.env[key] ??= value
        server.middlewares.use('/api/send-email', sendEmail)
      },
    },
  ],
})
