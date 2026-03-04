import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],

  // Path resolution
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },

  // Build configuration for static hosting
  build: {
    // Output directory
    outDir: 'dist',

    // Generate source maps for debugging
    sourcemap: false,

    // Optimize chunk splitting
    rollupOptions: {
      output: {
        manualChunks: {
          // Vendor chunk for React and router
          'vendor-react': ['react', 'react-dom', 'react-router-dom'],
          // Vendor chunk for Supabase
          'vendor-supabase': ['@supabase/supabase-js'],
          // Vendor chunk for i18n
          'vendor-i18n': ['i18next', 'react-i18next', 'i18next-browser-languagedetector'],
          // Vendor chunk for UI
          'vendor-ui': [
            '@radix-ui/react-select',
            '@radix-ui/react-label',
            '@radix-ui/react-dialog',
            '@radix-ui/react-dropdown-menu',
            '@radix-ui/react-slot',
          ],
          // Vendor chunk for forms
          'vendor-forms': ['react-hook-form', '@hookform/resolvers', 'zod'],
          // Vendor chunk for maps
          'vendor-maps': ['leaflet', 'react-leaflet'],
        },
      },
    },

    // Target modern browsers
    target: 'es2020',
  },

  // Development server configuration
  server: {
    port: 5173,
    strictPort: true,
    host: true,
  },

  // Preview server (for testing production builds locally)
  preview: {
    port: 4173,
    strictPort: true,
    host: true,
  },
});
