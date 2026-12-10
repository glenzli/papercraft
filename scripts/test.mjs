import { createServer } from 'vite'

const server = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom' })
const suites = ['locale', 'paper', 'professionalLivery', 'catalog', 'transport', 'physicalTransport', 'collection']

try {
  for (const suite of suites) await server.ssrLoadModule(`/tests/${suite}.test.ts`)
} finally {
  await server.close()
}
