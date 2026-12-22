export function RouteStopHeader({ index, total, phase }) {
  return (
    <div className="mb-4 flex items-center justify-between">
      <div>
        <p className="text-xs font-bold text-primary">
          Локація {index + 1} з {total}
        </p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight">
          {phase === 'navigate' ? 'Дорога до точки' : 'Ти на місці'}
        </h1>
      </div>
    </div>
  );
}
