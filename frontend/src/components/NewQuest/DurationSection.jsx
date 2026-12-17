import { TIME_PRESETS } from './constants';

export const DurationSection = ({ minutes, stopsCount, onChange }) => (
  <section className="p-5 sm:p-6">
    <div className="flex items-start justify-between gap-3">
      <div>
        <h2 className="text-base font-bold text-foreground">
          Скільки є часу?
        </h2>
        <p className="mt-0.5 text-xs text-muted">
          Орієнтовно {stopsCount} локацій на маршруті
        </p>
      </div>

      <span className="badge shrink-0">{minutes} хв</span>
    </div>

    <div className="mt-4 grid grid-cols-5 gap-1.5">
      {TIME_PRESETS.map((value) => {
        const active = minutes === value;

        return (
          <button
            key={value}
            type="button"
            onClick={() => onChange(value)}
            className={`rounded-button py-2 text-xs font-bold transition-colors ${
              active
                ? 'bg-primary text-white shadow-2xs'
                : 'bg-background text-muted hover:bg-primary-soft hover:text-primary'
            }`}
          >
            {value} хв
          </button>
        );
      })}
    </div>

    <div className="mt-4">
      <input
        type="range"
        min={30}
        max={240}
        step={15}
        value={minutes}
        onChange={(event) => onChange(Number(event.target.value))}
        aria-label="Час прогулянки в хвилинах"
        className="h-2 w-full cursor-pointer appearance-none rounded-full bg-background accent-primary"
      />
      <div className="mt-1.5 flex justify-between text-[11px] text-muted">
        <span>30 хв</span>
        <span>120 хв</span>
        <span>240 хв</span>
      </div>
    </div>
  </section>
);
