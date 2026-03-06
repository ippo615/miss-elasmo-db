import { StrictMode, Suspense } from 'react';
import { createRoot } from 'react-dom/client';

// Import self-hosted Inter font
import '@fontsource-variable/inter';

// Import i18n configuration (must be before App)
import './i18n';

// Import global styles
import './styles/globals.css';

// Import App component
import App from './App';

// Import loading screen
import { LoadingScreen } from './components/LoadingScreen';

// Import Supabase client for PKCE code exchange
import { supabase } from './lib/supabase';

// Handle PKCE auth code exchange before mounting the app.
// After email confirmation, Supabase redirects with ?code=... in the URL.
// We exchange it for a session here, then clean up the URL.
const params = new URLSearchParams(window.location.search);
if (params.has('code')) {
  supabase.auth.exchangeCodeForSession(params.get('code')!).then(() => {
    // Remove the code from the URL without triggering a reload
    window.history.replaceState({}, '', window.location.pathname + window.location.hash);
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Suspense fallback={<LoadingScreen message="Initializing..." />}>
      <App />
    </Suspense>
  </StrictMode>
);
