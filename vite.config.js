import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { port: 5173 },
  build: { chunkSizeWarningLimit: 1600 },
  // اختبارات المنطق البحت (السعر، الحجز، التقسيم) من غير متصفح
  test: {
    environment: 'node',
    include: ['src/**/*.test.{js,jsx}'],
  },
});
