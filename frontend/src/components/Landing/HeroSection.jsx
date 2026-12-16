import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { LandingHeader } from './Header';

export const HeroSection = () => {
    const HERO_IMAGE_URL = '/hero.png';
    return (
        <div className="relative overflow-hidden">
            <div
                className="absolute inset-0 bg-cover bg-center bg-no-repeat"
                style={{
                    backgroundImage: `url('${HERO_IMAGE_URL}')`,
                }}
            />

            <div className="absolute inset-0 bg-gradient-to-b from-background/90 via-background/85 to-background/95 md:bg-gradient-to-r md:from-background md:via-background/85 md:to-background/10" />
            <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-background to-transparent" />

            <LandingHeader />

            <section className="relative z-10 pb-28 pt-14 md:pb-36 md:pt-24">
                <div className="container-page">
                    <div className="max-w-xl">
                        <h1 className="mt-4 text-4xl font-extrabold leading-[1.06] tracking-[-0.03em] text-foreground sm:text-6xl">
                            Маршрут, зібраний
                            <br />
                            під тебе
                        </h1>

                        <p className="mt-6 max-w-md text-base leading-relaxed text-foreground/80 sm:text-lg">
                            Обираєш компанію, час і старт — отримуєш прогулянку містом із
                            завданнями та історіями.
                        </p>

                        <div className="mt-9 flex flex-wrap items-center gap-3.5">
                            <Link
                                to="/auth"
                                className="btn-primary rounded-full px-7 py-3.5 text-sm shadow-sm active:scale-[0.98]"
                            >
                                <span>Створити маршрут</span>
                                <ArrowUpRight className="h-4 w-4" />
                            </Link>

                            <a
                                href="#how"
                                className="inline-flex items-center justify-center rounded-full border border-border/80 bg-surface/80 px-7 py-3.5 text-sm font-semibold text-foreground backdrop-blur-md transition-all hover:bg-surface active:scale-[0.98]"
                            >
                                Як це працює
                            </a>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};
