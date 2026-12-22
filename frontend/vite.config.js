import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// إعدادات Vite مع تفعيل إضافة Tailwind CSS الحديثة
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
})