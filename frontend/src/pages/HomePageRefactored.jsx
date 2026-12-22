import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { motion } from 'motion/react';
import { ActiveRouteNotice } from '../components/Home/ActiveRouteNotice';
import { HistoryTab } from '../components/Home/HistoryTab';
import { HomeBottomNavigation } from '../components/Home/HomeBottomNavigation';
import { HomeTab } from '../components/Home/HomeTab';
import { TABS } from '../components/Home/constants';
import {
  cancelRoute,
  getActiveTour,
  getCompletedRoutes,
  getPoints,
  getRouteProgress,
  isRouteActive,
} from '../utils/routeStorage';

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

      <HomeBottomNavigation activeTab={activeTab} onChange={setActiveTab} />
    </div>
  );
}

export default HomePageRefactored;
