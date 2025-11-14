import { defineConfig } from 'vite';

export default defineConfig({
  base: '/map-flood-zone/',
  server: {
    port: 8080,
    open: true,
    host: true
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
    rollupOptions: {
      output: {
        manualChunks: {
          maplibre: ['maplibre-gl'],
          alpine: ['alpinejs']
        }
      }
    }
  },
  optimizeDeps: {
    include: ['maplibre-gl', 'alpinejs']
  }
});
