import { existsSync } from 'node:fs'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath, URL } from 'node:url'

function imageHashRewrite(): Plugin {
  const rewrite = (req: { url?: string }) => {
    if (!req.url) return
    req.url = req.url.replace(/^\/images\/[a-f0-9]{16}\//, '/images/')
  }
  return {
    name: 'image-hash-rewrite',
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        rewrite(req)
        next()
      })
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, _res, next) => {
        rewrite(req)
        next()
      })
    },
  }
}

function cmsSnapshotReady(): Plugin {
  const required = [
    'src/data/generated/services.json',
    'src/data/generated/services-lite.json',
    'src/data/generated/articles.json',
    'src/data/generated/articles-lite.json',
    'src/data/generated/media.json',
    'src/data/generated/pages.json',
  ]
  return {
    name: 'cms-snapshot-ready',
    buildStart() {
      const missing = required.filter((file) => !existsSync(file))
      if (missing.length) {
        throw new Error(
          `CMS snapshot missing (${missing.join(', ')}). Run node scripts/sync-cms.mjs`,
        )
      }
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), imageHashRewrite(), cmsSnapshotReady()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return
          if (id.includes('firebase')) return 'firebase'
          if (id.includes('react-router')) return 'router'
          if (id.includes('lucide-react')) return 'icons'
          if (id.includes('react-dom') || id.includes('/react/')) return 'react'
        },
      },
    },
  },
})
