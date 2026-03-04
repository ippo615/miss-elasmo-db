import { Suspense } from 'react';
import { RouterProvider } from 'react-router-dom';
import { router } from './router';
import { LoadingScreen } from './components/LoadingScreen';
import { AuthProvider, SpeciesProvider } from './contexts';

export function App() {
  return (
    <Suspense fallback={<LoadingScreen message="Loading application..." />}>
      <AuthProvider>
        <SpeciesProvider>
          <RouterProvider router={router} />
        </SpeciesProvider>
      </AuthProvider>
    </Suspense>
  );
}

export default App;
