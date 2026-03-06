import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const supabaseUrl = env.VITE_SUPABASE_URL || '';

  // Build CSP connect-src to include the configured Supabase origin
  const connectSources = ["'self'", 'https://*.supabase.co', 'https://*.tile.openstreetmap.org'];
  if (supabaseUrl && !supabaseUrl.includes('placeholder')) {
    connectSources.push(supabaseUrl);
  }
  // Allow Vite HMR websockets in dev
  if (mode !== 'production') {
    connectSources.push('ws:');
  }

  // Production: strict script-src.
  // Dev: Vite's module system uses inline scripts and new Function() for HMR/transforms.
  const scriptSrc = mode === 'production'
    ? "script-src 'self'"
    : "script-src 'self' 'unsafe-inline' 'unsafe-eval'";

  const csp = [
    "default-src 'self'",
    scriptSrc,
    "style-src 'self' 'unsafe-inline'",
    "font-src 'self'",
    "img-src 'self' https: data:",
    `connect-src ${connectSources.join(' ')}`,
    "frame-ancestors 'none'",
  ].join('; ');

  return {
  // Base path for GitHub Pages deployment (repo name)
  base: mode === 'production' ? '/miss-elasmo-db/' : '/',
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
    host: true, // Intentional: enables LAN access for testing on mobile devices
    headers: {
      'Content-Security-Policy': csp,
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
      'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
    },
  },

  // Preview server (for testing production builds locally)
  preview: {
    port: 4173,
    strictPort: true,
    host: true, // Intentional: enables LAN access for testing on mobile devices
    headers: {
      'Content-Security-Policy': csp,
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
      'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
    },
  },
};
});
