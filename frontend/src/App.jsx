import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Outlet,
} from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import AuthPage from './pages/AuthPage';
import HomePage from './pages/HomePage';
import NewQuestPage from './pages/NewQuestPage';

const PrivateRoute = () => {
  const token = localStorage.getItem('cq_token');
  return token ? <Outlet /> : <Navigate to="/auth" replace />;
};

const GuestRoute = () => {
  const token = localStorage.getItem('cq_token');
  return token ? <Navigate to="/home" replace /> : <Outlet />;
};

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Лише для неавторизованих (гостей) */}
        <Route element={<GuestRoute />}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/auth" element={<AuthPage />} />
        </Route>

        {/* Лише для авторизованих */}
        <Route element={<PrivateRoute />}>
          <Route path="/home" element={<HomePage />} />
          <Route path="/new-quest" element={<NewQuestPage />} />
          {/* <Route path="/trip/:id" element={<TripPage />} /> */}
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;