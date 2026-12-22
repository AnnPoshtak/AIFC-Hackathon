import { MapPin, Navigation } from 'lucide-react';
import { motion } from 'motion/react';

export function ActiveRouteNotice({ stop, index, total, onCancel, onContinue }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="mb-5 rounded-3xl border border-primary/15 bg-primary-soft/60 p-4"
    >
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-primary text-white">
          <Navigation className="h-4 w-4" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold text-primary">Незавершена подорож</p>
          <p className="mt-0.5 truncate text-sm font-bold text-foreground">
            {stop?.title || 'Міська прогулянка'}
          </p>
          <p className="mt-1 flex items-center gap-1 text-xs text-muted">
            <MapPin className="h-3 w-3" />
            Точка {index + 1} з {total}
          </p>
        </div>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2.5">
        <button type="button" onClick={onCancel} className="btn-outline w-full px-3 py-3 text-xs">
          Скасувати
        </button>
        <button type="button" onClick={onContinue} className="btn-primary w-full px-3 py-3 text-xs">
          Продовжити
        </button>
      </div>
    </motion.section>
  );
}
