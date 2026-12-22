import { Compass, History } from 'lucide-react';
import { motion } from 'motion/react';
import { TABS } from './constants';

const NAV_ITEMS = [
  { id: TABS.HOME, label: 'Головна', icon: Compass },
  { id: TABS.HISTORY, label: 'Історія', icon: History },
];

export function HomeBottomNavigation({ activeTab, onChange }) {
  return (
    <nav
      aria-label="Основна навігація"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-border/60 bg-surface/90 pb-safe backdrop-blur-lg"
    >
      <div className="mx-auto flex h-16 max-w-lg items-center justify-around px-6">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              aria-current={isActive ? 'page' : undefined}
              onClick={() => onChange(id)}
              className={`relative flex flex-col items-center gap-1 text-xs font-semibold transition-colors ${isActive ? 'text-primary' : 'text-muted'}`}
            >
              {isActive && (
                <motion.span
                  layoutId="home-nav"
                  className="absolute -top-2 h-1 w-5 rounded-full bg-primary"
                />
              )}
              <Icon className="h-5 w-5" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
