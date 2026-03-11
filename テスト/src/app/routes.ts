import { createBrowserRouter } from 'react-router';
import Home from './pages/Home';
import TripDetail from './pages/TripDetail';
import NotFound from './pages/NotFound';

export const router = createBrowserRouter([
  {
    path: '/',
    Component: Home,
  },
  {
    path: '/trip/:id',
    Component: TripDetail,
  },
  {
    path: '*',
    Component: NotFound,
  },
]);
