import { Award } from 'lucide-react';
import { motion } from 'motion/react';

export const FeaturesSection = () => {
    const PHONE_IMAGE_URL = '/phone.png';
    return (
        <section
            id="features"
            className="overflow-hidden border-t border-border/80 py-16 md:py-24"
        >
            <div className="container-page">
                <div className="grid items-center gap-12 md:grid-cols-2 md:gap-8">
                    <motion.div
                        initial={{ x: -36, opacity: 0 }}
                        whileInView={{ x: 0, opacity: 1 }}
                        viewport={{ once: true, amount: 0.45 }}
                        transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                        className="max-w-lg"
                    >
                        <motion.div
                            whileHover={{ rotate: 8, scale: 1.08 }}
                            transition={{ type: 'spring', stiffness: 350, damping: 18 }}
                            className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-surface shadow-2xs"
                        >
                            <Award className="h-4 w-4 text-secondary" />
                        </motion.div>
                        <h3 className="mt-5 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                            Від «Шукача маршрутів» до «Хроніка міста»
                        </h3>
                        <p className="mt-4 text-base leading-relaxed text-muted">
                            За кожне виконане завдання нараховуються бали. Збирай їх, підвищуй
                            рівень і відкривай нові звання.
                        </p>
                    </motion.div>

                    <div className="flex justify-center">
                        <motion.div
                            initial={{ x: 44, opacity: 0, rotate: 3 }}
                            whileInView={{ x: 0, opacity: 1, rotate: 0 }}
                            viewport={{ once: true, amount: 0.35 }}
                            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
                            className="relative flex items-center justify-center"
                        >
                            <motion.div
                                aria-hidden="true"
                                animate={{ scale: [1, 1.08, 1], opacity: [0.55, 0.8, 0.55] }}
                                transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
                                className="pointer-events-none absolute h-64 w-64 rounded-full bg-gradient-to-tr from-primary/20 via-secondary/20 to-transparent blur-2xl"
                            />

                            <motion.img
                                src={PHONE_IMAGE_URL}
                                alt="Інтерфейс застосунку CityQuest зі званнями та балами"
                                loading="lazy"
                                animate={{ y: [0, -8, 0], rotate: [0, 1, 0] }}
                                transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                                whileHover={{ y: -14, scale: 1.02, rotate: -1 }}
                                className="relative z-10 w-full max-w-[210px] object-contain drop-shadow-[0_20px_28px_rgba(0,0,0,0.14)] sm:max-w-[240px]"
                            />
                        </motion.div>
                    </div>
                </div>
            </div>
        </section>
    );
};

