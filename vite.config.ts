import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    host: true, // lắng nghe mọi địa chỉ mạng (0.0.0.0)
    allowedHosts: true, // cho phép truy cập qua tên miền bất kỳ (preview)
    // Chuyển tiếp mọi request /api sang backend Spring Boot chạy ở cổng 8080
    // => Không cần lo lỗi CORS khi develop
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
    },
  },
})
