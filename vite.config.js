import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  // Relative Pfade: läuft auf Vercel unter / und auf der THA-Plattform unter /api/bafoeg/app/
  base: './',
  plugins: [react()],
})
