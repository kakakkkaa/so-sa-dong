import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: '소크라테스 사고 동반자',
        short_name: '사고동반자',
        description:
          '되묻는 질문과 변증법으로 스스로의 결론에 이르게 돕는 철학적 사고 동반자',
        lang: 'ko',
        theme_color: '#1B1E26',
        background_color: '#1B1E26',
        display: 'standalone',
        start_url: '/',
        icons: [
          { src: 'pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png' },
          {
            src: 'pwa-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
    }),
  ],
  // 로컬 개발: 프론트(/api)의 요청을 dev-server.mjs(8787)로 프록시
  server: {
    proxy: {
      '/api': 'http://localhost:8787',
    },
  },
});
