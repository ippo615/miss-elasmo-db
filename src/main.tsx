import { StrictMode, Suspense } from 'react';
import { createRoot } from 'react-dom/client';

// Import i18n configuration (must be before App)
import './i18n';

// Import global styles
import './styles/globals.css';

// Import App component
import App from './App';

// Import loading screen
import { LoadingScreen } from './components/LoadingScreen';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Suspense fallback={<LoadingScreen message="Initializing..." />}>
      <App />
    </Suspense>
  </StrictMode>
);
