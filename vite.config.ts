import { defineConfig, type ProxyOptions, type ViteDevServer } from 'vite'
import react from '@vitejs/plugin-react'
import themePlugin from '@replit/vite-plugin-shadcn-theme-json'
import path, { dirname } from 'path'
import runtimeErrorOverlay from '@replit/vite-plugin-runtime-error-modal'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)
const projectApiPath = new RegExp('^/api/public/(?:projects(?:/[a-fA-F0-9-]+)?|photos/[a-fA-F0-9-]+)(?:\\?.*)?$')

function restrictProjectProxy(server: Pick<ViteDevServer, 'middlewares'>) {
  server.middlewares.use((request, response, next) => {
    if (!projectApiPath.test(request.url ?? '') || request.method === 'GET' || request.method === 'HEAD') {
      return next()
    }
    response.writeHead(405, { Allow: 'GET, HEAD' }).end()
  })
}

const projectProxy: ProxyOptions = {
  target: 'https://api.ahlehadeeshyd.com',
  changeOrigin: true,
  configure(proxy) {
    proxy.on('proxyReq', (request) => {
      request.removeHeader('cookie')
      request.removeHeader('authorization')
    })
  },
}

export default defineConfig({
  plugins: [react(), runtimeErrorOverlay(), themePlugin(), {
    name: 'read-only-project-proxy',
    configureServer: restrictProjectProxy,
    configurePreviewServer: restrictProjectProxy,
  }],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
      '@shared': path.resolve(__dirname, 'shared'),
    },
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
  server: {
    host: '127.0.0.1',
    port: 5174,
    strictPort: true,
    proxy: { [projectApiPath.source]: projectProxy },
  },
  preview: {
    host: '127.0.0.1',
    port: 4173,
  },
})
