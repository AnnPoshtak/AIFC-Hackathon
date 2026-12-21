import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  Check,
  ExternalLink,
  MapPin,
  Navigation,
  SkipForward,
} from 'lucide-react';

const DEFAULT_PROGRESS = {
  currentIndex: 0,
  phase: 'navigate',
  completedIds: [],
  skippedIds: [],
};

export function ActiveRoutePage() {
  const navigate = useNavigate();
  const [activeTour] = useState(() => {
    try {
      const tour = JSON.parse(localStorage.getItem('cq_active_tour')); 
      return tour?.coordVersion === 2 ? tour : null;
    } catch {
      return null;
    }
  });
  const [routeProgress, setRouteProgress] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('cq_route_progress')) || DEFAULT_PROGRESS;
    } catch {
      return DEFAULT_PROGRESS;
    }
  });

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

  const saveProgress = (nextProgress) => {
    setRouteProgress(nextProgress);
    localStorage.setItem('cq_route_progress', JSON.stringify(nextProgress));
  };

  const handleArrived = () => {
    saveProgress({ ...routeProgress, phase: 'task' });
  };

  const handleFinishStop = (skipped = false) => {
    if (!currentStop) return;

    const completedIds = skipped
      ? routeProgress.completedIds
      : [...new Set([...routeProgress.completedIds, currentStop.locationId])];
    const skippedIds = skipped
      ? [...new Set([...routeProgress.skippedIds, currentStop.locationId])]
      : routeProgress.skippedIds;
    const nextIndex = routeProgress.currentIndex + 1;

    if (!skipped) {
      const currentPoints = Number(localStorage.getItem('cq_points')) || 0;
      localStorage.setItem('cq_points', String(currentPoints + 25));
    }

    if (nextIndex >= stops.length) {
      saveProgress({
        currentIndex: nextIndex,
        phase: 'finished',
        completedIds,
        skippedIds,
      });

      const finalCompletedIds = !skipped
        ? [...new Set([...completedIds, currentStop.locationId])]
        : completedIds;
      const routeRecord = {
        id: `q-${activeTour.tourId || Date.now()}`,
        title: activeTour.stops?.[0]?.title
          ? `Маршрут від «${activeTour.stops[0].title}»`
          : 'Міська прогулянка',
        date: new Intl.DateTimeFormat('uk-UA', { day: 'numeric', month: 'long' }).format(new Date()),
        duration: activeTour.totalDurationMinutes
          ? `${Math.floor(activeTour.totalDurationMinutes / 60)} год ${activeTour.totalDurationMinutes % 60} хв`.replace('0 год ', '')
          : 'Час не вказано',
        company: 'Самостійно',
        aiScore: finalCompletedIds.length * 25,
        steps: stops.map((stop) => ({
          order: stop.order,
          place: stop.title,
          taskSummary: finalCompletedIds.includes(stop.locationId) ? 'Завдання виконано' : 'Локацію пропущено',
          points: finalCompletedIds.includes(stop.locationId) ? 25 : 0,
        })),
      };

      try {
        const previous = JSON.parse(localStorage.getItem('cq_completed_routes')) || [];
        localStorage.setItem('cq_completed_routes', JSON.stringify([routeRecord, ...previous]));
      } catch {
        localStorage.setItem('cq_completed_routes', JSON.stringify([routeRecord]));
      }

      localStorage.removeItem('cq_route_active');
      localStorage.removeItem('cq_route_started');
      return;
    }

    saveProgress({
      currentIndex: nextIndex,
      phase: 'navigate',
      completedIds,
      skippedIds,
    });
  };

  const handlePause = () => {
    localStorage.setItem('cq_route_active', 'true');
    localStorage.setItem('cq_route_started', 'false');
    navigate('/home');
  };

  if (!activeTour || !stops.length) {
    return (
      <div className="min-h-[100dvh] bg-background px-5 py-8 text-foreground">
        <div className="mx-auto max-w-lg">
          <Link to="/home" className="btn-outline w-fit px-4 py-2.5">
            <ArrowLeft className="h-4 w-4" /> Назад
          </Link>
          <div className="mt-16 rounded-3xl border border-border bg-surface p-8 text-center shadow-2xs">
            <h1 className="text-xl font-extrabold">Активного маршруту немає</h1>
            <p className="mt-2 text-sm text-muted">Створіть квест, щоб почати нову прогулянку.</p>
            <Link to="/new-quest" className="btn-primary mt-5 w-full">Створити квест</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] bg-background pb-8 text-foreground antialiased">
      <header className="sticky top-0 z-20 border-b border-border/60 bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-lg items-center justify-between px-5">
          <button
            type="button"
            onClick={handlePause}
            className="inline-flex items-center gap-2 rounded-full px-3 py-2 text-xs font-bold text-muted transition-colors hover:bg-surface hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" /> Вийти
          </button>
          <span className="text-sm font-bold">CityQuest</span>
          <span className="w-[62px]" />
        </div>
      </header>

      <main className="mx-auto max-w-lg px-5 pt-5">
        <AnimatePresence mode="wait">
          {routeProgress.phase === 'finished' ? (
            <motion.section
              key="finished"
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="rounded-3xl border border-border bg-surface px-6 py-10 text-center shadow-2xs"
            >
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-success-soft text-success">
                <Check className="h-6 w-6" />
              </div>
              <h1 className="mt-5 text-2xl font-extrabold tracking-tight">Маршрут пройдено</h1>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                {routeProgress.completedIds.length} локацій виконано · {routeProgress.skippedIds.length} пропущено
              </p>
              <button type="button" onClick={() => navigate('/home')} className="btn-primary mt-6 w-full rounded-full">
                До головної
              </button>
            </motion.section>
          ) : currentStop ? (
            <motion.section
              key={`${currentStop.locationId}-${routeProgress.phase}`}
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -18 }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-primary">
                    Локація {routeProgress.currentIndex + 1} з {stops.length}
                  </p>
                  <h1 className="mt-1 text-2xl font-extrabold tracking-tight">
                    {routeProgress.phase === 'navigate' ? 'Дорога до точки' : 'Ти на місці'}
                  </h1>
                </div>
              </div>

              {routeProgress.phase === 'navigate' ? (
                <div className="overflow-hidden rounded-3xl border border-border bg-surface shadow-2xs">
                  <div className="h-[240px] bg-background">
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
                          <Navigation className="h-4 w-4" /> Маршрут
                        </motion.a>
                      )}
                      <motion.button
                        type="button"
                        onClick={handleArrived}
                        whileTap={{ scale: 0.97 }}
                        className="btn-primary w-full px-3 py-3 text-xs"
                      >
                        <Check className="h-4 w-4" /> Я на місці
                      </motion.button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="rounded-3xl border border-border bg-surface p-5 shadow-2xs">
                  <div className="rounded-2xl bg-primary-soft/70 p-5">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">Завдання</p>
                      <span className="rounded-full bg-surface px-3 py-1 text-xs font-extrabold text-primary">+25 балів</span>
                    </div>
                    <h2 className="mt-3 text-xl font-extrabold leading-tight">Подивись уважніше навколо</h2>
                    <p className="mt-2 text-sm leading-relaxed text-muted">
                      Виконай коротке завдання та отримай бали за цю точку.
                    </p>
                  </div>

                  {directionsUrl && (
                    <a
                      href={directionsUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-4 flex w-full items-center justify-center gap-2 rounded-button border border-border px-4 py-3 text-xs font-bold text-foreground transition-colors hover:border-primary/30 hover:text-primary"
                    >
                      <ExternalLink className="h-4 w-4" /> Відкрити покрокову карту
                    </a>
                  )}

                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <motion.button
                      type="button"
                      onClick={() => handleFinishStop(true)}
                      whileTap={{ scale: 0.97 }}
                      className="btn-outline w-full px-3 py-3 text-xs"
                    >
                      <SkipForward className="h-4 w-4" /> Пропустити
                    </motion.button>
                    <motion.button
                      type="button"
                      onClick={() => handleFinishStop(false)}
                      whileTap={{ scale: 0.97 }}
                      className="btn-primary w-full px-3 py-3 text-xs"
                    >
                      <Check className="h-4 w-4" /> Готово
                    </motion.button>
                  </div>
                </div>
              )}
            </motion.section>
          ) : null}
        </AnimatePresence>
      </main>
    </div>
  );
}

export default ActiveRoutePage;
