import { createBrowserRouter } from 'react-router-dom';
import { Layout } from './components/layout';
import { ProtectedRoute } from './components/ProtectedRoute';
import {
  HomePage,
  SamplesPage,
  SpecimenDetailPage,
  NewSamplePage,
  SpeciesPage,
  AboutPage,
  LoginPage,
  RegisterPage,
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
        element: <ProtectedRoute><NewSamplePage /></ProtectedRoute>,
      },
      {
        path: 'samples/:specimenId',
        element: <SpecimenDetailPage />,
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
        element: <RegisterPage />,
      },
      {
        path: 'profile',
        element: <ProtectedRoute><ProfilePage /></ProtectedRoute>,
      },
      {
        path: 'profile/edit',
        element: <ProtectedRoute><ProfileEditorPage /></ProtectedRoute>,
      },
      {
        path: 'profile/:userId',
        element: <ProfilePage />,
      },
    ],
  },
]);
