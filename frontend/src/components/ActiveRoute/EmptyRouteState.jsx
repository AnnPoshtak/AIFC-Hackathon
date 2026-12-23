import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

export function EmptyRouteState({ error = '' }) {
  return (
    <div className="min-h-[100dvh] bg-background px-5 py-8 text-foreground">
      <div className="mx-auto max-w-lg">
        <Link to="/home" className="btn-outline w-fit px-4 py-2.5">
          <ArrowLeft className="h-4 w-4" /> Назад
        </Link>
        <div className="mt-16 rounded-3xl border border-border bg-surface p-8 text-center shadow-2xs">
          {error && <p role="alert" className="mb-3 text-xs font-semibold text-warning">{error}</p>}
          <h1 className="text-xl font-extrabold">Активного маршруту немає</h1>
          <p className="mt-2 text-sm text-muted">
            Створіть квест, щоб почати нову прогулянку.
          </p>
          <Link to="/new-quest" className="btn-primary mt-5 w-full">
            Створити квест
          </Link>
        </div>
      </div>
    </div>
  );
}
