import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { readdirSync, existsSync } from 'node:fs'

// Liste des médias présents dans public/media : déposer <id>.mp4 ou <id>.jpg suffit, rien d'autre à modifier.
function mediaManifest() {
  const id = 'virtual:aureus-media'
  const list = (dir: string, ext: string) => existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith(ext)).map((f) => f.slice(0, -ext.length)) : []
  return {
    name: 'aureus-media',
    resolveId: (s: string) => (s === id ? '\0' + id : undefined),
    load: (s: string) => s === '\0' + id
      ? `export const VIDEOS = new Set(${JSON.stringify(list('public/media/exercises', '.mp4'))}); export const BANNERS = new Set(${JSON.stringify(list('public/media/banners', '.jpg'))});`
      : undefined,
  }
}

// GitHub Pages sert l'app sous /aureus-health/
export default defineConfig({
  base: '/aureus-health/',
  plugins: [
    react(),
    mediaManifest(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.png', 'icons/apple-touch-icon.png'],
      manifest: {
        name: 'Aureus Health',
        short_name: 'Aureus',
        description: 'Entraînement et nutrition personnalisés',
        lang: 'fr',
        theme_color: '#0A0A0B',
        background_color: '#0A0A0B',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/aureus-health/',
        scope: '/aureus-health/',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Les médias ne sont pas préchargés : mis en cache au premier affichage, puis dispo hors ligne.
        globPatterns: ['**/*.{js,css,html,png,svg,woff2,json}'],
        globIgnores: ['media/**'],
        runtimeCaching: [{
          urlPattern: ({ url }) => url.pathname.includes('/media/'),
          handler: 'CacheFirst',
          options: { cacheName: 'aureus-media', rangeRequests: true, cacheableResponse: { statuses: [0, 200] }, expiration: { maxEntries: 400 } },
        }],
      },
    }),
  ],
})
