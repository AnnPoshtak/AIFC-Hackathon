import { QuestHistoryCard } from './QuestHistoryCard';

export const HistoryTab = ({ history, expandedQuestId, onToggleQuest }) => {
  return (
    <div className="space-y-4 pt-2">
      <div className="flex items-baseline justify-between">
        <h1 className="text-2xl font-extrabold tracking-tight">
          Історія маршрутів
        </h1>
        <span className="text-xs font-medium text-muted">
          {history.length} пройдено
        </span>
      </div>

      {history.length === 0 ? (
        <div className="rounded-3xl bg-surface p-8 text-center shadow-2xs">
          <p className="text-base font-bold">Поки що порожньо</p>
          <p className="mt-1 text-xs text-muted">
            Пройди свій перший квест, щоб побачити історію тут.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {history.map((quest) => (
            <QuestHistoryCard
              key={quest.id}
              quest={quest}
              isExpanded={expandedQuestId === quest.id}
              onToggle={() => onToggleQuest(quest.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
};