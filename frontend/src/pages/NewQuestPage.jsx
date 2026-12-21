import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { Clock3, ExternalLink, MapPin, Navigation, Play, RotateCcw } from 'lucide-react';
import { api } from '../api/client';
import { CategoriesSection } from '../components/NewQuest/CategoriesSection';
import { CompanionSection } from '../components/NewQuest/CompanionSection';
import { DurationSection } from '../components/NewQuest/DurationSection';
import { LocationSection } from '../components/NewQuest/LocationSection';
import { NewQuestHeader } from '../components/NewQuest/NewQuestHeader';
import { SpendingSection } from '../components/NewQuest/SpendingSection';
import { SubmitBar } from '../components/NewQuest/SubmitBar';
import { useNewQuestForm } from '../components/NewQuest/useNewQuestForm';

export const NewQuestPage = () => {
  const navigate = useNavigate();
  const [generatedTour, setGeneratedTour] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationError, setGenerationError] = useState('');
  const {
    allowSpending,
    categories,
    companion,
    customCategory,
    handleCategoryToggle,
    handleCompanionChange,
    handleSubmit,
    isAutoPicked,
    isFormValid,
    locationState,
    minutes,
    requestLocation,
    setAllowSpending,
    setCustomCategory,
    setMinutes,
    stopsCount,
  } = useNewQuestForm();

  const generateTour = async (excludeCurrent = false) => {
    if (!isFormValid || isGenerating) return;

    setIsGenerating(true);
    setGenerationError('');

    try {
      const form = handleSubmit(excludeCurrent);
      const { data } = await api.post('/api/tours/generate', {
        userLocation: form.coords,
        categories: form.categories,
        maxDurationMinutes: form.minutes,
        onlyFree: !form.allowSpending,
        excludedLocationIds: excludeCurrent
          ? (generatedTour?.stops?.map((stop) => stop.locationId) ?? [])
          : [],
        seed: Date.now() + Math.floor(Math.random() * 100000),
      });

      const tourWithStart = {
        ...data,
        coordVersion: 2,
        startLocation: form.coords || data.startLocation,
      };

      setGeneratedTour(tourWithStart);
      localStorage.setItem('cq_active_tour', JSON.stringify(tourWithStart));
    } catch (error) {
      const detail = error.response?.data?.detail;
      setGenerationError(
        typeof detail === 'string'
          ? detail
          : 'Не вдалося скласти маршрут. Перевір підключення до інтернету та спробуй ще раз.'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleStart = () => {
    localStorage.setItem('cq_route_active', 'true');
    localStorage.setItem('cq_route_started', 'false');
    localStorage.setItem('cq_route_progress', JSON.stringify({
      currentIndex: 0,
      phase: 'navigate',
      completedIds: [],
      skippedIds: [],
    }));
    navigate('/quest');
  };

  const distanceKm = generatedTour
    ? (generatedTour.totalDistanceMeters / 1000).toFixed(1)
    : '0';

  return (
    <div className="min-h-screen bg-background pb-32 text-foreground antialiased selection:bg-primary selection:text-white">
      <motion.div
        initial={{ y: -14, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      >
        <NewQuestHeader />
      </motion.div>

      <main className="mx-auto max-w-lg px-5 pt-2">
        {generatedTour ? (
          <motion.section
            initial={{ y: 24, opacity: 0, scale: 0.985 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="mb-5 px-1">
              <h1 className="text-3xl font-extrabold tracking-tight text-foreground">
                Прогулянка {Math.max(generatedTour.stops.length, 1)} локацій
              </h1>
              <p className="mt-1.5 text-sm text-muted">
                Ми підібрали послідовність з урахуванням часу та точки старту.
              </p>
            </div>

            <div className="overflow-hidden rounded-card border border-border bg-surface shadow-2xs">
              <div className="grid grid-cols-2 border-b border-border">
                <div className="flex items-center gap-2.5 px-5 py-4">
                  <Clock3 className="h-4 w-4 text-primary" />
                  <div>
                    <p className="text-[11px] text-muted">Усього</p>
                    <p className="text-sm font-bold">~{generatedTour.totalDurationMinutes} хв</p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5 border-l border-border px-5 py-4">
                  <Navigation className="h-4 w-4 text-secondary" />
                  <div>
                    <p className="text-[11px] text-muted">Відстань</p>
                    <p className="text-sm font-bold">~{distanceKm} км</p>
                  </div>
                </div>
              </div>

              <ol className="px-5 py-2">
                {generatedTour.stops.map((stop, index) => (
                  <motion.li
                    key={`${stop.locationId}-${stop.order}`}
                    initial={{ x: 16, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: 0.08 + index * 0.07, duration: 0.38 }}
                    className="flex gap-4 py-4"
                  >
                    <div className="flex w-8 shrink-0 flex-col items-center">
                      <span
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-extrabold"
                        style={{ backgroundColor: '#ede9fe', color: '#5b21b6' }}
                      >
                        {stop.order}
                      </span>
                      {index < generatedTour.stops.length - 1 && (
                        <span
                          aria-hidden="true"
                          className="my-1 min-h-8 flex-1 border-l-2 border-dashed"
                          style={{ borderColor: '#c4b5fd' }}
                        />
                      )}
                    </div>

                    <div className="min-w-0 flex-1 pt-0.5">
                      {stop.googleMapsUrl ? (
                        <a
                          href={stop.googleMapsUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="group flex items-start gap-1.5 text-sm font-bold leading-snug text-foreground hover:text-primary"
                        >
                          <h2 className="min-w-0">{stop.title}</h2>
                          <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0 opacity-55 transition-opacity group-hover:opacity-100" />
                        </a>
                      ) : (
                        <h2 className="text-sm font-bold leading-snug text-foreground">
                          {stop.title}
                        </h2>
                      )}

                      {stop.description && (
                        <p className="mt-1.5 text-xs leading-relaxed text-foreground/75">
                          {stop.description}
                        </p>
                      )}

                      {stop.address && (
                        <p className="mt-1.5 flex items-start gap-1 text-xs leading-relaxed text-muted">
                          <MapPin className="mt-0.5 h-3 w-3 shrink-0" />
                          <span>{stop.address}</span>
                        </p>
                      )}

                      <p className="mt-2 text-[11px] font-semibold text-muted">
                        ~{stop.walkTimeFromPrevMinutes} хв пішки {index === 0 ? (generatedTour.fromUserLocation ? 'від тебе' : 'від центру міста') : 'від попередньої точки'} · {stop.stayDurationMinutes} хв на місці
                      </p>
                    </div>
                  </motion.li>
                ))}
              </ol>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <motion.button
                type="button"
                onClick={() => generateTour(true)}
                disabled={isGenerating}
                whileTap={{ scale: 0.97 }}
                className="btn-outline w-full py-3.5"
              >
                <RotateCcw className="h-4 w-4" />
                <span>{isGenerating ? 'Складаємо...' : 'Перегенерувати'}</span>
              </motion.button>
              <motion.button
                type="button"
                onClick={handleStart}
                whileTap={{ scale: 0.97 }}
                className="btn-primary w-full py-3.5"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>Почати</span>
              </motion.button>
            </div>
          </motion.section>
        ) : (
          <>
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="mb-5 px-1"
            >
              <h1 className="text-3xl font-extrabold tracking-tight text-foreground">
                Новий квест
              </h1>
              <p className="mt-1.5 text-sm text-muted">
                Налаштуй параметри своєї прогулянки
              </p>
            </motion.div>

            <motion.div
              initial={{ y: 28, opacity: 0, scale: 0.98 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              transition={{ duration: 0.65, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
              className="divide-y divide-border rounded-card border border-border bg-surface shadow-2xs"
            >
              <CompanionSection companion={companion} onChange={handleCompanionChange} />
              <CategoriesSection
                categories={categories}
                customCategory={customCategory}
                isAutoPicked={isAutoPicked}
                onToggle={handleCategoryToggle}
                onCustomCategoryChange={setCustomCategory}
              />
              <DurationSection minutes={minutes} stopsCount={stopsCount} onChange={setMinutes} />
              <SpendingSection allowSpending={allowSpending} onChange={setAllowSpending} />
              <LocationSection locationState={locationState} onRequestLocation={requestLocation} />
            </motion.div>

            {generationError && (
              <motion.p
                initial={{ y: 8, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="mt-3 rounded-2xl bg-warning-soft px-4 py-3 text-xs font-semibold leading-relaxed text-warning"
              >
                {generationError}
              </motion.p>
            )}
          </>
        )}
      </main>

      {!generatedTour && (
        <motion.div
          initial={{ y: 34, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.55, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
        >
          <SubmitBar
            isFormValid={isFormValid}
            isLoading={isGenerating}
            onSubmit={() => generateTour(false)}
          />
        </motion.div>
      )}
    </div>
  );
};

export default NewQuestPage;
