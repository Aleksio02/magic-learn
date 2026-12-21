import { createServer } from 'vite'
import type { FullConfig } from '@playwright/test'

export default async function startFrontend(config: FullConfig) {
  const url = new URL(config.projects[0].use.baseURL!)
  process.env.VITE_API_URL = '/__test_api'
  process.env.VITE_CATALOG_SCENARIO = ''
  const server = await createServer({
    server: { host: url.hostname, port: Number(url.port), strictPort: true, open: false },
  })
  await server.listen()
  return async () => {
    await server.close()
  }
}
