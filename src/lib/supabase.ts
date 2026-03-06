import { createClient } from '@supabase/supabase-js';

// Environment variables for Supabase configuration
// These should be set in .env file for local development
// and in environment variables for production deployment
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    'Supabase environment variables not set. Please create a .env file with VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY'
  );
}

// Create Supabase client
// Note: Using untyped client for flexibility when running without Supabase
// Type safety is provided by our custom types in src/types/database.ts
export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder-key',
  {
    auth: {
      // Persist session in localStorage
      persistSession: true,
      // Auto refresh token before expiry
      autoRefreshToken: true,
      // Detect session from URL (for email confirmation callbacks)
      detectSessionInUrl: true,
      // Use PKCE flow so tokens arrive as query params (?code=...)
      // instead of URL fragments (#access_token=...) which conflict with HashRouter
      flowType: 'pkce',
    },
  }
);
