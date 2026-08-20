/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

const base = '/pongpoint/';

export default defineConfig({
  base,
  plugins: [
    react(),
    VitePWA({
      // Kein autoUpdate: ein Deploy würde sonst mitten im Satz neu laden.
      registerType: 'prompt',
      includeAssets: [
        'favicon.ico',
        'favicon-16x16.png',
        'favicon-32x32.png',
        'apple-touch-icon.png',
      ],
      manifest: {
        name: 'PongPoint',
        short_name: 'PongPoint',
        description:
          'Offline-first table tennis scoreboard with touch, keyboard and presenter controls.',
        // Statischer Hinweis wie name und description; die Oberfläche selbst ist umschaltbar.
        lang: 'en',
        start_url: base,
        scope: base,
        display: 'fullscreen',
        orientation: 'landscape',
        background_color: '#071b30',
        theme_color: '#0b2038',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
        ],
      },
    }),
  ],
  server: {
    // damit iPad/iPhone im gleichen WLAN auf den Dev-Server zugreifen können
    host: true,
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
  },
});
