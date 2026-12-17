export const SpendingSection = ({ allowSpending, onChange }) => (
  <section className="p-5 sm:p-6">
    <div className="flex items-center justify-between gap-4">
      <div>
        <h2 className="text-base font-bold text-foreground">
          Чи плануєте витрати?
        </h2>
        <p className="mt-0.5 text-xs text-muted">
          {allowSpending
            ? 'Включимо музеї та виставки з квитками'
            : 'Лише безкоштовні локації та вулиці'}
        </p>
      </div>

      <div className="inline-flex shrink-0 rounded-button bg-background p-1">
        <button
          type="button"
          aria-pressed={allowSpending}
          onClick={() => onChange(true)}
          className={`rounded-lg px-4 py-2 text-xs font-bold transition-all ${
            allowSpending
              ? 'bg-primary text-white shadow-2xs'
              : 'text-muted hover:text-primary'
          }`}
        >
          Так
        </button>
        <button
          type="button"
          aria-pressed={!allowSpending}
          onClick={() => onChange(false)}
          className={`rounded-lg px-4 py-2 text-xs font-bold transition-all ${
            !allowSpending
              ? 'bg-primary text-white shadow-2xs'
              : 'text-muted hover:text-primary'
          }`}
        >
          Ні
        </button>
      </div>
    </div>
  </section>
);
