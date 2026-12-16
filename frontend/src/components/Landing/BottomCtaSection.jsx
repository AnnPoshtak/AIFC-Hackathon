import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

export const BottomCtaSection = () => {
  return (
    <section className="py-20 text-center md:py-28">
      <div className="container-page max-w-2xl">
        <h2 className="text-3xl font-extrabold tracking-[-0.02em] text-foreground sm:text-5xl">
          Подивимось на Кропивницький по-новому?
        </h2>
        <p className="mt-4 text-base text-muted sm:text-lg">
          Обери компанію, час і старт — та вирушай на прогулянку.
        </p>
        <div className="mt-8">
          <Link
            to="/auth"
            className="inline-flex items-center gap-2 rounded-full bg-foreground px-8 py-4 text-sm font-semibold text-white transition-all hover:bg-foreground/90 active:scale-[0.98]"
          >
            <span>Почати пригоду</span>
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
};