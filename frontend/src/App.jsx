import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Outlet,
  Link,
  useNavigate,
  useParams,
} from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import AuthPage from './pages/AuthPage';


const ProtectedRoute = () => {
  const isAuth = Boolean(localStorage.getItem('accessToken'));
  return isAuth ? <Outlet /> : <Navigate to="/auth" replace />;
};

const GuestRoute = () => {
  const isAuth = Boolean(localStorage.getItem('accessToken'));
  return !isAuth ? <Outlet /> : <Navigate to="/home" replace />;
};

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route element={<GuestRoute />}>
          <Route path="/auth" element={<AuthPage />} />
        </Route>
        {/*


        <Route element={<ProtectedRoute />}>
        <Route path="/home" element={<HomePage />} />
          <Route path="/trip/:id" element={<TripPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
*/}
      </Routes>
    </BrowserRouter>
  );
}

export default App;