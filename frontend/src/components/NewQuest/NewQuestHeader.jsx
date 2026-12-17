import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';

export const NewQuestHeader = () => (
  <header className="sticky top-0 z-20 bg-background/85 backdrop-blur-md">
    <div className="mx-auto flex h-16 max-w-lg items-center justify-between px-5">
      <Link
        to="/home"
        className="inline-flex items-center gap-2 rounded-full bg-surface px-3.5 py-2 text-xs font-semibold text-foreground shadow-2xs transition-colors hover:bg-primary-soft hover:text-primary"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Назад</span>
      </Link>

      <div className="flex items-center gap-2 text-sm font-bold tracking-tight">
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-white">
          <Compass className="h-3.5 w-3.5" />
        </span>
        <span>CityQuest</span>
      </div>

      <div className="w-16" aria-hidden="true" />
    </div>
  </header>
);
