import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { motion } from 'motion/react';
import { LandingHeader } from './Header';

export const HeroSection = () => {
    const HERO_IMAGE_URL = '/hero.png';
    return (
        <div className="relative overflow-hidden">
            <motion.div
                initial={{ scale: 1.08, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-0 bg-cover bg-center bg-no-repeat"
                style={{ backgroundImage: `url('${HERO_IMAGE_URL}')` }}
            />

            <div className="absolute inset-0 bg-gradient-to-b from-background/90 via-background/85 to-background/95 md:bg-gradient-to-r md:from-background md:via-background/85 md:to-background/10" />
            <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-background to-transparent" />

            <LandingHeader />

            <section className="relative z-10 pb-28 pt-14 md:pb-36 md:pt-24">
                <div className="container-page">
                    <motion.div
                        initial="hidden"
                        animate="visible"
                        variants={{
                            hidden: {},
                            visible: { transition: { staggerChildren: 0.11, delayChildren: 0.18 } },
                        }}
                        className="max-w-xl"
                    >
                        <motion.h1
                            variants={{ hidden: { y: 28, opacity: 0 }, visible: { y: 0, opacity: 1 } }}
                            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                            className="mt-4 text-4xl font-extrabold leading-[1.06] tracking-[-0.03em] text-foreground sm:text-6xl"
                        >
                            Маршрут, зібраний
                            <br />
                            під тебе
                        </motion.h1>

                        <motion.p
                            variants={{ hidden: { y: 22, opacity: 0 }, visible: { y: 0, opacity: 1 } }}
                            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                            className="mt-6 max-w-md text-base leading-relaxed text-foreground/80 sm:text-lg"
                        >
                            Обираєш компанію, час і старт — отримуєш прогулянку містом із
                            завданнями та історіями.
                        </motion.p>

                        <motion.div
                            variants={{ hidden: { y: 18, opacity: 0 }, visible: { y: 0, opacity: 1 } }}
                            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                            className="mt-9 flex flex-wrap items-center gap-3.5"
                        >
                            <motion.div whileHover={{ y: -3 }} whileTap={{ scale: 0.97 }}>
                                <Link
                                    to="/auth"
                                    className="btn-primary rounded-full px-7 py-3.5 text-sm shadow-sm"
                                >
                                    <span>Створити маршрут</span>
                                    <ArrowUpRight className="h-4 w-4" />
                                </Link>
                            </motion.div>

                            <motion.a
                                href="#how"
                                whileHover={{ y: -3 }}
                                whileTap={{ scale: 0.97 }}
                                className="inline-flex items-center justify-center rounded-full border border-border/80 bg-surface/80 px-7 py-3.5 text-sm font-semibold text-foreground backdrop-blur-md transition-colors hover:bg-surface"
                            >
                                Як це працює
                            </motion.a>
                        </motion.div>
                    </motion.div>
                </div>
            </section>
        </div>
    );
};
