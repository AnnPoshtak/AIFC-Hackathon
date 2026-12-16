import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Award } from 'lucide-react';
import { GREETINGS } from './constants';
import { getCompletedTasksCount, getRankProgress } from '../../utils/home';

export const HomeTab = ({ totalPoints, history, onOpenQuest }) => {
  const [greeting] = useState(
    () => GREETINGS[Math.floor(Math.random() * GREETINGS.length)]
  );

  const { level, currentRank, nextRank, progressPercent } =
    getRankProgress(totalPoints);
  const totalTasksCompleted = getCompletedTasksCount(history);
  const lastQuest = history[0] ?? null;

  return (
    <div className="space-y-6">
      <section className="pt-2">
        <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-foreground">
          {greeting.title}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          {greeting.subtitle}
        </p>
      </section>

      <section className="pt-1">
        <Link
          to="/quest/new"
          className="btn-primary w-full rounded-full py-4 text-base shadow-sm active:scale-[0.98]"
        >
          <span>Новий квест</span>
          <ArrowUpRight className="h-5 w-5" />
        </Link>
        <p className="mt-2.5 text-center text-xs text-muted">
          Обери компанію, час і точку старту для прогулянки
        </p>
      </section>

      <section className="grid grid-cols-2 gap-3" aria-label="Статистика">
        <div className="rounded-3xl bg-surface p-4 shadow-2xs">
          <p className="text-xs text-muted">Пройдено квестів</p>
          <p className="mt-1 text-2xl font-extrabold text-foreground">
            {history.length}
          </p>
        </div>

        <div className="rounded-3xl bg-surface p-4 shadow-2xs">
          <p className="text-xs text-muted">Виконано завдань</p>
          <p className="mt-1 text-2xl font-extrabold text-foreground">
            {totalTasksCompleted}
          </p>
        </div>
      </section>

      <section className="rounded-3xl bg-surface p-5 shadow-2xs" aria-label="Прогрес рангу">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-secondary-soft text-secondary">
              <Award className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-muted">Твоє звання</p>
              <p className="text-base font-bold text-foreground">
                {currentRank.name}
              </p>
            </div>
          </div>

          <span className="rounded-full bg-primary-soft px-3 py-1 text-xs font-bold text-primary">
            Рівень {level}
          </span>
        </div>

        <div className="mt-5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted">
              {nextRank ? `Далі — «${nextRank.name}»` : 'Максимальний рівень'}
            </span>
            {nextRank && (
              <span className="font-semibold text-foreground">
                {totalPoints} / {nextRank.minPoints}
              </span>
            )}
          </div>

          <div
            className="mt-2 h-2 w-full overflow-hidden rounded-full bg-background"
            role="progressbar"
            aria-valuenow={progressPercent}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="h-full rounded-full bg-primary transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </section>

      {lastQuest && (
        <section>
          <div className="mb-2.5 flex items-center justify-between px-1">
            <span className="text-xs font-semibold text-muted">
              Остання прогулянка
            </span>
            <button
              type="button"
              onClick={() => onOpenQuest(null)}
              className="text-xs font-semibold text-primary hover:underline"
            >
              Уся історія
            </button>
          </div>

          <button
            type="button"
            onClick={() => onOpenQuest(lastQuest.id)}
            className="flex w-full items-center justify-between gap-3 rounded-3xl bg-surface p-4 text-left shadow-2xs transition-transform active:scale-[0.98]"
          >
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-foreground">
                {lastQuest.title}
              </p>
              <p className="mt-0.5 text-xs text-muted">
                {lastQuest.date} • {lastQuest.steps.length} локацій
              </p>
            </div>
            <span className="shrink-0 rounded-full bg-primary-soft px-3 py-1 text-xs font-bold text-primary">
              +{lastQuest.aiScore}
            </span>
          </button>
        </section>
      )}
    </div>
  );
};