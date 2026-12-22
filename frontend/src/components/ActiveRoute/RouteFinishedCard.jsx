import { Check } from 'lucide-react';

export function RouteFinishedCard({ completedCount, skippedCount, onHome }) {
  return (
    <section className="rounded-3xl border border-border bg-surface px-6 py-10 text-center shadow-2xs">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-success-soft text-success">
        <Check className="h-6 w-6" />
      </div>
      <h1 className="mt-5 text-2xl font-extrabold tracking-tight">
        Маршрут пройдено
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        {completedCount} локацій виконано · {skippedCount} пропущено
      </p>
      <button
        type="button"
        onClick={onHome}
        className="btn-primary mt-6 w-full rounded-full"
      >
        До головної
      </button>
    </section>
  );
}
