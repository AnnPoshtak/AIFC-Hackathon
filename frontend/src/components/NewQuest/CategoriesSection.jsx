import { CATEGORIES } from './constants';

export const CategoriesSection = ({
  categories,
  customCategory,
  isAutoPicked,
  onToggle,
  onCustomCategoryChange,
}) => {
  const hasOtherSelected = categories.includes('other');

  return (
    <section className="p-5 sm:p-6">
      <div className="mb-3.5 flex items-baseline justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-foreground">
            Обери категорії
          </h2>
          <p className="mt-0.5 text-xs text-muted">
            {isAutoPicked
              ? 'Підібрали під компанію — можеш змінити на свій смак'
              : `Обрано категорій: ${categories.length}`}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((category) => {
          const active = categories.includes(category.id);

          return (
            <button
              key={category.id}
              type="button"
              aria-pressed={active}
              onClick={() => onToggle(category.id)}
              className={`rounded-full px-3.5 py-2 text-xs font-semibold transition-all active:scale-95 ${
                active
                  ? 'bg-primary text-white shadow-2xs'
                  : 'bg-background text-foreground hover:bg-primary-soft hover:text-primary'
              }`}
            >
              {category.label}
            </button>
          );
        })}
      </div>

      {hasOtherSelected && (
        <div className="mt-3.5">
          <input
            type="text"
            value={customCategory}
            onChange={(event) => onCustomCategoryChange(event.target.value)}
            placeholder="Напиши свою категорію або побажання..."
            className="input"
          />
        </div>
      )}

      {categories.length === 0 && (
        <p className="mt-3 text-xs font-medium text-warning">
          Обери хоча б одну категорію для маршруту.
        </p>
      )}
    </section>
  );
};
