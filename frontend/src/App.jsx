import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Outlet,
  useLocation,
} from 'react-router-dom';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import {
  AccessibilityProvider,
  useAccessibility,
} from './AccessibilityContext';
import AccessibilityWidget from './AccessibilityWidget';
import LandingPage from './pages/LandingPage';
import AuthPage from './pages/AuthPage';
import HomePageRefactored from './pages/HomePageRefactored';
import NewQuestPage from './pages/NewQuestPage';
import ActiveRoutePage from './pages/ActiveRoutePage';

const hasToken = () => Boolean(localStorage.getItem('cq_token'));

// Тільки для авторизованих (інакше — на /auth)
const ProtectedRoute = () => {
  if (!hasToken()) {
    return <Navigate to="/auth" replace />;
  }
  return <Outlet />;
};

// Тільки для гостей: залогіненого одразу кидає на /home
const PublicOnlyRoute = () => {
  if (hasToken()) {
    return <Navigate to="/home" replace />;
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
          {/* Публічні сторінки — недоступні залогіненим */}
          <Route element={<PublicOnlyRoute />}>
            <Route path="/" element={<LandingPage />} />
            <Route path="/auth" element={<AuthPage />} />
          </Route>

          {/* Приватні сторінки — недоступні без токена */}
          <Route element={<ProtectedRoute />}>
            <Route path="/home" element={<HomePageRefactored />} />
            <Route path="/new-quest" element={<NewQuestPage />} />
            <Route path="/quest" element={<ActiveRoutePage />} />
            {/*<Route path="/trip/:id" element={<TripPage />} />*/}
          </Route>

          {/* Усі інші шляхи */}
          <Route
            path="*"
            element={<Navigate to={hasToken() ? '/home' : '/'} replace />}
          />
        </Routes>
      </motion.main>
    </AnimatePresence>
  );
};

// Внутрішня обгортка, щоб мати доступ до контексту доступності
const AppContent = () => {
  const { settings } = useAccessibility();

  return (
    <MotionConfig
      reducedMotion={settings.noAnim ? 'always' : 'user'}
      transition={{ duration: settings.noAnim ? 0 : 0.3 }}
    >
      <BrowserRouter>
        <AnimatedRoutes />
        <AccessibilityWidget />
      </BrowserRouter>
    </MotionConfig>
  );
};

export function App() {
  return (
    <AccessibilityProvider>
      <AppContent />
    </AccessibilityProvider>
  );
}

export default App;