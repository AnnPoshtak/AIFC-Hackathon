import { Link } from 'react-router-dom';
import { ArrowUpRight, Compass } from 'lucide-react';

export const LandingHeader = () => {
  return (
    <header className="relative z-10">
      <div className="container-page flex h-20 items-center justify-between">
        <Link
          to="/"
          className="flex items-center gap-2.5 text-base font-bold tracking-tight text-foreground"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-foreground text-white shadow-xs">
            <Compass className="h-4 w-4" />
          </span>
          <span>CityQuest</span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          <a href="#how" className="nav-link">
            Як це працює
          </a>
          <a href="#features" className="nav-link">
            Можливості
          </a>
        </nav>

        <Link
          to="/auth"
          className="inline-flex items-center gap-1.5 rounded-full bg-foreground px-5 py-2.5 text-xs font-semibold text-white shadow-xs transition-all duration-200 hover:bg-foreground/90 active:scale-[0.97]"
        >
          <span>Увійти</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </header>
  );
};
