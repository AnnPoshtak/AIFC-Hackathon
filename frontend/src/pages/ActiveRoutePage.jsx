import { AnimatePresence, motion } from 'motion/react';
import { ActiveRouteHeader } from '../components/ActiveRoute/ActiveRouteHeader';
import { EmptyRouteState } from '../components/ActiveRoute/EmptyRouteState';
import { RouteFinishedCard } from '../components/ActiveRoute/RouteFinishedCard';
import { RouteStopHeader } from '../components/ActiveRoute/RouteStopHeader';
import { StopNavigationCard } from '../components/ActiveRoute/StopNavigationCard';
import { StopTaskCard } from '../components/ActiveRoute/StopTaskCard';
import { useActiveRoute } from '../components/ActiveRoute/useActiveRoute';

export function ActiveRoutePage() {
  const {
    activeTour,
    cameraInputRef,
    currentStop,
    currentTask,
    directionsUrl,
    galleryInputRef,
    goHome,
    handleArrived,
    handleFinishStop,
    handlePause,
    handlePhotoChange,
    isTaskAnswered,
    mapUrl,
    photoPreview,
    routeProgress,
    setPhotoPreview,
    setTextAnswer,
    stops,
    textAnswer,
  } = useActiveRoute();

  if (!activeTour || !stops.length) return <EmptyRouteState />;

  return (
    <div className="min-h-[100dvh] bg-background pb-8 text-foreground antialiased">
      <ActiveRouteHeader onExit={handlePause} />
      <main className="mx-auto max-w-lg px-5 pt-5">
        <AnimatePresence mode="wait">
          {routeProgress.phase === 'finished' ? (
            <motion.div
              key="finished"
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
            >
              <RouteFinishedCard
                completedCount={routeProgress.completedIds.length}
                skippedCount={routeProgress.skippedIds.length}
                onHome={goHome}
              />
            </motion.div>
          ) : currentStop ? (
            <motion.section
              key={`${currentStop.locationId}-${routeProgress.phase}`}
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -18 }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            >
              <RouteStopHeader
                index={routeProgress.currentIndex}
                total={stops.length}
                phase={routeProgress.phase}
              />
              {routeProgress.phase === 'navigate' ? (
                <StopNavigationCard
                  stop={currentStop}
                  index={routeProgress.currentIndex}
                  mapUrl={mapUrl}
                  directionsUrl={directionsUrl}
                  onArrived={handleArrived}
                />
              ) : (
                <StopTaskCard
                  task={currentTask}
                  cameraInputRef={cameraInputRef}
                  galleryInputRef={galleryInputRef}
                  photoPreview={photoPreview}
                  textAnswer={textAnswer}
                  isAnswered={isTaskAnswered}
                  onPhotoChange={handlePhotoChange}
                  onRemovePhoto={() => setPhotoPreview(null)}
                  onTextAnswerChange={setTextAnswer}
                  onFinish={handleFinishStop}
                />
              )}
            </motion.section>
          ) : null}
        </AnimatePresence>
      </main>
    </div>
  );
}

export default ActiveRoutePage;
