import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../api/client';
import { DEFAULT_TASK, TASKS } from './tasks';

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

export function useActiveRoute() {
  const navigate = useNavigate();
  const cameraInputRef = useRef(null);
  const galleryInputRef = useRef(null);
  const [activeTour, setActiveTour] = useState(null);
  const [routeProgress, setRouteProgress] = useState(DEFAULT_PROGRESS);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false); // Тільки для явних дій (Готово / Далі / Скасувати)
  const [error, setError] = useState('');
  const [textAnswer, setTextAnswer] = useState('');
  const [photoPreview, setPhotoPreview] = useState(null);
  const [photoFile, setPhotoFile] = useState(null);
  const [aiResult, setAiResult] = useState(null); // { earnedPoints, feedback }

  useEffect(() => {
    let isMounted = true;
    api.get('/api/tours/active')
      .then(({ data }) => {
        if (!isMounted) return;
        const tour = data.tour;
        setActiveTour(tour);
        const progress = { ...DEFAULT_PROGRESS, ...(tour?.progress || {}) };
        setRouteProgress(progress);
        const stop = tour?.stops?.[progress.currentIndex];
        if (stop) setTextAnswer(progress.answersByStop?.[String(stop.locationId)] || '');
      })
      .catch((requestError) => {
        if (isMounted) setError(requestError.response?.data?.detail || 'Не вдалося завантажити маршрут.');
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });
    return () => { isMounted = false; };
  }, []);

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

  // Тихе збереження (без блокування textarea) за замовчуванням для чернеток
  const saveProgress = useCallback(async (nextProgress, { silent = false } = {}) => {
    if (!activeTour?.tourId) return false;
    if (!silent) setIsSaving(true);
    setError('');
    try {
      const { data } = await api.patch(`/api/tours/${activeTour.tourId}/progress`, nextProgress);
      setActiveTour(data.tour);
      setRouteProgress({ ...DEFAULT_PROGRESS, ...data.tour.progress });
      return true;
    } catch (requestError) {
      if (!silent) {
        setError(requestError.response?.data?.detail || 'Не вдалося зберегти прогрес. Перевір з’єднання і повтори.');
      }
      return false;
    } finally {
      if (!silent) setIsSaving(false);
    }
  }, [activeTour?.tourId]);

  const currentTask = currentStop
    ? routeProgress.tasksByStop?.[currentStop.locationId] || DEFAULT_TASK
    : null;
  const isTaskAnswered = currentTask?.type === 'photo'
    ? Boolean(photoPreview)
    : Boolean(textAnswer.trim());

  useEffect(() => {
    const savedAnswer = routeProgress.answersByStop?.[String(currentStop?.locationId)];
    if (!activeTour?.tourId || !currentStop || routeProgress.phase !== 'task' || currentTask?.type !== 'photo' || !savedAnswer?.startsWith('photo:')) return undefined;

    let isMounted = true;
    let objectUrl;
    api.get(`/api/tours/${activeTour.tourId}/stops/${currentStop.locationId}/photo`, { responseType: 'blob' })
      .then(({ data }) => {
        if (!isMounted) return;
        objectUrl = URL.createObjectURL(data);
        setPhotoPreview(objectUrl);
      })
      .catch(() => {
        if (isMounted) setError('Не вдалося завантажити збережене фото. Додай його ще раз.');
      });
    return () => {
      isMounted = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [activeTour?.tourId, currentStop, currentTask?.type, routeProgress.answersByStop, routeProgress.phase]);

  // Фонове автозбереження тексту з більшою паузою (1.2с) і silent: true — поле НЕ блокується
  useEffect(() => {
    if (!activeTour?.tourId || !currentStop || routeProgress.phase !== 'task' || currentTask?.type === 'photo' || aiResult) return undefined;
    const locationKey = String(currentStop.locationId);
    const answer = textAnswer.trim();
    if (!answer || routeProgress.answersByStop?.[locationKey] === answer) return undefined;

    const timeoutId = window.setTimeout(() => {
      saveProgress({
        ...routeProgress,
        answersByStop: { ...(routeProgress.answersByStop || {}), [locationKey]: answer },
      }, { silent: true });
    }, 1200);
    return () => window.clearTimeout(timeoutId);
  }, [activeTour?.tourId, currentStop, currentTask?.type, routeProgress, textAnswer, aiResult, saveProgress]);

  const handlePhotoChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024) {
      setError('Обери JPEG, PNG або WebP розміром до 5 МБ.');
      event.target.value = '';
      return;
    }

    setError('');
    setPhotoFile(file);
    const reader = new FileReader();
    reader.onload = () => setPhotoPreview(reader.result);
    reader.readAsDataURL(file);
    event.target.value = '';
  };

  const resetTaskAnswer = () => {
    setTextAnswer('');
    setPhotoPreview(null);
    setPhotoFile(null);
    setAiResult(null);
  };

  const handleRemovePhoto = async () => {
    const savedAnswer = routeProgress.answersByStop?.[String(currentStop?.locationId)];
    if (savedAnswer?.startsWith('photo:') && activeTour?.tourId && currentStop) {
      try {
        await api.delete(`/api/tours/${activeTour.tourId}/stops/${currentStop.locationId}/photo`);
        setRouteProgress((current) => {
          const answersByStop = { ...(current.answersByStop || {}) };
          delete answersByStop[String(currentStop.locationId)];
          return { ...current, answersByStop };
        });
      } catch (requestError) {
        setError(requestError.response?.data?.detail || 'Не вдалося видалити фото із сервера.');
        return;
      }
    }
    setPhotoPreview(null);
    setPhotoFile(null);
  };

  const handleArrived = async () => {
    const withTask = assignTaskToStop(routeProgress, currentStop);
    setAiResult(null);
    await saveProgress({ ...withTask, currentIndex: routeProgress.currentIndex, phase: 'task' });
  };

  const handleTextAnswerBlur = () => {
    const answer = textAnswer.trim();
    if (!answer || !currentStop || currentTask?.type === 'photo' || routeProgress.phase !== 'task' || aiResult) return;
    const locationKey = String(currentStop.locationId);
    if (routeProgress.answersByStop?.[locationKey] === answer) return;
    saveProgress({
      ...routeProgress,
      answersByStop: { ...(routeProgress.answersByStop || {}), [locationKey]: answer },
    }, { silent: true });
  };

  const commitStopCompletion = async (skipped = false, aiData = null) => {
    if (!currentStop) return;
    const completedIds = skipped
      ? routeProgress.completedIds
      : [...new Set([...routeProgress.completedIds, currentStop.locationId])];
    const skippedIds = skipped
      ? [...new Set([...routeProgress.skippedIds, currentStop.locationId])]
      : routeProgress.skippedIds;
    const nextIndex = routeProgress.currentIndex + 1;
    const answersByStop = { ...(routeProgress.answersByStop || {}) };
    if (!skipped && currentTask?.type !== 'photo') {
      answersByStop[String(currentStop.locationId)] = textAnswer.trim();
    }

    const nextProgress = {
      ...routeProgress,
      currentIndex: nextIndex,
      phase: 'navigate',
      completedIds,
      skippedIds,
      answersByStop,
      ...(aiData
        ? {
            evaluationsByStop: {
              ...(routeProgress.evaluationsByStop || {}),
              [String(currentStop.locationId)]: aiData,
            },
          }
        : {}),
    };

    const saved = await saveProgress(nextProgress);
    if (saved) resetTaskAnswer();
  };

  const handleFinishStop = async (skipped = false) => {
    if (!currentStop || isSaving) return;

    if (skipped) {
      await commitStopCompletion(true);
      return;
    }

    if (aiResult) {
      await commitStopCompletion(false, aiResult);
      return;
    }

    setIsSaving(true);
    setError('');

    try {
      let imageToEvaluate = photoFile;

      if (currentTask?.type === 'photo') {
        const savedAnswer = routeProgress.answersByStop?.[String(currentStop.locationId)];
        if (photoFile) {
          const uploadData = new FormData();
          uploadData.append('image', photoFile);
          await api.post(`/api/tours/${activeTour.tourId}/stops/${currentStop.locationId}/photo`, uploadData);
        } else if (savedAnswer?.startsWith('photo:')) {
          const { data: blob } = await api.get(
            `/api/tours/${activeTour.tourId}/stops/${currentStop.locationId}/photo`,
            { responseType: 'blob' }
          );
          imageToEvaluate = new File([blob], 'photo.jpg', { type: blob.type || 'image/jpeg' });
        } else {
          setError('Додай фото, перш ніж завершити завдання.');
          setIsSaving(false);
          return;
        }
      }

      const aiFormData = new FormData();
      aiFormData.append('locationTitle', currentStop.title || 'Локація CityQuest');
      aiFormData.append('taskText', currentTask?.text || '');
      if (currentTask?.type === 'photo' && imageToEvaluate) {
        aiFormData.append('image', imageToEvaluate);
      } else {
        aiFormData.append('userAnswer', textAnswer.trim());
      }

      const { data } = await api.post('/api/ai/evaluate', aiFormData);
      setAiResult({
        earnedPoints: Number(data?.earnedPoints ?? 25),
        feedback: data?.feedback || 'Клас, завдання зараховано!',
      });
    } catch (requestError) {
      setError(requestError.response?.data?.detail || 'Не вдалося перевірити відповідь через ШІ. Спробуй ще раз.');
    } finally {
      setIsSaving(false);
    }
  };

  const handlePause = () => {
    navigate('/home');
  };

  const handleCancel = async () => {
    if (!activeTour?.tourId) return;
    setIsSaving(true);
    try {
      await api.post(`/api/tours/${activeTour.tourId}/cancel`);
      setActiveTour(null);
      navigate('/home');
    } catch (requestError) {
      setError(requestError.response?.data?.detail || 'Не вдалося скасувати маршрут.');
    } finally {
      setIsSaving(false);
    }
  };

  const goHome = () => navigate('/home');

  return {
    activeTour,
    aiResult,
    cameraInputRef,
    currentStop,
    currentTask,
    directionsUrl,
    galleryInputRef,
    goHome,
    handleArrived,
    handleCancel,
    handleFinishStop,
    handlePause,
    handlePhotoChange,
    handleRemovePhoto,
    handleTextAnswerBlur,
    isTaskAnswered,
    isLoading,
    isSaving,
    error,
    mapUrl,
    photoPreview,
    routeProgress,
    setTextAnswer,
    stops,
    textAnswer,
  };
}