import { Camera, Clock, MapPin, Route, Users } from 'lucide-react';
import { motion } from 'motion/react';

export const HowItWorksSection = () => {
    const HOW_IT_WORKS_STEPS = [
        {
            icons: [
                { icon: Users, colorClass: 'text-primary' },
                { icon: Clock, colorClass: 'text-secondary' },
                { icon: MapPin, colorClass: 'text-primary' },
            ],
            title: 'Задаєш умови',
            description: 'Вказуєш, з ким ідеш, скільки маєш часу та звідки стартуєш.',
        },
        {
            icons: [{ icon: Route, colorClass: 'text-secondary' }],
            title: 'Йдеш за готовим маршрутом',
            description:
                'Маршрут складається без зайвих кіл, щоб ти встиг усе побачити',
        },
        {
            icons: [{ icon: Camera, colorClass: 'text-primary' }],
            title: 'Виконуєш завдання',
            description:
                'Робиш фото, відповідаєш на загадки про місто й отримуєш оцінку від AI.',
        },
    ];
    return (
        <section id="how" className="py-16 md:py-24">
            <div className="container-page">
                <motion.div
                    initial={{ y: 24, opacity: 0 }}
                    whileInView={{ y: 0, opacity: 1 }}
                    viewport={{ once: true, amount: 0.6 }}
                    transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                    className="max-w-xl"
                >
                    <h2 className="text-3xl font-bold tracking-[-0.02em] text-foreground sm:text-4xl">
                        Як проходить прогулянка
                    </h2>
                </motion.div>

                <div className="mt-14 grid gap-10 md:grid-cols-3 md:gap-12">
                    {HOW_IT_WORKS_STEPS.map((step, stepIndex) => (
                        <motion.div
                            key={step.title}
                            initial={{ y: 38, opacity: 0 }}
                            whileInView={{ y: 0, opacity: 1 }}
                            viewport={{ once: true, amount: 0.35 }}
                            transition={{ duration: 0.7, delay: stepIndex * 0.12, ease: [0.22, 1, 0.36, 1] }}
                            whileHover={{ y: -6 }}
                            className="group rounded-3xl"
                        >
                            <div className="flex items-center gap-2.5">
                                {step.icons.map(({ icon: Icon, colorClass }, idx) => (
                                    <motion.div
                                        key={idx}
                                        whileHover={{ rotate: idx % 2 === 0 ? 5 : -5, scale: 1.08 }}
                                        transition={{ type: 'spring', stiffness: 350, damping: 18 }}
                                        className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-surface shadow-2xs transition-colors group-hover:border-primary/20"
                                    >
                                        <Icon className={`h-4 w-4 ${colorClass}`} />
                                    </motion.div>
                                ))}
                            </div>
                            <h3 className="mt-5 text-xl font-bold tracking-tight text-foreground">
                                {step.title}
                            </h3>
                            <p className="mt-2.5 text-sm leading-relaxed text-muted">
                                {step.description}
                            </p>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
};