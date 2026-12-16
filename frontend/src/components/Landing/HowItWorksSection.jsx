import { Camera, Clock, MapPin, Route, Users } from 'lucide-react';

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
                <div className="max-w-xl">
                    <h2 className="text-3xl font-bold tracking-[-0.02em] text-foreground sm:text-4xl">
                        Як проходить прогулянка
                    </h2>
                </div>

                <div className="mt-14 grid gap-10 md:grid-cols-3 md:gap-12">
                    {HOW_IT_WORKS_STEPS.map((step) => (
                        <div key={step.title}>
                            <div className="flex items-center gap-2.5">
                                {step.icons.map(({ icon: Icon, colorClass }, idx) => (
                                    <div
                                        key={idx}
                                        className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-surface shadow-2xs"
                                    >
                                        <Icon className={`h-4 w-4 ${colorClass}`} />
                                    </div>
                                ))}
                            </div>
                            <h3 className="mt-5 text-xl font-bold tracking-tight text-foreground">
                                {step.title}
                            </h3>
                            <p className="mt-2.5 text-sm leading-relaxed text-muted">
                                {step.description}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};