import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { motion } from 'motion/react';

export const BottomCtaSection = () => {
  return (
    <section className="py-20 text-center md:py-28">
      <motion.div
        initial={{ y: 32, opacity: 0, scale: 0.98 }}
        whileInView={{ y: 0, opacity: 1, scale: 1 }}
        viewport={{ once: true, amount: 0.5 }}
        transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
        className="container-page max-w-2xl"
      >
        <h2 className="text-3xl font-extrabold tracking-[-0.02em] text-foreground sm:text-5xl">
          Подивимось на Кропивницький по-новому?
        </h2>
        <p className="mt-4 text-base text-muted sm:text-lg">
          Обери компанію, час і старт — та вирушай на прогулянку.
        </p>
        <div className="mt-8">
          <motion.div whileHover={{ y: -4 }} whileTap={{ scale: 0.97 }} className="inline-block">
            <Link
              to="/auth"
              className="inline-flex items-center gap-2 rounded-full bg-foreground px-8 py-4 text-sm font-semibold text-white transition-colors hover:bg-foreground/90"
            >
              <span>Почати пригоду</span>
              <motion.span
                animate={{ x: [0, 3, 0], y: [0, -3, 0] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
              >
                <ArrowUpRight className="h-4 w-4" />
              </motion.span>
            </Link>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
};