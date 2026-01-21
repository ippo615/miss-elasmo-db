import { Suspense } from 'react';
import { RouterProvider } from 'react-router-dom';
import { router } from './router';
import { LoadingScreen } from './components/LoadingScreen';
import { SpeciesProvider } from './contexts';

export function App() {
  return (
    <Suspense fallback={<LoadingScreen message="Loading application..." />}>
      <SpeciesProvider>
        <RouterProvider router={router} />
      </SpeciesProvider>
    </Suspense>
  );
}

export default App;
