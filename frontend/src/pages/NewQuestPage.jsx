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
      <NewQuestHeader />

      <main className="mx-auto max-w-lg px-5 pt-2">
        <div className="mb-5 px-1">
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground">
            Новий квест
          </h1>
          <p className="mt-1.5 text-sm text-muted">
            Налаштуй параметри своєї прогулянки
          </p>
        </div>

        <div className="divide-y divide-border rounded-card border border-border bg-surface shadow-2xs">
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
        </div>
      </main>

      <SubmitBar isFormValid={isFormValid} onSubmit={handleSubmit} />
    </div>
  );
};

export default NewQuestPage;
