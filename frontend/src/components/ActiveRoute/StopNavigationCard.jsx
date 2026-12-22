import { Check, MapPin, Navigation } from 'lucide-react';
import { motion } from 'motion/react';

export function StopNavigationCard({ stop, index, mapUrl, directionsUrl, onArrived }) {
  return (
    <div className="overflow-hidden rounded-3xl border border-border bg-surface shadow-2xs">
      <div className="h-[240px] bg-background">
        {mapUrl && (
          <iframe
            title={`Карта — ${stop.title}`}
            src={mapUrl}
            className="h-full w-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        )}
      </div>
      <div className="p-5">
        <div className="flex items-start gap-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-soft text-xs font-extrabold text-primary">
            {index + 1}
          </span>
          <div className="min-w-0">
            <h2 className="text-base font-bold leading-snug">{stop.title}</h2>
            {stop.address && (
              <p className="mt-1 flex items-start gap-1 text-xs leading-relaxed text-muted">
                <MapPin className="mt-0.5 h-3 w-3 shrink-0" />
                <span>{stop.address}</span>
              </p>
            )}
          </div>
        </div>
        {stop.description && (
          <p className="mt-4 text-sm leading-relaxed text-foreground/75">
            {stop.description}
          </p>
        )}
        <div className="mt-4 grid grid-cols-2 gap-2.5">
          {directionsUrl && (
            <motion.a
              href={directionsUrl}
              target="_blank"
              rel="noreferrer"
              whileTap={{ scale: 0.97 }}
              className="btn-outline w-full px-3 py-3 text-xs"
            >
              <Navigation className="h-4 w-4" /> Маршрут
            </motion.a>
          )}
          <motion.button
            type="button"
            onClick={onArrived}
            whileTap={{ scale: 0.97 }}
            className="btn-primary w-full px-3 py-3 text-xs"
          >
            <Check className="h-4 w-4" /> Я на місці
          </motion.button>
        </div>
      </div>
    </div>
  );
}
