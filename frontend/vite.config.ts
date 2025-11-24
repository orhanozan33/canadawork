import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 5173,
    allowedHosts: [
      'tannic-zulma-succinic.ngrok-free.dev',
      '.ngrok-free.dev',
      '.ngrok.io',
    ],
    proxy: {
      "/api": {
        target: "http://localhost:4000",
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path.replace(/^\/api/, '/api'),
        configure: (proxy, _options) => {
          proxy.on('error', (err, _req, res) => {
            console.log('proxy error', err);
          });
          proxy.on('proxyReq', (proxyReq, req, _res) => {
            console.log('Sending Request to the Target:', req.method, req.url);
          });
          proxy.on('proxyRes', (proxyRes, req, _res) => {
            console.log('Received Response from the Target:', proxyRes.statusCode, req.url);
          });
        },
      },
      // Facebook bot ve diğer crawler'lar için /ilan route'unu backend'e yönlendir
      // Tüm /ilan request'leri backend'e gidecek, backend bot'u algılayacak
      "/ilan": {
        target: "http://localhost:4000",
        changeOrigin: true,
        secure: false,
        // User-Agent header'ını koru
        headers: {
          "Connection": "keep-alive",
        },
      },
    },
  },
})
