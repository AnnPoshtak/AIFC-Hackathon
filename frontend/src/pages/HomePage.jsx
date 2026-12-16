import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, Compass, History } from 'lucide-react';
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
      <header className="sticky top-0 z-20 bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-lg items-center justify-between px-5">
          <Link
            to="/home"
            className="flex items-center gap-2 text-base font-bold tracking-tight"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-foreground text-white">
              <Compass className="h-4 w-4" />
            </span>
            <span>CityQuest</span>
          </Link>

          <div className="inline-flex items-center gap-1.5 rounded-full bg-surface px-3.5 py-1.5 text-xs font-semibold shadow-2xs">
            <Award className="h-3.5 w-3.5 text-secondary" />
            <span>{totalPoints} балів</span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-lg px-5 pt-4">
        {activeTab === TABS.HOME ? (
          <HomeTab
            totalPoints={totalPoints}
            history={history}
            onOpenQuest={handleOpenQuestInHistory}
          />
        ) : (
          <HistoryTab
            history={history}
            expandedQuestId={expandedQuestId}
            onToggleQuest={handleToggleQuest}
          />
        )}
      </main>

      <nav
        aria-label="Основна навігація"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-border/60 bg-surface/90 pb-safe backdrop-blur-lg"
      >
        <div className="mx-auto flex h-16 max-w-lg items-center justify-around px-6">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const isActive = activeTab === id;

            return (
              <button
                key={id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => setActiveTab(id)}
                className={`flex flex-col items-center gap-1 text-xs font-semibold transition-colors ${
                  isActive ? 'text-primary' : 'text-muted'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};

export default HomePage;