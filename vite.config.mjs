import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const proxy = { '/api': 'http://localhost:3000' };
export default defineConfig({
  plugins: [react()],
  base: './',
  css: { preprocessorOptions: { scss: {
    loadPaths: ['node_modules'], quietDeps: true, silenceDeprecations: ['import']
  } } },
  server: { port: 5173, strictPort: true, proxy },
  preview: { port: 4173, strictPort: true, proxy }
});
