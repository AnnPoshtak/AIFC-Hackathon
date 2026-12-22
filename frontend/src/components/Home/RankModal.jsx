import { useRef, useState } from 'react';
import { toPng } from 'html-to-image';
import {
  X,
  Compass,
  Award,
  Check,
  Lock,
  Share2,
  Download,
} from 'lucide-react';
import { RANKS } from './constants';

export const RankModal = ({
  isOpen,
  onClose,
  totalPoints,
  questsCount,
  rankInfo,
}) => {
  const { level, currentRank, nextRank, progressPercent } = rankInfo;
  const cardRef = useRef(null);
  const [isSharing, setIsSharing] = useState(false);

  if (!isOpen) return null;

  const handleShareCard = async () => {
    if (!cardRef.current) return;
    setIsSharing(true);

    try {
      const dataUrl = await toPng(cardRef.current, {
        cacheBust: true,
        pixelRatio: 2,
        style: { margin: '0' },
      });

      const response = await fetch(dataUrl);
      const blob = await response.blob();
      const file = new File([blob], `cityquest-level-${level}.png`, {
        type: 'image/png',
      });

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: `CityQuest — ${currentRank.name}`,
          text: `Я вже на ${level}-му рівні (${totalPoints} балів) у CityQuest!`,
        });
      } else {
        const link = document.createElement('a');
        link.download = `cityquest-level-${level}.png`;
        link.href = dataUrl;
        link.click();
      }
    } catch (err) {
      console.error('Не вдалося створити картку:', err);
    } finally {
      setIsSharing(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/30 backdrop-blur-xs sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-md flex-col overflow-hidden rounded-t-3xl bg-background shadow-[0_24px_60px_rgba(24,24,40,.14)] sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Шапка */}
        <div className="flex items-center justify-between px-6 pt-5 pb-3">
          <h2 className="font-display text-lg font-extrabold tracking-tight text-foreground">
            Твої звання
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-surface text-muted shadow-2xs transition-colors hover:text-foreground"
            aria-label="Закрити"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Контент зі скролом */}
        <div className="space-y-5 overflow-y-auto px-5 pb-6">
          {/* Картка для шерингу в точному стилі сайту */}
          <div className="space-y-3">
            <div ref={cardRef} className="rounded-3xl bg-background p-4">
              <div className="rounded-3xl bg-surface p-5 shadow-2xs">
                {/* Логотип як у хедері + бейдж рівня */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-foreground text-white">
                      <Compass className="h-4 w-4" />
                    </div>
                    <span className="font-display text-sm font-extrabold tracking-tight text-foreground">
                      CityQuest
                    </span>
                  </div>

                  <span className="rounded-full bg-primary-soft px-3 py-1 text-xs font-bold text-primary">
                    Рівень {level}
                  </span>
                </div>

                {/* Блок звання — точно як на головній */}
                <div className="mt-6 flex items-center gap-3.5">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-secondary-soft text-secondary">
                    <Award className="h-6 w-6" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-muted">Твоє звання</p>
                    <p className="truncate font-display text-xl font-extrabold tracking-tight text-foreground">
                      {currentRank.name}
                    </p>
                  </div>
                </div>

                {/* Прогрес-бар */}
                <div className="mt-5">
                  <div className="mb-2.5 flex items-center justify-between gap-2 text-xs leading-normal">
                    <span className="min-w-0 truncate text-muted">
                      {nextRank
                        ? `Далі — «${nextRank.name}»`
                        : 'Максимальний рівень'}
                    </span>
                    {nextRank && (
                      <span className="shrink-0 font-semibold text-foreground">
                        {totalPoints} / {nextRank.minPoints}
                      </span>
                    )}
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-background">
                    <div
                      className="h-full rounded-full bg-primary transition-all duration-500"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                </div>

                {/* Міні-статистика в тих же пропорціях */}
                <div className="mt-5 grid grid-cols-2 gap-3">
                  <div className="rounded-2xl bg-background p-3.5">
                    <p className="text-xs text-muted">Пройдено квестів</p>
                    <p className="mt-0.5 font-display text-xl font-extrabold text-foreground">
                      {questsCount}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-background p-3.5">
                    <p className="text-xs text-muted">Кількість балів</p>
                    <p className="mt-0.5 font-display text-xl font-extrabold text-foreground">
                      {totalPoints}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleShareCard}
              disabled={isSharing}
              className="btn-primary w-full rounded-full py-3.5 text-sm shadow-sm active:scale-[0.98] disabled:opacity-60"
            >
              {isSharing ? (
                <span>Готуємо картку...</span>
              ) : (
                <>
                  {navigator.canShare ? (
                    <Share2 className="h-4 w-4" />
                  ) : (
                    <Download className="h-4 w-4" />
                  )}
                  <span>Поділитися званням</span>
                </>
              )}
            </button>
          </div>

          {/* Список усіх звань — як ваша "Історія маршрутів" */}
          <div>
            <div className="mb-2.5 flex items-center justify-between px-1">
              <span className="text-xs font-semibold text-muted">
                Усі звання
              </span>
              <span className="text-xs font-semibold text-muted">
                {level} з {RANKS.length}
              </span>
            </div>

            <div className="space-y-2.5">
              {RANKS.map((rank, index) => {
                const rankLevel = index + 1;
                const isCurrent = rankLevel === level;
                const isUnlocked = totalPoints >= rank.minPoints;
                const pointsLeft = rank.minPoints - totalPoints;

                return (
                  <div
                    key={rank.name}
                    className={`flex items-center justify-between gap-3 rounded-3xl bg-surface p-4 shadow-2xs ${
                      isCurrent ? 'ring-2 ring-primary/25' : ''
                    } ${!isUnlocked ? 'opacity-65' : ''}`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${
                          isCurrent
                            ? 'bg-secondary-soft text-secondary'
                            : isUnlocked
                            ? 'bg-primary-soft text-primary'
                            : 'bg-background text-muted'
                        }`}
                      >
                        {isCurrent ? (
                          <Award className="h-5 w-5" />
                        ) : isUnlocked ? (
                          <Check className="h-4 w-4" />
                        ) : (
                          <Lock className="h-4 w-4" />
                        )}
                      </div>

                      <div>
                        <p className="text-sm font-bold text-foreground">
                          {rank.name}
                        </p>
                        <p className="text-xs text-muted">
                          Рівень {rankLevel} • від {rank.minPoints} балів
                        </p>
                      </div>
                    </div>

                    <div className="shrink-0">
                      {isCurrent ? (
                        <span className="rounded-full bg-primary px-3 py-1 text-xs font-bold text-white">
                          Зараз
                        </span>
                      ) : isUnlocked ? (
                        <span className="rounded-full bg-primary-soft px-3 py-1 text-xs font-bold text-primary">
                          Є
                        </span>
                      ) : (
                        <span className="text-xs font-semibold text-muted">
                          +{pointsLeft}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};