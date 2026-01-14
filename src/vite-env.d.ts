/// <reference types="vite/client" />

// Leaflet image assets
declare module 'leaflet/dist/images/*.png' {
  const value: string;
  export default value;
}

// Environment variables
interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL: string;
  readonly VITE_SUPABASE_ANON_KEY: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
