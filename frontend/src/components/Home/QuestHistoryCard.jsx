import {
  CheckCircle2,
  ChevronDown,
  Clock,
  MapPin,
  Route,
  Users,
} from 'lucide-react';

export const QuestHistoryCard = ({ quest, isExpanded, onToggle }) => {
  return (
    <article className="overflow-hidden rounded-3xl bg-surface shadow-2xs transition-all">
      <button
        type="button"
        aria-expanded={isExpanded}
        onClick={onToggle}
        className="flex w-full items-center justify-between gap-3 p-4 text-left transition-colors active:bg-background/50"
      >
        <div className="min-w-0 flex-1">
          <p className="text-xs text-muted">
            {quest.date} • {quest.duration}
          </p>
          <h2 className="mt-1 truncate text-sm font-bold text-foreground">
            {quest.title}
          </h2>
          <div className="mt-1.5 flex items-center gap-3 text-xs text-muted">
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3 w-3 text-primary" />
              {quest.steps.length} локацій
            </span>
            <span className="inline-flex items-center gap-1 font-medium text-primary">
              <span>Детальніше</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-200 ${
                  isExpanded ? 'rotate-180' : ''
                }`}
              />
            </span>
          </div>
        </div>

        <div className="shrink-0 rounded-2xl bg-primary-soft px-3 py-2 text-right">
          <p className="text-sm font-extrabold text-primary">
            +{quest.aiScore}
          </p>
          <p className="text-[10px] font-medium text-primary/80">балів AI</p>
        </div>
      </button>

      {isExpanded && (
        <div className="border-t border-border/60 bg-background/40 px-4 pb-4 pt-3">
          <div className="mb-3 flex flex-wrap items-center gap-2 text-xs text-muted">
            <span className="inline-flex items-center gap-1 rounded-full bg-surface px-2.5 py-1">
              <Users className="h-3 w-3 text-primary" />
              {quest.company}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-surface px-2.5 py-1">
              <Clock className="h-3 w-3 text-secondary" />
              {quest.duration}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-surface px-2.5 py-1">
              <Route className="h-3 w-3 text-primary" />
              {quest.steps.length} точок
            </span>
          </div>

          <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-muted">
            Шлях маршруту
          </p>

          <ol className="relative space-y-3 pl-4 before:absolute before:bottom-2 before:left-[5px] before:top-2 before:w-px before:bg-border">
            {quest.steps.map((step) => (
              <li key={step.order} className="relative">
                <span className="absolute -left-4 top-1 flex h-2.5 w-2.5 items-center justify-center rounded-full bg-primary ring-4 ring-background" />
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold text-foreground">
                      {step.order}. {step.place}
                    </p>
                    <p className="mt-0.5 text-xs text-muted">
                      {step.taskSummary}
                    </p>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-0.5 text-xs font-semibold text-success">
                    <CheckCircle2 className="h-3 w-3" />
                    <span>+{step.points}</span>
                  </span>
                </div>
              </li>
            ))}
          </ol>
        </div>
      )}
    </article>
  );
};