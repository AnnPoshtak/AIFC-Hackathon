import { Award } from 'lucide-react';

export const FeaturesSection = () => {
    const PHONE_IMAGE_URL = '/phone.png';
    return (
        <section
            id="features"
            className="overflow-hidden border-t border-border/80 py-16 md:py-24"
        >
            <div className="container-page">
                <div className="grid items-center gap-12 md:grid-cols-2 md:gap-8">
                    <div className="max-w-lg">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-surface shadow-2xs">
                            <Award className="h-4 w-4 text-secondary" />
                        </div>
                        <h3 className="mt-5 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                            Від «Шукача маршрутів» до «Хроніка міста»
                        </h3>
                        <p className="mt-4 text-base leading-relaxed text-muted">
                            За кожне виконане завдання нараховуються бали. Збирай їх, підвищуй
                            рівень і відкривай нові звання.
                        </p>
                    </div>

                    <div className="flex justify-center">
                        <div className="relative flex items-center justify-center">
                            <div
                                aria-hidden="true"
                                className="pointer-events-none absolute h-64 w-64 rounded-full bg-gradient-to-tr from-primary/20 via-secondary/20 to-transparent blur-2xl"
                            />

                            <img
                                src={PHONE_IMAGE_URL}
                                alt="Інтерфейс застосунку CityQuest зі званнями та балами"
                                loading="lazy"
                                className="relative z-10 w-full max-w-[210px] object-contain drop-shadow-[0_20px_28px_rgba(0,0,0,0.14)] transition-transform duration-500 ease-out hover:-translate-y-1.5 sm:max-w-[240px]"
                            />
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

