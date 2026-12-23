import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { api } from '../api/client';
import { CategoriesSection } from '../components/NewQuest/CategoriesSection';
import { CompanionSection } from '../components/NewQuest/CompanionSection';
import { DurationSection } from '../components/NewQuest/DurationSection';
import { GeneratedTourResult } from '../components/NewQuest/GeneratedTourResult';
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
  } = useNewQuestForm();

  const generateTour = async (excludeCurrent = false) => {
    if ((!excludeCurrent && !isFormValid) || isGenerating) return;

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
        fromUserLocation: Boolean(form.coords),
        startLocation: form.coords || data.startLocation,
      };
      setGeneratedTour(tourWithStart);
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

  const handleStart = async () => {
    if (!generatedTour?.tourId) return;
    setIsGenerating(true);
    setGenerationError('');
    try {
      await api.post(`/api/tours/${generatedTour.tourId}/start`);
      navigate('/quest');
    } catch (error) {
      setGenerationError(error.response?.data?.detail || 'Не вдалося почати маршрут. Спробуй ще раз.');
    } finally {
      setIsGenerating(false);
    }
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
          <GeneratedTourResult
            tour={generatedTour}
            distanceKm={distanceKm}
            isGenerating={isGenerating}
            onRegenerate={() => generateTour(true)}
            onStart={handleStart}
          />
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
              <DurationSection minutes={minutes} onChange={setMinutes} />
              <SpendingSection allowSpending={allowSpending} onChange={setAllowSpending} />
              <LocationSection locationState={locationState} onRequestLocation={requestLocation} />
            </motion.div>
          </>
        )}
        {generationError && (
          <motion.p
            initial={{ y: 8, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="mt-3 rounded-2xl bg-warning-soft px-4 py-3 text-xs font-semibold leading-relaxed text-warning"
          >
            {generationError}
          </motion.p>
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