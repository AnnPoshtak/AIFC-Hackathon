import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Outlet,
  useLocation,
} from 'react-router-dom';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import LandingPage from './pages/LandingPage';
import AuthPage from './pages/AuthPage';
import HomePageRefactored from './pages/HomePageRefactored';
import NewQuestPage from './pages/NewQuestPage';
import ActiveRoutePage from './pages/ActiveRoutePage';

const ProtectedRoute = () => {
  const token = localStorage.getItem('cq_token');
  if (!token) {
    return <Navigate to="/auth" replace />;
  }
  return <Outlet />;
};

const AnimatedRoutes = () => {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.main
        key={location.pathname}
        initial={{ opacity: 0, y: 8, filter: 'blur(4px)' }}
        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        exit={{ opacity: 0, y: -6, filter: 'blur(3px)' }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        className="min-h-[100dvh]"
      >
        <Routes location={location}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/auth" element={<AuthPage />} />

          <Route element={<ProtectedRoute />}>
            <Route path="/home" element={<HomePageRefactored />} />
            <Route path="/new-quest" element={<NewQuestPage />} />
            <Route path="/quest" element={<ActiveRoutePage />} />
            {/*<Route path="/trip/:id" element={<TripPage />} />*/}
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </motion.main>
    </AnimatePresence>
  );
};

export function App() {
  return (
    <MotionConfig reducedMotion="user" transition={{ duration: 0.3 }}>
      <BrowserRouter>
        <AnimatedRoutes />
      </BrowserRouter>
    </MotionConfig>
  );
}

export default App;