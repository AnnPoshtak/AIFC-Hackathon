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

const ProtectedRoute = () => {
  const token = localStorage.getItem('cq_token');
  if (!token) {
    return <Navigate to="/auth" replace />;
  }
  return <Outlet />;
};

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/auth" element={<AuthPage />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/home" element={<HomePage />} />
          <Route path="/new-quest" element={<NewQuestPage />} />
          {/*<Route path="/trip/:id" element={<TripPage />} />*/}
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;