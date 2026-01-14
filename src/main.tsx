import { StrictMode, Suspense } from 'react';
import { createRoot } from 'react-dom/client';

// Import i18n configuration (must be before App)
import './i18n';

// Import global styles
import './styles/globals.css';

// Import App component
import App from './App';

// Loading fallback for i18n initialization
function I18nLoadingFallback() {
  return (
    <div
      className="flex items-center justify-center min-h-screen bg-background"
      role="status"
      aria-label="Initializing application"
    >
      <div className="flex flex-col items-center space-y-4">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-ocean-600 border-t-transparent" />
        <p className="text-muted-foreground">Initializing...</p>
      </div>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Suspense fallback={<I18nLoadingFallback />}>
      <App />
    </Suspense>
  </StrictMode>
);
