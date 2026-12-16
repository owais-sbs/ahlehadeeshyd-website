import { defineConfig, type ProxyOptions, type ViteDevServer } from 'vite'
import react from '@vitejs/plugin-react'
import themePlugin from '@replit/vite-plugin-shadcn-theme-json'
import path, { dirname } from 'path'
import runtimeErrorOverlay from '@replit/vite-plugin-runtime-error-modal'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)
const projectApiPath = new RegExp('^/api/public/(?:projects(?:/[a-fA-F0-9-]+)?|photos/[a-fA-F0-9-]+)(?:\\?.*)?$')
const fatwaPath = /^\/(?:data\/fatwas\.json|sitemap-fatwa\.xml)(?:\?.*)?$/

function restrictPublicProxy(server: Pick<ViteDevServer, 'middlewares'>) {
  server.middlewares.use((request, response, next) => {
    const url = request.url ?? ''
    if ((!projectApiPath.test(url) && !fatwaPath.test(url)) || request.method === 'GET' || request.method === 'HEAD') {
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

const publicProxy = {
  [projectApiPath.source]: projectProxy,
  [fatwaPath.source]: {
    ...projectProxy,
    target: process.env.FATWA_API_ORIGIN ?? projectProxy.target,
    rewrite: (url: string) => url.startsWith('/sitemap-fatwa.xml')
      ? '/api/public/fatwas/sitemap.xml'
      : '/api/public/fatwas',
  },
}

export default defineConfig({
  plugins: [react(), runtimeErrorOverlay(), themePlugin(), {
    name: 'read-only-public-proxy',
    configureServer: restrictPublicProxy,
    configurePreviewServer: restrictPublicProxy,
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
    proxy: publicProxy,
  },
  preview: {
    host: '127.0.0.1',
    port: 4173,
    proxy: publicProxy,
  },
})
