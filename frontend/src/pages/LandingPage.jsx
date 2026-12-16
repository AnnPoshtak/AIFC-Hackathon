import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Award,
  Camera,
  Compass,
  Clock,
  MapPin,
  Route,
  Users,
} from 'lucide-react';

const HERO_IMAGE_URL = '/hero.png';

export const LandingPage = () => {
  return (
    <div className="min-h-screen bg-background text-foreground antialiased selection:bg-primary selection:text-white">
      <div className="relative overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: `url('${HERO_IMAGE_URL}')`,
          }}
        />

        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/85 to-background/10" />
        <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-background to-transparent" />

        <header className="relative z-10">
          <div className="container-page flex h-20 items-center justify-between">
            <Link
              to="/"
              className="flex items-center gap-2.5 text-base font-bold tracking-tight text-foreground"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-foreground text-white shadow-xs">
                <Compass className="h-4 w-4" />
              </span>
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

            <Link
              to="/auth"
              className="inline-flex items-center gap-1.5 rounded-full bg-foreground px-5 py-2.5 text-xs font-semibold text-white shadow-xs transition-all duration-200 hover:bg-foreground/90 active:scale-[0.97]"
            >
              <span>Почати</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </header>

        <section className="relative z-10 pb-28 pt-14 md:pb-36 md:pt-24">
          <div className="container-page">
            <div className="max-w-xl">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
                Інтерактивні прогулянки Кропивницьким
              </p>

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

      <section id="how" className="py-16 md:py-24">
        <div className="container-page">
          <div className="max-w-xl">
            <h2 className="text-3xl font-bold tracking-[-0.02em] text-foreground sm:text-4xl">
              Як проходить прогулянка
            </h2>
          </div>

          <div className="mt-14 grid gap-10 md:grid-cols-3 md:gap-12">
            <div>
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-surface shadow-2xs">
                  <Users className="h-4 w-4 text-primary" />
                </div>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-surface shadow-2xs">
                  <Clock className="h-4 w-4 text-secondary" />
                </div>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-surface shadow-2xs">
                  <MapPin className="h-4 w-4 text-primary" />
                </div>
              </div>
              <h3 className="mt-5 text-xl font-bold tracking-tight text-foreground">
                Задаєш умови
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-muted">
                Вказуєш, з ким ідеш, скільки маєш часу та звідки стартуєш.
              </p>
            </div>

            <div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-surface shadow-2xs">
                <Route className="h-4 w-4 text-secondary" />
              </div>
              <h3 className="mt-5 text-xl font-bold tracking-tight text-foreground">
                Йдеш за готовим маршрутом
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-muted">
                Маршрут складається без зайвих кіл, щоб ти встиг усе побачити
              </p>
            </div>

            <div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-surface shadow-2xs">
                <Camera className="h-4 w-4 text-primary" />
              </div>
              <h3 className="mt-5 text-xl font-bold tracking-tight text-foreground">
                Виконуєш завдання
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-muted">
                Робиш фото, відповідаєш на загадки про місто й отримуєш оцінку
                від AI.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="border-t border-border/80 py-16 md:py-24">
        <div className="container-page">
          <div className="max-w-xl">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-surface shadow-2xs">
              <Award className="h-4 w-4 text-secondary" />
            </div>
            <h3 className="mt-5 text-2xl font-bold tracking-tight text-foreground">
              Від «Шукача маршрутів» до «Хроніка міста»
            </h3>
            <p className="mt-3 text-base leading-relaxed text-muted">
              За кожне виконане завдання нараховуються бали. Збирай їх,
              підвищуй рівень і відкривай нові звання.
            </p>
          </div>
        </div>
      </section>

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
    </div>
  );
};

export default LandingPage;