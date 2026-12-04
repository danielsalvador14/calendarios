import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  // Rutas relativas: GitHub Pages sirve la app en una subcarpeta (/calendarios/).
  base: './',
  plugins: [react(), tailwindcss()],
});
