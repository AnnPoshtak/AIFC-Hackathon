export const ROUTE_STORAGE_KEYS = {
  TOUR: 'cq_active_tour',
  ACTIVE: 'cq_route_active',
  STARTED: 'cq_route_started',
  PROGRESS: 'cq_route_progress',
  POINTS: 'cq_points',
  HISTORY: 'cq_completed_routes',
};

export function readJson(key, fallback = null) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

export function getActiveTour() {
  const tour = readJson(ROUTE_STORAGE_KEYS.TOUR);
  return tour?.coordVersion === 2 ? tour : null;
}

export function getRouteProgress() {
  return readJson(ROUTE_STORAGE_KEYS.PROGRESS, {
    currentIndex: 0,
    phase: 'navigate',
    completedIds: [],
    skippedIds: [],
    tasksByStop: {},
  });
}

export function isRouteActive() {
  return localStorage.getItem(ROUTE_STORAGE_KEYS.ACTIVE) === 'true';
}

export function cancelRoute() {
  localStorage.removeItem(ROUTE_STORAGE_KEYS.ACTIVE);
  localStorage.removeItem(ROUTE_STORAGE_KEYS.STARTED);
  localStorage.removeItem(ROUTE_STORAGE_KEYS.PROGRESS);
}

export function getPoints() {
  const points = Number(localStorage.getItem(ROUTE_STORAGE_KEYS.POINTS));
  return Number.isFinite(points) && points >= 0 ? points : 0;
}

export function getCompletedRoutes() {
  const history = readJson(ROUTE_STORAGE_KEYS.HISTORY, []);
  return Array.isArray(history) ? history : [];
}
