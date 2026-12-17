import { COMPANIONS } from './constants';

export const CompanionSection = ({ companion, onChange }) => (
  <section className="p-5 sm:p-6">
    <div className="mb-3.5">
      <h2 className="text-base font-bold text-foreground">З ким ідеш гуляти?</h2>
      <p className="mt-0.5 text-xs text-muted">
        Підлаштуємо формат завдань під вашу компанію
      </p>
    </div>

    <div className="grid grid-cols-2 gap-2.5">
      {COMPANIONS.map((item) => {
        const active = companion === item.id;

        return (
          <button
            key={item.id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(item)}
            className={`rounded-button px-4 py-3 text-center text-sm font-semibold transition-all active:scale-[0.98] ${
              active
                ? 'bg-primary text-white shadow-sm'
                : 'bg-primary-soft/60 text-foreground hover:bg-primary-soft hover:text-primary'
            }`}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  </section>
);
