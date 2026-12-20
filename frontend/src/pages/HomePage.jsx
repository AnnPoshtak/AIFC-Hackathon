import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, Compass, History, MapPin, Navigation } from 'lucide-react';
import { motion } from 'motion/react';
import { MOCK_HISTORY, TABS } from '../components/Home/constants';
import { HomeTab } from '../components/Home/HomeTab';
import { HistoryTab } from '../components/Home/HistoryTab';

const NAV_ITEMS = [
  { id: TABS.HOME, label: 'Головна', icon: Compass },
  { id: TABS.HISTORY, label: 'Історія', icon: History },
];

export const HomePage = () => {
  const [activeTab, setActiveTab] = useState(TABS.HOME);
  const [expandedQuestId, setExpandedQuestId] = useState(null);
  const [activeTour] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('cq_active_tour'));
    } catch {
      return null;
    }
  });

  const totalPoints = 450;
  const history = MOCK_HISTORY;

  const handleOpenQuestInHistory = (questId) => {
    setExpandedQuestId(questId);
    setActiveTab(TABS.HISTORY);
  };

  const handleToggleQuest = (questId) => {
    setExpandedQuestId((prev) => (prev === questId ? null : questId));
  };

  return (
    <div className="min-h-screen bg-background pb-24 text-foreground antialiased selection:bg-primary selection:text-white md:pb-12">
      <motion.header
        initial={{ y: -18, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="sticky top-0 z-20 bg-background/85 backdrop-blur-md"
      >
        <div className="mx-auto flex h-16 max-w-lg items-center justify-between px-5">
          <Link
            to="/home"
            className="flex items-center gap-2 text-base font-bold tracking-tight"
          >
            <motion.span
              whileHover={{ rotate: -8, scale: 1.06 }}
              whileTap={{ scale: 0.94 }}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-foreground text-white"
            >
              <Compass className="h-4 w-4" />
            </motion.span>
            <span>CityQuest</span>
          </Link>

          <motion.div
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.18, type: 'spring', stiffness: 300, damping: 20 }}
            className="inline-flex items-center gap-1.5 rounded-full bg-surface px-3.5 py-1.5 text-xs font-semibold shadow-2xs"
          >
            <Award className="h-3.5 w-3.5 text-secondary" />
            <span>{totalPoints} балів</span>
          </motion.div>
        </div>
      </motion.header>

      <motion.main
        key={activeTab}
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
        className="mx-auto max-w-lg px-5 pt-4"
      >
        {activeTab === TABS.HOME ? (
          <>
            <HomeTab
              totalPoints={totalPoints}
              history={history}
              onOpenQuest={handleOpenQuestInHistory}
            />
            {activeTour && (
              <motion.section
                initial={{ y: 12, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="mb-5 rounded-3xl border border-primary/15 bg-primary-soft p-4"
              >
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-primary text-white">
                    <Navigation className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-primary">Активний маршрут</p>
                    <p className="mt-1 truncate text-sm font-bold text-foreground">
                      {activeTour.stops?.[0]?.title || 'Міська прогулянка'}
                    </p>
                    <p className="mt-1 flex items-center gap-1 text-xs text-muted">
                      <MapPin className="h-3 w-3" />
                      {activeTour.stops?.length || 0} локацій · ~{activeTour.totalDurationMinutes} хв
                    </p>
                  </div>
                </div>
              </motion.section>
            )}
          </>
        ) : (
          <HistoryTab
            history={history}
            expandedQuestId={expandedQuestId}
            onToggleQuest={handleToggleQuest}
          />
        )}
      </motion.main>

      <motion.nav
        initial={{ y: 24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.12, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        aria-label="Основна навігація"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-border/60 bg-surface/90 pb-safe backdrop-blur-lg"
      >
        <div className="mx-auto flex h-16 max-w-lg items-center justify-around px-6">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const isActive = activeTab === id;

            return (
              <motion.button
                key={id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => setActiveTab(id)}
                whileTap={{ scale: 0.9 }}
                className={`relative flex flex-col items-center gap-1 text-xs font-semibold transition-colors ${
                  isActive ? 'text-primary' : 'text-muted'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="home-active-tab"
                    className="absolute -top-2 h-1 w-5 rounded-full bg-primary"
                  />
                )}
                <Icon className="h-5 w-5" />
                <span>{label}</span>
              </motion.button>
            );
          })}
        </div>
      </motion.nav>
    </div>
  );
};

export default HomePage;