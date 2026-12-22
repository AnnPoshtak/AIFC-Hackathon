import { ArrowLeft } from 'lucide-react';

export function ActiveRouteHeader({ onExit }) {
  return (
    <header className="sticky top-0 z-20 border-b border-border/60 bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-lg items-center justify-between px-5">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-2 rounded-full px-3 py-2 text-xs font-bold text-muted transition-colors hover:bg-surface hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> Вийти
        </button>
        <span className="text-sm font-bold">CityQuest</span>
        <span className="w-[62px]" aria-hidden="true" />
      </div>
    </header>
  );
}
