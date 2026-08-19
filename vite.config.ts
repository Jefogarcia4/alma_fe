import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { '@': path.resolve(import.meta.dirname, './src') },
  },
  server: {
    port: 5173,

    // Falla en vez de saltar a otro puerto: la lista de CORS del API sólo permite el 5173.
    strictPort: true,
  },
  preview: { port: 4173, strictPort: true },
})
