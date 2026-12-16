import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Award,
  CheckCircle2,
  ChevronDown,
  Clock,
  Compass,
  History,
  MapPin,
  Route,
  Users,
} from 'lucide-react';

const GREETINGS = [
  {
    title: 'Куди підемо сьогодні?',
    subtitle: 'Обери час і компанію — згенеруємо маршрут Кропивницьким.',
  },
  {
    title: 'Час для нової прогулянки',
    subtitle: 'Свіжий маршрут із загадками та історіями вже чекає.',
  },
  {
    title: 'Привіт, мандрівнику!',
    subtitle: 'Готовий відкрити ще кілька локацій міста?',
  },
  {
    title: 'Місто має що показати',
    subtitle: 'Кожен квест унікальний і підлаштований під тебе.',
  },
];

const RANKS = [
  { name: 'Мандрівник', minPoints: 0 },
  { name: 'Дослідник міста', minPoints: 300 },
  { name: 'Знавець історії', minPoints: 750 },
  { name: 'Краєзнавець', minPoints: 1500 },
];

const MOCK_HISTORY = [
  {
    id: 'q-101',
    title: 'Театральні таємниці Дворцової',
    date: '12 грудня',
    duration: '1 год 20 хв',
    company: 'Удвох',
    aiScore: 145,
    steps: [
      {
        order: 1,
        place: 'Театр ім. Марка Кропивницького',
        taskSummary: 'Спільне селфі на фоні головного фасаду',
        points: 35,
      },
      {
        order: 2,
        place: 'Вулиця Дворцова (пішохідна частина)',
        taskSummary: 'Знайти рік будівництва на старовинному будинку',
        points: 30,
      },
      {
        order: 3,
        place: 'Сквер ім. Тараса Шевченка',
        taskSummary: 'Коротка нотатка про деталі пам’ятника',
        points: 40,
      },
      {
        order: 4,
        place: 'Дворик колишнього готелю «Північний»',
        taskSummary: 'Фото архітектурної арки з незвичного ракурсу',
        points: 40,
      },
    ],
  },
  {
    id: 'q-102',
    title: 'Ранковий променад уздовж Інгулу',
    date: '5 грудня',
    duration: '55 хв',
    company: 'Соло',
    aiScore: 110,
    steps: [
      {
        order: 1,
        place: 'Набережна Інгулу (біля мосту)',
        taskSummary: 'Ранковий кадр річки та відповідь на питання про міст',
        points: 35,
      },
      {
        order: 2,
        place: 'Площа Героїв Майдану',
        taskSummary: 'Підрахувати кількість колон на будівлі поруч',
        points: 35,
      },
      {
        order: 3,
        place: 'Ковалівський парк',
        taskSummary: 'Знайти найстаріше дерево біля центральної алеї',
        points: 40,
      },
    ],
  },
  {
    id: 'q-103',
    title: 'Архітектурний код Єлисаветграда',
    date: '24 листопада',
    duration: '2 год 05 хв',
    company: 'Компанія друзів',
    aiScore: 195,
    steps: [
      {
        order: 1,
        place: 'Будинок Барського (Краєзнавчий музей)',
        taskSummary: 'Фото ліпнини в стилі модерн на фасаді',
        points: 50,
      },
      {
        order: 2,
        place: 'Велика Перспективна',
        taskSummary: 'Загадка про першу трамвайну лінію міста',
        points: 45,
      },
      {
        order: 3,
        place: 'Художній музей',
        taskSummary: 'Групове фото всієї компанії біля входу',
        points: 50,
      },
      {
        order: 4,
        place: 'Сквер Центральний',
        taskSummary: 'Фінальна нотатка про враження від прогулянки',
        points: 50,
      },
    ],
  },
];

export const HomePage = () => {
  const [activeTab, setActiveTab] = useState('home');
  const [expandedQuestId, setExpandedQuestId] = useState(null);

  const greeting = useMemo(() => {
    const idx = Math.floor(Math.random() * GREETINGS.length);
    return GREETINGS[idx];
  }, []);

  const totalPoints = 450;

  const totalTasksCompleted = useMemo(() => {
    return MOCK_HISTORY.reduce((sum, quest) => sum + quest.steps.length, 0);
  }, []);

  const currentRankIndex = RANKS.reduce(
    (acc, rank, idx) => (totalPoints >= rank.minPoints ? idx : acc),
    0
  );
  const currentRank = RANKS[currentRankIndex];
  const nextRank = RANKS[currentRankIndex + 1];

  const progressPercent = nextRank
    ? Math.min(
        100,
        Math.round(
          ((totalPoints - currentRank.minPoints) /
            (nextRank.minPoints - currentRank.minPoints)) *
            100
        )
      )
    : 100;

  const toggleQuestDetails = (id) => {
    setExpandedQuestId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="min-h-screen bg-background pb-24 text-foreground antialiased selection:bg-primary selection:text-white md:pb-12">
      <header className="sticky top-0 z-20 bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-lg items-center justify-between px-5">
          <Link
            to="/home"
            className="flex items-center gap-2 text-base font-bold tracking-tight"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-foreground text-white">
              <Compass className="h-4 w-4" />
            </span>
            <span>CityQuest</span>
          </Link>

          <div className="inline-flex items-center gap-1.5 rounded-full bg-surface px-3.5 py-1.5 text-xs font-semibold shadow-2xs">
            <Award className="h-3.5 w-3.5 text-secondary" />
            <span>{totalPoints} балів</span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-lg px-5 pt-4">
        {activeTab === 'home' ? (
          <div className="space-y-6">
            <div className="pt-2">
              <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-foreground">
                {greeting.title}
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                {greeting.subtitle}
              </p>
            </div>

            <div className="pt-1">
              <Link
                to="/quest/new"
                className="btn-primary w-full rounded-full py-4 text-base shadow-sm active:scale-[0.98]"
              >
                <span>Новий квест</span>
                <ArrowUpRight className="h-5 w-5" />
              </Link>
              <p className="mt-2.5 text-center text-xs text-muted">
                Обери компанію, час і точку старту для прогулянки
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-3xl bg-surface p-4 shadow-2xs">
                <p className="text-xs text-muted">Пройдено квестів</p>
                <p className="mt-1 text-2xl font-extrabold text-foreground">
                  {MOCK_HISTORY.length}
                </p>
              </div>

              <div className="rounded-3xl bg-surface p-4 shadow-2xs">
                <p className="text-xs text-muted">Виконано завдань</p>
                <p className="mt-1 text-2xl font-extrabold text-foreground">
                  {totalTasksCompleted}
                </p>
              </div>
            </div>

            <div className="rounded-3xl bg-surface p-5 shadow-2xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-secondary-soft text-secondary">
                    <Award className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs text-muted">Твоє звання</p>
                    <p className="text-base font-bold text-foreground">
                      {currentRank.name}
                    </p>
                  </div>
                </div>

                <span className="rounded-full bg-primary-soft px-3 py-1 text-xs font-bold text-primary">
                  Рівень {currentRankIndex + 1}
                </span>
              </div>

              <div className="mt-5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted">
                    {nextRank
                      ? `Далі — «${nextRank.name}»`
                      : 'Максимальний рівень'}
                  </span>
                  {nextRank && (
                    <span className="font-semibold text-foreground">
                      {totalPoints} / {nextRank.minPoints}
                    </span>
                  )}
                </div>

                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-background">
                  <div
                    className="h-full rounded-full bg-primary transition-all duration-500"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>
            </div>

            {MOCK_HISTORY.length > 0 && (
              <div>
                <div className="mb-2.5 flex items-center justify-between px-1">
                  <span className="text-xs font-semibold text-muted">
                    Остання прогулянка
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveTab('history')}
                    className="text-xs font-semibold text-primary hover:underline"
                  >
                    Уся історія
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setExpandedQuestId(MOCK_HISTORY[0].id);
                    setActiveTab('history');
                  }}
                  className="flex w-full items-center justify-between gap-3 rounded-3xl bg-surface p-4 text-left shadow-2xs transition-transform active:scale-[0.98]"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-foreground">
                      {MOCK_HISTORY[0].title}
                    </p>
                    <p className="mt-0.5 text-xs text-muted">
                      {MOCK_HISTORY[0].date} • {MOCK_HISTORY[0].steps.length}{' '}
                      локацій
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-primary-soft px-3 py-1 text-xs font-bold text-primary">
                    +{MOCK_HISTORY[0].aiScore}
                  </span>
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4 pt-2">
            <div className="flex items-baseline justify-between">
              <h1 className="text-2xl font-extrabold tracking-tight">
                Історія маршрутів
              </h1>
              <span className="text-xs font-medium text-muted">
                {MOCK_HISTORY.length} пройдено
              </span>
            </div>

            {MOCK_HISTORY.length === 0 ? (
              <div className="rounded-3xl bg-surface p-8 text-center shadow-2xs">
                <p className="text-base font-bold">Поки що порожньо</p>
                <p className="mt-1 text-xs text-muted">
                  Пройди свій перший квест, щоб побачити історію тут.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {MOCK_HISTORY.map((quest) => {
                  const isExpanded = expandedQuestId === quest.id;

                  return (
                    <div
                      key={quest.id}
                      className="overflow-hidden rounded-3xl bg-surface shadow-2xs transition-all"
                    >
                      <button
                        type="button"
                        onClick={() => toggleQuestDetails(quest.id)}
                        className="flex w-full items-center justify-between gap-3 p-4 text-left transition-colors active:bg-background/50"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="text-xs text-muted">
                            {quest.date} • {quest.duration}
                          </p>
                          <h2 className="mt-1 truncate text-sm font-bold text-foreground">
                            {quest.title}
                          </h2>
                          <div className="mt-1.5 flex items-center gap-3 text-xs text-muted">
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="h-3 w-3 text-primary" />
                              {quest.steps.length} локацій
                            </span>
                            <span className="inline-flex items-center gap-1 font-medium text-primary">
                              <span>Детальніше</span>
                              <ChevronDown
                                className={`h-3.5 w-3.5 transition-transform duration-200 ${
                                  isExpanded ? 'rotate-180' : ''
                                }`}
                              />
                            </span>
                          </div>
                        </div>

                        <div className="shrink-0 rounded-2xl bg-primary-soft px-3 py-2 text-right">
                          <p className="text-sm font-extrabold text-primary">
                            +{quest.aiScore}
                          </p>
                          <p className="text-[10px] font-medium text-primary/80">
                            балів AI
                          </p>
                        </div>
                      </button>

                      {isExpanded && (
                        <div className="border-t border-border/60 bg-background/40 px-4 pb-4 pt-3">
                          <div className="mb-3 flex flex-wrap items-center gap-2 text-xs text-muted">
                            <span className="inline-flex items-center gap-1 rounded-full bg-surface px-2.5 py-1">
                              <Users className="h-3 w-3 text-primary" />
                              {quest.company}
                            </span>
                            <span className="inline-flex items-center gap-1 rounded-full bg-surface px-2.5 py-1">
                              <Clock className="h-3 w-3 text-secondary" />
                              {quest.duration}
                            </span>
                            <span className="inline-flex items-center gap-1 rounded-full bg-surface px-2.5 py-1">
                              <Route className="h-3 w-3 text-primary" />
                              {quest.steps.length} точок
                            </span>
                          </div>

                          <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-muted">
                            Шлях маршруту
                          </p>

                          <div className="relative space-y-3 pl-4 before:absolute before:bottom-2 before:left-[5px] before:top-2 before:w-px before:bg-border">
                            {quest.steps.map((step) => (
                              <div key={step.order} className="relative">
                                <span className="absolute -left-4 top-1 flex h-2.5 w-2.5 items-center justify-center rounded-full bg-primary ring-4 ring-background" />
                                <div className="flex items-start justify-between gap-2">
                                  <div>
                                    <p className="text-xs font-bold text-foreground">
                                      {step.order}. {step.place}
                                    </p>
                                    <p className="mt-0.5 text-xs text-muted">
                                      {step.taskSummary}
                                    </p>
                                  </div>
                                  <span className="inline-flex shrink-0 items-center gap-0.5 text-xs font-semibold text-success">
                                    <CheckCircle2 className="h-3 w-3" />+
                                    {step.points}
                                  </span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-border/60 bg-surface/90 pb-safe backdrop-blur-lg">
        <div className="mx-auto flex h-16 max-w-lg items-center justify-around px-6">
          <button
            type="button"
            onClick={() => setActiveTab('home')}
            className={`flex flex-col items-center gap-1 text-xs font-semibold transition-colors ${
              activeTab === 'home' ? 'text-primary' : 'text-muted'
            }`}
          >
            <Compass className="h-5 w-5" />
            <span>Головна</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('history')}
            className={`flex flex-col items-center gap-1 text-xs font-semibold transition-colors ${
              activeTab === 'history' ? 'text-primary' : 'text-muted'
            }`}
          >
            <History className="h-5 w-5" />
            <span>Історія</span>
          </button>
        </div>
      </nav>
    </div>
  );
};

export default HomePage;