import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DEFAULT_TASK, TASKS } from './tasks';
import { ROUTE_STORAGE_KEYS, getActiveTour, getRouteProgress } from '../../utils/routeStorage';

const DEFAULT_PROGRESS = {
  currentIndex: 0,
  phase: 'navigate',
  completedIds: [],
  skippedIds: [],
  tasksByStop: {},
};

function pickRandomTask(usedTaskIds = []) {
  if (!TASKS.length) return DEFAULT_TASK;
  const availableTasks = TASKS.filter((task) => !usedTaskIds.includes(task.id));
  const taskPool = availableTasks.length ? availableTasks : TASKS;
  return taskPool[Math.floor(Math.random() * taskPool.length)];
}

function assignTaskToStop(progress, stop) {
  if (!stop || progress.tasksByStop?.[stop.locationId]) return progress;

  const usedTaskIds = Object.values(progress.tasksByStop || {}).map((task) => task.id);
  return {
    ...progress,
    tasksByStop: {
      ...(progress.tasksByStop || {}),
      [stop.locationId]: pickRandomTask(usedTaskIds),
    },
  };
}

function buildRouteRecord(activeTour, stops, progress, completedIds) {
  const firstStopTitle = activeTour.stops?.[0]?.title;
  const totalMinutes = activeTour.totalDurationMinutes;

  return {
    id: `q-${activeTour.tourId || Date.now()}`,
    title: firstStopTitle ? `Маршрут від «${firstStopTitle}»` : 'Міська прогулянка',
    date: new Intl.DateTimeFormat('uk-UA', {
      day: 'numeric',
      month: 'long',
    }).format(new Date()),
    duration: totalMinutes
      ? `${Math.floor(totalMinutes / 60)} год ${totalMinutes % 60} хв`.replace('0 год ', '')
      : 'Час не вказано',
    company: 'Самостійно',
    aiScore: completedIds.length * 25,
    steps: stops.map((stop) => {
      const task = progress.tasksByStop?.[stop.locationId];
      const isDone = completedIds.includes(stop.locationId);
      return {
        order: stop.order,
        place: stop.title,
        taskSummary: isDone ? task?.title || 'Завдання виконано' : 'Локацію пропущено',
        points: isDone ? 25 : 0,
      };
    }),
  };
}

function saveCompletedRoute(record) {
  const previousRoutes = JSON.parse(localStorage.getItem(ROUTE_STORAGE_KEYS.HISTORY)) || [];
  localStorage.setItem(
    ROUTE_STORAGE_KEYS.HISTORY,
    JSON.stringify([record, ...previousRoutes])
  );
}

export function useActiveRoute() {
  const navigate = useNavigate();
  const cameraInputRef = useRef(null);
  const galleryInputRef = useRef(null);
  const [activeTour] = useState(getActiveTour);
  const [routeProgress, setRouteProgress] = useState(() => {
    const savedProgress = getRouteProgress();
    const progress = { ...DEFAULT_PROGRESS, ...savedProgress };
    return assignTaskToStop(progress, activeTour?.stops?.[progress.currentIndex]);
  });
  const [textAnswer, setTextAnswer] = useState('');
  const [photoPreview, setPhotoPreview] = useState(null);

  const stops = activeTour?.stops || [];
  const currentStop = stops[routeProgress.currentIndex] || null;
  const previousStop = routeProgress.currentIndex > 0
    ? stops[routeProgress.currentIndex - 1]
    : null;
  const originLocation = previousStop
    ? { lat: previousStop.lat, lng: previousStop.lng }
    : activeTour?.startLocation || null;
  const destination = currentStop ? `${currentStop.lat},${currentStop.lng}` : null;
  const origin = originLocation ? `${originLocation.lat},${originLocation.lng}` : null;
  const directionsUrl = destination
    ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}${origin ? `&origin=${encodeURIComponent(origin)}` : ''}&travelmode=walking`
    : null;
  const mapUrl = destination
    ? `https://www.google.com/maps?q=${encodeURIComponent(destination)}&z=17&output=embed`
    : null;

  const saveProgress = (nextProgress) => {
    setRouteProgress(nextProgress);
    localStorage.setItem(ROUTE_STORAGE_KEYS.PROGRESS, JSON.stringify(nextProgress));
  };

  useEffect(() => {
    localStorage.setItem(ROUTE_STORAGE_KEYS.PROGRESS, JSON.stringify(routeProgress));
  }, [routeProgress]);

  const currentTask = currentStop
    ? routeProgress.tasksByStop?.[currentStop.locationId] || DEFAULT_TASK
    : null;
  const isTaskAnswered = currentTask?.type === 'photo'
    ? Boolean(photoPreview)
    : Boolean(textAnswer.trim());

  const handlePhotoChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => setPhotoPreview(reader.result);
    reader.readAsDataURL(file);
    event.target.value = '';
  };

  const resetTaskAnswer = () => {
    setTextAnswer('');
    setPhotoPreview(null);
  };

  const handleArrived = () => {
    saveProgress({ ...routeProgress, phase: 'task' });
  };

  const handleFinishStop = (skipped = false) => {
    if (!currentStop) return;

    const completedIds = skipped
      ? routeProgress.completedIds
      : [...new Set([...routeProgress.completedIds, currentStop.locationId])];
    const skippedIds = skipped
      ? [...new Set([...routeProgress.skippedIds, currentStop.locationId])]
      : routeProgress.skippedIds;
    const nextIndex = routeProgress.currentIndex + 1;

    if (!skipped) {
      const points = Number(localStorage.getItem(ROUTE_STORAGE_KEYS.POINTS)) || 0;
      localStorage.setItem(ROUTE_STORAGE_KEYS.POINTS, String(points + 25));
    }
    resetTaskAnswer();

    if (nextIndex >= stops.length) {
      const finalCompletedIds = !skipped
        ? [...new Set([...completedIds, currentStop.locationId])]
        : completedIds;
      saveProgress({
        ...routeProgress,
        currentIndex: nextIndex,
        phase: 'finished',
        completedIds,
        skippedIds,
      });

      const record = buildRouteRecord(activeTour, stops, routeProgress, finalCompletedIds);
      try {
        saveCompletedRoute(record);
      } catch {
        localStorage.setItem(ROUTE_STORAGE_KEYS.HISTORY, JSON.stringify([record]));
      }
      localStorage.removeItem(ROUTE_STORAGE_KEYS.ACTIVE);
      localStorage.removeItem(ROUTE_STORAGE_KEYS.STARTED);
      return;
    }

    const nextProgress = assignTaskToStop({
      ...routeProgress,
      currentIndex: nextIndex,
      phase: 'navigate',
      completedIds,
      skippedIds,
    }, stops[nextIndex]);
    saveProgress(nextProgress);
  };

  const handlePause = () => {
    localStorage.setItem(ROUTE_STORAGE_KEYS.ACTIVE, 'true');
    localStorage.setItem(ROUTE_STORAGE_KEYS.STARTED, 'false');
    navigate('/home');
  };

  const goHome = () => navigate('/home');

  return {
    activeTour,
    cameraInputRef,
    currentStop,
    currentTask,
    directionsUrl,
    galleryInputRef,
    goHome,
    handleArrived,
    handleFinishStop,
    handlePause,
    handlePhotoChange,
    isTaskAnswered,
    mapUrl,
    photoPreview,
    routeProgress,
    setPhotoPreview,
    setTextAnswer,
    stops,
    textAnswer,
  };
}
