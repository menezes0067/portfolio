import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  // Caminhos relativos: o build funciona na raiz de um domínio ou em uma subpasta (GitHub Pages).
  base: './',
  plugins: [react(), tailwindcss()],
});
