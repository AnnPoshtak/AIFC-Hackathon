import { useMemo } from 'react';
import { Check, Trophy } from 'lucide-react';

const FINISH_MESSAGES = {
  legend: [
    'Неймовірний результат! Ти справжній майстер міських квестів 🔥',
    'Вау, просто космос! Твоя спостережливість і креатив — на висоті ✨',
    'Блискуче! Місто точно в захваті від твоєї прогулянки 🏆',
    'Ідеальне проходження! Так тримати, ти крутий дослідник 😎',
  ],
  great: [
    'Класна прогулянка! У тебе чудово вийшло відчути атмосферу міста 😊',
    'Молодець! Дуже гідний результат і круті відповіді 👏',
    'Супер! Ти впорався на відмінно — сподіваємось, було цікаво 💛',
    'Чудова робота! Ще трохи — і буде абсолютний рекорд 🚀',
  ],
  good: [
    'Добра спроба! Головне — не бали, а приємна прогулянка й нові враження 🌿',
    'Усе супер! Ти молодець, що пройшов маршрут до кінця 😊',
    'Непогано! Кожна прогулянка — це новий досвід, ти чудово тримався 👍',
    'Не все погано — ти вже великий молодець, що дійшов до фінішу! ✨',
  ],
  supportive: [
    'Не засмучуйся через бали! Ти вийшов на прогулянку й дійшов до кінця — це вже перемога 💛',
    'Усе гаразд, сьогодні місто було в розслабленому режимі. Наступного разу точно вийде крутіше! 😊',
    'Ти молодець, що спробував! Іноді найкращі квести — це просто подихати свіжим повітрям 🌤️',
    'Нехай бали не псують настрій — попереду ще купа цікавих маршрутів! 💪',
  ],
};

function getMessageCategory(totalPoints, maxPoints, completedCount) {
  if (completedCount === 0) return 'supportive';
  if (maxPoints <= 0) return 'great';

  const ratio = totalPoints / maxPoints;
  if (ratio >= 0.8) return 'legend';
  if (ratio >= 0.55) return 'great';
  if (ratio >= 0.3) return 'good';
  return 'supportive';
}

export function RouteFinishedCard({
  completedCount,
  skippedCount,
  totalPoints = 0,
  maxPoints = 0,
  onHome,
}) {
  const encouragement = useMemo(() => {
    const category = getMessageCategory(totalPoints, maxPoints, completedCount);
    const pool = FINISH_MESSAGES[category];
    return pool[Math.floor(Math.random() * pool.length)];
  }, [totalPoints, maxPoints, completedCount]);

  return (
    <section className="rounded-3xl border border-border bg-surface px-6 py-10 text-center shadow-2xs">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-success-soft text-success">
        <Check className="h-6 w-6" />
      </div>

      <h1 className="mt-5 text-2xl font-extrabold tracking-tight">
        Маршрут пройдено!
      </h1>

      <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-muted">
        {encouragement}
      </p>

      <div className="mx-auto mt-5 flex items-center justify-center gap-2 rounded-2xl bg-primary-soft/50 px-5 py-3 text-primary">
        <Trophy className="h-5 w-5" />
        <span className="text-xl font-extrabold">
          {totalPoints}
          {maxPoints > 0 && (
            <span className="text-sm font-semibold text-muted"> / {maxPoints}</span>
          )}{' '}
          балів
        </span>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 text-center">
        <div className="rounded-2xl border border-border bg-background/60 px-4 py-3">
          <div className="text-lg font-bold text-foreground">{completedCount}</div>
          <div className="text-xs text-muted">Виконано</div>
        </div>
        <div className="rounded-2xl border border-border bg-background/60 px-4 py-3">
          <div className="text-lg font-bold text-foreground">{skippedCount}</div>
          <div className="text-xs text-muted">Пропущено</div>
        </div>
      </div>

      <button
        type="button"
        onClick={onHome}
        className="btn-primary mt-6 w-full rounded-full"
      >
        До головної
      </button>
    </section>
  );
}