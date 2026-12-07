import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  // Caminhos relativos: o build funciona em qualquer subpasta do GitHub Pages
  // sem depender do nome do repositório. Ver PRD, "Requisitos de Sistema".
  base: './',
  plugins: [react(), tailwindcss()],
})
