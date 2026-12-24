import { defineConfig } from 'vite';
import preact from '@preact/preset-vite';

export default defineConfig({
  base: './',
  plugins: [preact()],
  build: { target: ['es2022', 'safari16.4'], chunkSizeWarningLimit: 2000 },
  worker: { format: 'es' },
});
