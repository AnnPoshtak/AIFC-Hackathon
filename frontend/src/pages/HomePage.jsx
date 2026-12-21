import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  Check,
  Compass,
  ExternalLink,
  History,
  MapPin,
  Navigation,
  SkipForward,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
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
  const [routeStarted, setRouteStarted] = useState(() => (
    localStorage.getItem('cq_route_started') === 'true' && Boolean(activeTour)
  ));
  const [routeProgress, setRouteProgress] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('cq_route_progress')) || {
        currentIndex: 0,
        phase: 'navigate',
        completedIds: [],
        skippedIds: [],
      };
    } catch {
      return { currentIndex: 0, phase: 'navigate', completedIds: [], skippedIds: [] };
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

  const saveRouteProgress = (nextProgress) => {
    setRouteProgress(nextProgress);
    localStorage.setItem('cq_route_progress', JSON.stringify(nextProgress));
  };

  const handleArrived = () => {
    saveRouteProgress({ ...routeProgress, phase: 'task' });
  };

  const handleFinishStop = (skipped = false) => {
    const stop = activeTour?.stops?.[routeProgress.currentIndex];
    if (!stop) return;

    const completedIds = skipped
      ? routeProgress.completedIds
      : [...new Set([...routeProgress.completedIds, stop.locationId])];
    const skippedIds = skipped
      ? [...new Set([...routeProgress.skippedIds, stop.locationId])]
      : routeProgress.skippedIds;
    const nextIndex = routeProgress.currentIndex + 1;

    if (nextIndex >= (activeTour.stops?.length || 0)) {
      saveRouteProgress({
        currentIndex: nextIndex,
        phase: 'finished',
        completedIds,
        skippedIds,
      });
      return;
    }

    saveRouteProgress({
      currentIndex: nextIndex,
      phase: 'navigate',
      completedIds,
      skippedIds,
    });
  };

  const handleContinueRoute = () => {
    localStorage.setItem('cq_route_started', 'true');
    setRouteStarted(true);
  };

  const handleExitRoute = () => {
    localStorage.removeItem('cq_route_started');
    setRouteStarted(false);
  };

  const stops = activeTour?.stops || [];
  const currentStop = stops[routeProgress.currentIndex] || null;
  const previousStop = routeProgress.currentIndex > 0
    ? stops[routeProgress.currentIndex - 1]
    : null;
  const originLocation = previousStop
    ? { lat: previousStop.lat, lng: previousStop.lng }
    : (activeTour?.startLocation || null);

  const directionsUrl = currentStop
    ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${currentStop.lat},${currentStop.lng}`)}${originLocation ? `&origin=${encodeURIComponent(`${originLocation.lat},${originLocation.lng}`)}` : ''}&travelmode=walking`
    : null;
  const mapEmbedUrl = currentStop
    ? `https://www.google.com/maps?q=${encodeURIComponent(`${currentStop.lat},${currentStop.lng}`)}&z=17&output=embed`
    : null;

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
          routeStarted && activeTour ? (
            <section className="pb-2">
              <AnimatePresence mode="wait">
                {routeProgress.phase === 'finished' ? (
                  <motion.div
                    key="finished"
                    initial={{ opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, y: -12 }}
                    className="rounded-3xl border border-border bg-surface px-6 py-10 text-center shadow-2xs"
                  >
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-success-soft text-success">
                      <Check className="h-6 w-6" />
                    </div>
                    <h1 className="mt-5 text-2xl font-extrabold tracking-tight">Маршрут пройдено</h1>
                    <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted">
                      {routeProgress.completedIds.length} локацій виконано, {routeProgress.skippedIds.length} пропущено.
                    </p>
                    <button type="button" onClick={handleExitRoute} className="btn-primary mt-6 w-full rounded-full">
                      До головної
                    </button>
                  </motion.div>
                ) : currentStop ? (
                  <motion.div
                    key={`${currentStop.locationId}-${routeProgress.phase}`}
                    initial={{ opacity: 0, x: 18 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -18 }}
                    transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <div className="mb-4 flex items-center justify-between">
                      <div>
                        <p className="text-xs font-bold text-primary">Локація {routeProgress.currentIndex + 1} з {stops.length}</p>
                        <h1 className="mt-1 text-2xl font-extrabold tracking-tight">
                          {routeProgress.phase === 'navigate' ? 'Дорога до точки' : 'Ти на місці'}
                        </h1>
                      </div>
                      <button
                        type="button"
                        onClick={handleExitRoute}
                        aria-label="Зупинити маршрут"
                        className="flex h-9 w-9 items-center justify-center rounded-full bg-surface text-muted shadow-2xs transition-colors hover:text-foreground"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>

                    {routeProgress.phase === 'navigate' ? (
                      <div className="overflow-hidden rounded-3xl border border-border bg-surface shadow-2xs">
                        <div className="relative h-[240px] bg-background">
                          {mapEmbedUrl && (
                            <iframe
                              title={`Карта — ${currentStop.title}`}
                              src={mapEmbedUrl}
                              className="h-full w-full border-0"
                              loading="lazy"
                              referrerPolicy="no-referrer-when-downgrade"
                            />
                          )}
                        </div>

                        <div className="p-5">
                          <div className="flex items-start gap-3">
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-soft text-xs font-extrabold text-primary">
                              {routeProgress.currentIndex + 1}
                            </span>
                            <div className="min-w-0">
                              <h2 className="text-base font-bold leading-snug">{currentStop.title}</h2>
                              {currentStop.address && (
                                <p className="mt-1 flex items-start gap-1 text-xs leading-relaxed text-muted">
                                  <MapPin className="mt-0.5 h-3 w-3 shrink-0" />
                                  <span>{currentStop.address}</span>
                                </p>
                              )}
                            </div>
                          </div>

                          {currentStop.description && (
                            <p className="mt-4 text-sm leading-relaxed text-foreground/75">{currentStop.description}</p>
                          )}

                          <div className="mt-4 grid grid-cols-2 gap-2.5">
                            {directionsUrl && (
                              <motion.a
                                href={directionsUrl}
                                target="_blank"
                                rel="noreferrer"
                                whileTap={{ scale: 0.97 }}
                                className="btn-outline w-full px-3 py-3 text-xs"
                              >
                                <Navigation className="h-4 w-4" />
                                Маршрут
                              </motion.a>
                            )}
                            <motion.button
                              type="button"
                              onClick={handleArrived}
                              whileTap={{ scale: 0.97 }}
                              className="btn-primary w-full px-3 py-3 text-xs"
                            >
                              <Check className="h-4 w-4" />
                              Я на місці
                            </motion.button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="rounded-3xl border border-border bg-surface p-5 shadow-2xs">
                        <div className="rounded-2xl bg-primary-soft/70 p-5">
                          <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">Завдання</p>
                          <h2 className="mt-2 text-xl font-extrabold leading-tight">Подивись уважніше навколо</h2>
                          <p className="mt-2 text-sm leading-relaxed text-muted">
                            Завдання для цієї точки додається наступним кроком.
                          </p>
                        </div>

                        {directionsUrl && (
                          <a
                            href={directionsUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="mt-4 flex w-full items-center justify-center gap-2 rounded-button border border-border px-4 py-3 text-xs font-bold text-foreground transition-colors hover:border-primary/30 hover:text-primary"
                          >
                            <ExternalLink className="h-4 w-4" />
                            Відкрити покрокову карту
                          </a>
                        )}

                        <div className="mt-4 grid grid-cols-2 gap-3">
                          <motion.button
                            type="button"
                            onClick={() => handleFinishStop(true)}
                            whileTap={{ scale: 0.97 }}
                            className="btn-outline w-full px-3 py-3 text-xs"
                          >
                            <SkipForward className="h-4 w-4" />
                            Пропустити
                          </motion.button>
                          <motion.button
                            type="button"
                            onClick={() => handleFinishStop(false)}
                            whileTap={{ scale: 0.97 }}
                            className="btn-primary w-full px-3 py-3 text-xs"
                          >
                            <Check className="h-4 w-4" />
                            Готово
                          </motion.button>
                        </div>
                      </div>
                    )}
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </section>
          ) : (
            <>
              <HomeTab
                totalPoints={totalPoints}
                history={history}
                onOpenQuest={handleOpenQuestInHistory}
              />
              {activeTour && (
                <motion.button
                  type="button"
                  onClick={handleContinueRoute}
                  initial={{ y: 12, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  whileTap={{ scale: 0.985 }}
                  className="mb-5 flex w-full items-start gap-3 rounded-3xl border border-primary/15 bg-primary-soft p-4 text-left"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-primary text-white">
                    <Navigation className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-primary">Активний маршрут</p>
                    <p className="mt-1 truncate text-sm font-bold text-foreground">
                      {stops[Math.min(routeProgress.currentIndex, stops.length - 1)]?.title || 'Міська прогулянка'}
                    </p>
                    <p className="mt-1 flex items-center gap-1 text-xs text-muted">
                      <MapPin className="h-3 w-3" />
                      Точка {Math.min(routeProgress.currentIndex + 1, stops.length)} з {stops.length}
                    </p>
                  </div>
                </motion.button>
              )}
            </>
          )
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