import { motion } from 'motion/react';
import { AUTH_CONTENT } from './constants';

export const AuthHeroPanel = () => (
  <aside className="relative hidden p-5 lg:col-span-6 lg:flex lg:items-center">
    <motion.div
      initial={{ opacity: 0, scale: 0.97, x: 24 }}
      animate={{ opacity: 1, scale: 1, x: 0 }}
      transition={{ duration: 0.75, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
      className="relative h-[calc(100vh-2.5rem)] max-h-[780px] w-full overflow-hidden rounded-[2rem] border border-border/80 bg-surface shadow-sm"
    >
      <motion.img
        src={AUTH_CONTENT.HERO_IMAGE_URL}
        alt="CityQuest"
        initial={{ scale: 1.08 }}
        animate={{ scale: 1 }}
        transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
        className="h-full w-full object-cover object-center"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-foreground/85 via-foreground/20 to-transparent" />

      <motion.div
        initial={{ y: 28, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.7, delay: 0.32, ease: [0.22, 1, 0.36, 1] }}
        className="absolute inset-x-0 bottom-0 p-12 text-white"
      >
        <span className="inline-block rounded-full bg-white/15 px-3.5 py-1 text-xs font-medium backdrop-blur-md">
          {AUTH_CONTENT.BADGE_TEXT}
        </span>
        <h2 className="mt-4 max-w-md text-3xl font-bold leading-tight tracking-tight">
          {AUTH_CONTENT.HERO_TITLE}
        </h2>
        <p className="mt-2.5 max-w-md text-sm leading-relaxed text-white/80">
          {AUTH_CONTENT.HERO_SUBTITLE}
        </p>
      </motion.div>
    </motion.div>
  </aside>
);