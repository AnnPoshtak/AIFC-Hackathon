import { motion } from 'motion/react';
import { CategoriesSection } from '../components/NewQuest/CategoriesSection';
import { CompanionSection } from '../components/NewQuest/CompanionSection';
import { DurationSection } from '../components/NewQuest/DurationSection';
import { LocationSection } from '../components/NewQuest/LocationSection';
import { NewQuestHeader } from '../components/NewQuest/NewQuestHeader';
import { SpendingSection } from '../components/NewQuest/SpendingSection';
import { SubmitBar } from '../components/NewQuest/SubmitBar';
import { useNewQuestForm } from '../components/NewQuest/useNewQuestForm';

export const NewQuestPage = () => {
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
          <CompanionSection
            companion={companion}
            onChange={handleCompanionChange}
          />
          <CategoriesSection
            categories={categories}
            customCategory={customCategory}
            isAutoPicked={isAutoPicked}
            onToggle={handleCategoryToggle}
            onCustomCategoryChange={setCustomCategory}
          />
          <DurationSection
            minutes={minutes}
            stopsCount={stopsCount}
            onChange={setMinutes}
          />
          <SpendingSection
            allowSpending={allowSpending}
            onChange={setAllowSpending}
          />
          <LocationSection
            locationState={locationState}
            onRequestLocation={requestLocation}
          />
        </motion.div>
      </main>

      <motion.div
        initial={{ y: 34, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.55, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
      >
        <SubmitBar isFormValid={isFormValid} onSubmit={handleSubmit} />
      </motion.div>
    </div>
  );
};

export default NewQuestPage;
