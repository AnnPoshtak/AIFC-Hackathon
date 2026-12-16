import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';

export const AuthHeader = () => (
  <header className="flex items-center justify-between">
    <Link
      to="/"
      className="flex items-center gap-2.5 text-base font-bold tracking-tight text-foreground"
    >
      <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-foreground text-white shadow-xs">
        <Compass className="h-4 w-4" />
      </span>
      <span>CityQuest</span>
    </Link>

    <Link
      to="/"
      className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted transition-colors hover:text-foreground"
    >
      <ArrowLeft className="h-3.5 w-3.5" />
      <span>На головну</span>
    </Link>
  </header>
);