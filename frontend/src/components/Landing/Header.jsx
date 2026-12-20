import { Link } from 'react-router-dom';
import { ArrowUpRight, Compass } from 'lucide-react';
import { motion } from 'motion/react';

export const LandingHeader = () => {
  return (
    <motion.header
      initial={{ y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="relative z-10"
    >
      <div className="container-page flex h-20 items-center justify-between">
        <Link
          to="/"
          className="flex items-center gap-2.5 text-base font-bold tracking-tight text-foreground"
        >
          <motion.span
            whileHover={{ rotate: -8, scale: 1.08 }}
            whileTap={{ scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 350, damping: 18 }}
            className="flex h-8 w-8 items-center justify-center rounded-xl bg-foreground text-white shadow-xs"
          >
            <Compass className="h-4 w-4" />
          </motion.span>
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

        <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}>
          <Link
            to="/auth"
            className="inline-flex items-center gap-1.5 rounded-full bg-foreground px-5 py-2.5 text-xs font-semibold text-white shadow-xs transition-colors duration-200 hover:bg-foreground/90"
          >
            <span>Увійти</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </motion.div>
      </div>
    </motion.header>
  );
};
