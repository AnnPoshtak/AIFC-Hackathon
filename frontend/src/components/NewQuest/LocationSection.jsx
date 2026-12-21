import { Loader2, Navigation } from 'lucide-react';

const LOCATION_COPY = {
  idle: 'Поділися геопозицією — маршрут почнеться біля тебе',
  loading: 'З’ясовуємо, звідки зручно розпочати прогулянку...',
  ready: 'Місцезнаходження визначено — перша точка від тебе',
  error: 'Не вдалося отримати твоє місцезнаходження. Ми спокійно почнемо маршрут із центральної точки міста.',
};

const LOCATION_BUTTON_COPY = {
  idle: 'Визначити моє місцезнаходження',
  loading: 'Визначаємо місцезнаходження...',
  ready: 'Оновити геопозицію',
  error: 'Визначити моє місцезнаходження',
};

export const LocationSection = ({ locationState, onRequestLocation }) => {
  const isReady = locationState === 'ready';
  const isLoading = locationState === 'loading';

  return (
    <section className="p-5 sm:p-6">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-foreground">Точка старту</h2>
          <p className="mt-0.5 text-xs text-muted">
            {LOCATION_COPY[locationState]}
          </p>
        </div>

        {isReady && <span className="badge-green shrink-0">Готово</span>}
        {locationState === 'error' && (
          <span className="shrink-0 rounded-full bg-warning-soft px-3 py-1 text-[11px] font-bold text-warning">
            Центр міста
          </span>
        )}
      </div>

      <button
        type="button"
        onClick={onRequestLocation}
        disabled={isLoading}
        className={`mt-3.5 flex w-full items-center justify-center gap-2 rounded-button py-3 text-xs font-bold transition-all active:scale-[0.99] disabled:opacity-60 ${
          isReady
            ? 'bg-success-soft text-success'
            : 'bg-primary-soft text-primary hover:bg-primary hover:text-white'
        }`}
      >
        {isLoading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Navigation className="h-4 w-4" />
        )}
        <span>{LOCATION_BUTTON_COPY[locationState]}</span>
      </button>
    </section>
  );
};
