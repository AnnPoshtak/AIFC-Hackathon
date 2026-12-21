import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Compass, History, MapPin, Navigation } from 'lucide-react';
import { motion } from 'motion/react';
import { TABS } from '../components/Home/constants';
import { HomeTab } from '../components/Home/HomeTab';
import { HistoryTab } from '../components/Home/HistoryTab';
import {
  cancelRoute,
  getActiveTour,
  getCompletedRoutes,
  getPoints,
  getRouteProgress,
  isRouteActive,
} from '../utils/routeStorage';

const NAV_ITEMS = [
  { id: TABS.HOME, label: 'Головна', icon: Compass },
  { id: TABS.HISTORY, label: 'Історія', icon: History },
];

export function HomePageRefactored() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState(TABS.HOME);
  const [expandedQuestId, setExpandedQuestId] = useState(null);
  const [activeTour] = useState(getActiveTour);
  const [routeProgress] = useState(getRouteProgress);
  const [totalPoints] = useState(getPoints);
  const [history] = useState(getCompletedRoutes);

  const routeIsVisible = Boolean(activeTour)
    && isRouteActive()
    && routeProgress.phase !== 'finished';
  const routeIndex = Math.min(routeProgress.currentIndex, (activeTour?.stops?.length || 1) - 1);
  const routeStop = activeTour?.stops?.[routeIndex];

  const continueRoute = () => navigate('/quest');

  const stopRoute = () => {
    cancelRoute();
    window.location.reload();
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
        {activeTab === TABS.HOME ? (
          <>
            {routeIsVisible && (
              <motion.section
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-5 rounded-3xl border border-primary/15 bg-primary-soft/60 p-4"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-primary text-white">
                    <Navigation className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-primary">Незавершена подорож</p>
                    <p className="mt-0.5 truncate text-sm font-bold text-foreground">
                      {routeStop?.title || 'Міська прогулянка'}
                    </p>
                    <p className="mt-1 flex items-center gap-1 text-xs text-muted">
                      <MapPin className="h-3 w-3" />
                      Точка {routeIndex + 1} з {activeTour.stops.length}
                    </p>
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={stopRoute}
                    className="btn-outline w-full px-3 py-3 text-xs"
                  >
                    Скасувати
                  </button>
                  <button
                    type="button"
                    onClick={continueRoute}
                    className="btn-primary w-full px-3 py-3 text-xs"
                  >
                    Продовжити
                  </button>
                </div>
              </motion.section>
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

      <nav
        aria-label="Основна навігація"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-border/60 bg-surface/90 pb-safe backdrop-blur-lg"
      >
        <div className="mx-auto flex h-16 max-w-lg items-center justify-around px-6">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => setActiveTab(id)}
                className={`relative flex flex-col items-center gap-1 text-xs font-semibold transition-colors ${isActive ? 'text-primary' : 'text-muted'}`}
              >
                {isActive && (
                  <motion.span layoutId="home-nav" className="absolute -top-2 h-1 w-5 rounded-full bg-primary" />
                )}
                <Icon className="h-5 w-5" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

export default HomePageRefactored;
