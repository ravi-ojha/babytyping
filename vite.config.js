import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg'],
      manifest: {
        name: 'Baby Typing',
        short_name: 'Baby Typing',
        description: 'A toddler-safe keyboard where every letter reveals a familiar object.',
        theme_color: '#0f1729',
        background_color: '#0f1729',
        display: 'standalone',
        icons: [
          {
            src: 'favicon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,json,svg,woff2}'],
      },
    }),
  ],
});
