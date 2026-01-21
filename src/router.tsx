import { createBrowserRouter } from 'react-router-dom';
import { Layout } from './components/layout';
import {
  HomePage,
  SamplesPage,
  NewSamplePage,
  SpeciesPage,
  AboutPage,
  LoginPage,
  ProfilePage,
  ProfileEditorPage,
} from './pages';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      {
        index: true,
        element: <HomePage />,
      },
      {
        path: 'samples',
        element: <SamplesPage />,
      },
      {
        path: 'samples/new',
        element: <NewSamplePage />,
      },
      {
        path: 'species',
        element: <SpeciesPage />,
      },
      {
        path: 'about',
        element: <AboutPage />,
      },
      {
        path: 'login',
        element: <LoginPage />,
      },
      {
        path: 'register',
        // TODO: Create RegisterPage
        element: <LoginPage />,
      },
      {
        path: 'profile',
        element: <ProfilePage />,
      },
      {
        path: 'profile/edit',
        element: <ProfileEditorPage />,
      },
      {
        path: 'profile/:userId',
        element: <ProfilePage />,
      },
    ],
  },
]);
