import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

function localApiPlugin(mode: string): Plugin {
  return {
    name: 'local-api-send-email',
    configureServer(server) {
      const env = loadEnv(mode, process.cwd(), '')
      if (env.SMTP_USER && !process.env.SMTP_USER) process.env.SMTP_USER = env.SMTP_USER
      if (env.SMTP_PASS && !process.env.SMTP_PASS) process.env.SMTP_PASS = env.SMTP_PASS

      server.middlewares.use('/api/send-email', (req, res, next) => {
        if (req.method !== 'POST') return next()
        let raw = ''
        req.on('data', (chunk) => {
          raw += chunk
        })
        req.on('end', async () => {
          try {
            const body = raw ? JSON.parse(raw) : {}
            const mod = await server.ssrLoadModule('/api/send-email.ts')
            const handler = mod.default
            await handler(
              { method: 'POST', body },
              {
                status: (code: number) => ({
                  json: (data: unknown) => {
                    res.statusCode = code
                    res.setHeader('Content-Type', 'application/json')
                    res.end(JSON.stringify(data))
                  },
                }),
              },
            )
          } catch (err) {
            res.statusCode = 500
            res.setHeader('Content-Type', 'application/json')
            res.end(
              JSON.stringify({
                sent: false,
                error: err instanceof Error ? err.message : 'Local API error',
              }),
            )
          }
        })
      })
    },
  }
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), localApiPlugin(mode)],
}))
