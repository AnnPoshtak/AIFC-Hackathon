import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { motion } from 'motion/react';
import { api } from '../api/client';
import { ActiveRouteNotice } from '../components/Home/ActiveRouteNotice';
import { HistoryTab } from '../components/Home/HistoryTab';
import { HomeBottomNavigation } from '../components/Home/HomeBottomNavigation';
import { HomeTab } from '../components/Home/HomeTab';
import { TABS } from '../components/Home/constants';

export function HomePageRefactored() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState(TABS.HOME);
  const [expandedQuestId, setExpandedQuestId] = useState(null);
  const [activeTour, setActiveTour] = useState(null);
  const [totalPoints, setTotalPoints] = useState(0);
  const [history, setHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [pageError, setPageError] = useState('');

  useEffect(() => {
    let isMounted = true;
    Promise.all([
        api.get('/api/auth/me'),
        api.get('/api/tours/active'),
        api.get('/api/tours/history'),
      ])
      .then(([userResponse, activeResponse, historyResponse]) => {
        if (!isMounted) return;
        setTotalPoints(userResponse.data.points || 0);
        setActiveTour(activeResponse.data.tour);
        setHistory(historyResponse.data.history || []);
      })
      .catch((error) => {
        if (isMounted) setPageError(error.response?.data?.detail || 'Не вдалося завантажити дані профілю.');
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });
    return () => { isMounted = false; };
  }, []);

  const routeProgress = activeTour?.progress || {};
  const routeIsVisible = Boolean(activeTour) && activeTour.status === 'active';
  const routeIndex = Math.min(routeProgress.currentIndex || 0, (activeTour?.stops?.length || 1) - 1);
  const routeStop = activeTour?.stops?.[routeIndex];

  const stopRoute = async () => {
    if (!activeTour?.tourId) return;
    try {
      await api.post(`/api/tours/${activeTour.tourId}/cancel`);
      setActiveTour(null);
    } catch (error) {
      setPageError(error.response?.data?.detail || 'Не вдалося скасувати маршрут.');
    }
  };

  return (
    <div className="min-h-screen bg-background pb-24 text-foreground antialiased md:pb-12">
      <header className="sticky top-0 z-20 border-b border-border/40 bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-lg items-center px-5">
          <Link to="/home" className="flex items-center gap-2 text-base font-bold tracking-tight">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-foreground text-white">
              <Compass className="h-4 w-4" />
            </span>
            <span>CityQuest</span>
          </Link>
        </div>
      </header>

      <motion.main
        key={activeTab}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="mx-auto max-w-lg px-5 pt-4"
      >
        {pageError && (
          <p role="alert" className="mb-4 rounded-2xl bg-warning-soft px-4 py-3 text-xs font-semibold text-warning">
            {pageError}
          </p>
        )}
        {isLoading ? (
          <div className="rounded-3xl bg-surface p-8 text-center text-sm text-muted">Завантажую дані…</div>
        ) : activeTab === TABS.HOME ? (
          <>
            {routeIsVisible && (
              <ActiveRouteNotice
                stop={routeStop}
                index={routeIndex}
                total={activeTour.stops.length}
                onCancel={stopRoute}
                onContinue={() => navigate('/quest')}
              />
            )}
            <HomeTab
              totalPoints={totalPoints}
              history={history}
              onOpenQuest={(questId) => {
                setExpandedQuestId(questId);
                setActiveTab(TABS.HISTORY);
              }}
            />
          </>
        ) : (
          <HistoryTab
            history={history}
            expandedQuestId={expandedQuestId}
            onToggleQuest={(questId) => {
              setExpandedQuestId((current) => current === questId ? null : questId);
            }}
          />
        )}
      </motion.main>

      <HomeBottomNavigation activeTab={activeTab} onChange={setActiveTab} className="sticky bottom-0 z-20"/>
    </div>
  );
}

export default HomePageRefactored;
