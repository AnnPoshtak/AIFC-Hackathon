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
    handleCancel,
    handleFinishStop,
    handlePause,
    handlePhotoChange,
    handleRemovePhoto,
    handleTextAnswerBlur,
    isTaskAnswered,
    isLoading,
    isSaving,
    error,
    mapUrl,
    photoPreview,
    routeProgress,
    setTextAnswer,
    stops,
    textAnswer,
    aiResult,
  } = useActiveRoute();

  if (isLoading) {
    return (
      <div className="min-h-[100dvh] bg-background px-5 py-16 text-center text-sm text-muted">
        Завантажую маршрут…
      </div>
    );
  }
  if (!activeTour || !stops.length) return <EmptyRouteState error={error} />;

  const totalPoints = Object.values(routeProgress.evaluationsByStop || {}).reduce(
    (sum, item) => sum + (Number(item?.earnedPoints) || 0),
    0
  );
  const maxPoints = stops.length * 50;

  return (
    <div className="min-h-[100dvh] bg-background pb-8 text-foreground antialiased">
      <ActiveRouteHeader onExit={handlePause} />
      <main className="mx-auto max-w-lg px-5 pt-5">
        {error && (
          <div role="alert" className="mb-4 rounded-2xl bg-warning-soft px-4 py-3 text-xs font-semibold text-warning">
            {error}
            <button type="button" className="ml-2 underline" onClick={handleCancel}>
              Скасувати маршрут
            </button>
          </div>
        )}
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
                totalPoints={totalPoints}
                maxPoints={maxPoints}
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
                  aiResult={aiResult}
                  isSaving={isSaving}
                  onPhotoChange={handlePhotoChange}
                  onRemovePhoto={handleRemovePhoto}
                  onTextAnswerChange={setTextAnswer}
                  onTextAnswerBlur={handleTextAnswerBlur}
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