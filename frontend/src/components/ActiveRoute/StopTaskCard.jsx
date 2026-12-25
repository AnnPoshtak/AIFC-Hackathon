import { ArrowRight, Camera, Check, ImagePlus, SkipForward, Trash2, Bot, CircleQuestionMark, Brain } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { api } from '../../api/client'; // ← перевір свій шлях до файлу з axios

function SkeletonBlock({ className = '' }) {
  return (
    <div className={`relative overflow-hidden rounded-xl bg-foreground/10 ${className}`}>
      <motion.div
        aria-hidden="true"
        initial={{ x: '-100%' }}
        animate={{ x: '100%' }}
        transition={{ repeat: Infinity, duration: 1.35, ease: 'easeInOut' }}
        className="absolute inset-0 bg-gradient-to-r from-transparent via-white/45 to-transparent"
      />
    </div>
  );
}

function AiFeedbackSkeleton() {
  return (
    <motion.div
      key="ai-skeleton"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.2 }}
      aria-live="polite"
      aria-busy="true"
      className="mt-4 rounded-2xl border border-border bg-background/70 p-4"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-muted">
          <Bot className="h-4 w-4 animate-pulse text-primary" />
          <Brain className="h-4 w-4 animate-pulse text-primary" /> ШІ-гід думає…
        </span>
        <SkeletonBlock className="h-5 w-16 rounded-full" />
      </div>

      <div className="mt-3 space-y-2">
        <SkeletonBlock className="h-3.5 w-full rounded-full" />
        <SkeletonBlock className="h-3.5 w-11/12 rounded-full" />
        <SkeletonBlock className="h-3.5 w-2/3 rounded-full" />
      </div>
    </motion.div>
  );
}

function PhotoAnswer({ cameraInputRef, galleryInputRef, photoPreview, onPhotoChange, onRemovePhoto, disabled }) {
  return (
    <div>
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={onPhotoChange}
        className="hidden"
      />
      <input
        ref={galleryInputRef}
        type="file"
        accept="image/*"
        onChange={onPhotoChange}
        className="hidden"
      />
      {photoPreview ? (
        <div className="relative overflow-hidden rounded-2xl border border-border bg-background">
          <img src={photoPreview} alt="Прев’ю фото" className="h-56 w-full object-cover" />
          {!disabled && (
            <button
              type="button"
              onClick={onRemovePhoto}
              className="absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-foreground/75 text-white backdrop-blur-xs transition-colors hover:bg-foreground"
              aria-label="Видалити фото"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => cameraInputRef.current?.click()}
            disabled={disabled}
            className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-primary/40 bg-primary-soft/40 px-4 py-6 text-xs font-bold text-primary transition-colors hover:bg-primary-soft disabled:opacity-50"
          >
            <Camera className="h-5 w-5" />
            <span>Зробити фото</span>
          </button>
          <button
            type="button"
            onClick={() => galleryInputRef.current?.click()}
            disabled={disabled}
            className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-border bg-background px-4 py-6 text-xs font-bold text-foreground transition-colors hover:border-primary/40 hover:text-primary disabled:opacity-50"
          >
            <ImagePlus className="h-5 w-5" />
            <span>З галереї</span>
          </button>
        </div>
      )}
    </div>
  );
}

export function StopTaskCard({
  task,
  aiResult,
  cameraInputRef,
  galleryInputRef,
  photoPreview,
  textAnswer,
  isAnswered,
  isSaving = false,
  onPhotoChange,
  onRemovePhoto,
  onTextAnswerChange,
  onTextAnswerBlur,
  onFinish,
}) {
  const isPhotoTask = task?.type === 'photo';
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [reportStatus, setReportStatus] = useState('idle'); // 'idle' | 'sending' | 'sent' | 'error'

  useEffect(() => {
    if (aiResult) setIsEvaluating(false);
  }, [aiResult]);

  useEffect(() => {
    setIsEvaluating(false);
    setReportStatus('idle');
  }, [task?.id]);

  const isBusy = isEvaluating || isSaving;

  async function handleReadyClick() {
    setIsEvaluating(true);
    await onFinish(false);
  }

  async function handleReportClick() {
    if (reportStatus === 'sending' || reportStatus === 'sent') return;

    setReportStatus('sending');
    try {
      await api.post('/api/report-ai', {
        task_id: task?.id,
        task_title: task?.title,
        task_type: task?.type,
        user_answer: isPhotoTask ? 'Фото-відповідь' : textAnswer,
        ai_feedback: aiResult?.feedback,
        earned_points: aiResult?.earnedPoints,
      });

      setReportStatus('sent');
    } catch {
      setReportStatus('error');
    }
  }

  return (
    <div className="rounded-3xl border border-border bg-surface p-5 shadow-2xs">
      <div className="rounded-2xl bg-primary-soft/70 p-5">
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">
            {isPhotoTask ? 'Фото-завдання' : 'Текстове завдання'}
          </p>
          <span className="rounded-full bg-surface px-3 py-1 text-xs font-extrabold text-primary">
            {'до 50 балів'}
          </span>
        </div>
        <h2 className="mt-3 text-xl font-extrabold leading-tight">{task?.title}</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">{task?.text}</p>
      </div>

      <div className="mt-4">
        {isPhotoTask ? (
          <PhotoAnswer
            cameraInputRef={cameraInputRef}
            galleryInputRef={galleryInputRef}
            photoPreview={photoPreview}
            onPhotoChange={onPhotoChange}
            onRemovePhoto={onRemovePhoto}
            disabled={Boolean(aiResult) || isBusy}
          />
        ) : (
          <textarea
            value={textAnswer}
            onChange={(event) => onTextAnswerChange(event.target.value)}
            onBlur={onTextAnswerBlur}
            disabled={Boolean(aiResult) || isBusy}
            rows={3}
            placeholder="Напиши свою відповідь тут..."
            className="input resize-none disabled:opacity-70"
          />
        )}
      </div>

      <AnimatePresence mode="wait">
        {isEvaluating ? (
          <AiFeedbackSkeleton />
        ) : aiResult ? (
          <motion.div
            key="ai-result"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22 }}
            className="mt-4 rounded-2xl border border-success/25 bg-success-soft p-4"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-success">
                <Bot className="h-4 w-4" /> Відгук ШІ-гіда
              </span>
              <span className="rounded-full bg-surface px-2.5 py-0.5 text-xs font-extrabold text-success">
                +{aiResult.earnedPoints} балів
              </span>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-foreground/85">{aiResult.feedback}</p>

            <button
              type="button"
              onClick={handleReportClick}
              disabled={reportStatus === 'sending' || reportStatus === 'sent'}
              className="mt-3 inline-flex items-center gap-1.5 text-[11px] leading-snug text-muted underline decoration-muted/50 underline-offset-2 transition-colors hover:text-foreground disabled:no-underline disabled:opacity-70"
            >
              {reportStatus === 'sent' ? (
                <>
                  <Check className="h-3.5 w-3.5 shrink-0 text-success" />
                  <span className="text-success">Дякуємо! Ми перевіримо нашого гіда</span>
                </>
              ) : reportStatus === 'sending' ? (
                <>
                  <CircleQuestionMark className="h-3.5 w-3.5 shrink-0 animate-pulse" />
                  <span>Надсилаємо повідомлення…</span>
                </>
              ) : reportStatus === 'error' ? (
                <>
                  <CircleQuestionMark className="h-3.5 w-3.5 shrink-0 text-red-500" />
                  <span className="text-red-500">Не вдалося надіслати. Спробуй ще раз</span>
                </>
              ) : (
                <>
                  <CircleQuestionMark className="h-3.5 w-3.5 shrink-0" />
                  <span>Щось не так? Натисни й ми перевіримо нашого гіда</span>
                </>
              )}
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {aiResult ? (
        <motion.button
          type="button"
          onClick={() => onFinish(false)}
          disabled={isSaving}
          whileTap={{ scale: 0.97 }}
          className="btn-primary mt-4 w-full px-3 py-3 text-xs disabled:opacity-50"
        >
          {isSaving ? 'Зберігаю…' : 'Далі'} <ArrowRight className="h-4 w-4" />
        </motion.button>
      ) : (
        <div className="mt-4 grid grid-cols-2 gap-3">
          <motion.button
            type="button"
            onClick={() => onFinish(true)}
            disabled={isBusy}
            whileTap={{ scale: 0.97 }}
            className="btn-outline w-full px-3 py-3 text-xs"
          >
            <SkipForward className="h-4 w-4" /> Пропустити
          </motion.button>
          <motion.button
            type="button"
            onClick={handleReadyClick}
            disabled={!isAnswered || isBusy}
            whileTap={isAnswered && !isBusy ? { scale: 0.97 } : undefined}
            className="btn-primary w-full px-3 py-3 text-xs disabled:pointer-events-none disabled:opacity-50"
          >
            <Check className="h-4 w-4" /> {isEvaluating ? 'ШІ-гід думає…' : isSaving ? 'Зберігаю…' : 'Готово'}
          </motion.button>
        </div>
      )}
    </div>
  );
}