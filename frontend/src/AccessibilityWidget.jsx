import React, { useState } from 'react';
import { useAccessibility } from './AccessibilityContext';
import { PersonArmsSpread } from "lucide-react"

export default function AccessibilityWidget() {
  const {
    settings,
    updateSetting,
    increaseFont,
    decreaseFont,
    resetSettings,
  } = useAccessibility();
  const [isOpen, setIsOpen] = useState(false);

  if (settings.hidden) return null;

  return (
    <div className="fixed bottom-5 right-5 z-[9999] font-sans">
      {isOpen && (
        <div
          className="mb-3 w-72 rounded-[1.5rem] border p-5 shadow-[0_20px_50px_rgba(24,24,40,.14)]"
          style={{
            backgroundColor: 'var(--color-surface, #FFFFFF)',
            borderColor: 'var(--color-border, #E4E4F2)',
            color: 'var(--color-foreground, #181828)',
          }}
        >
          {/* Заголовок */}
          <div
            className="mb-4 flex items-center justify-between border-b pb-3"
            style={{ borderColor: 'var(--color-border, #E4E4F2)' }}
          >
            <h3 className="text-base font-extrabold">Доступність</h3>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Закрити панель"
              className="flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold transition hover:bg-primary-soft hover:text-primary"
              style={{ color: 'var(--color-muted, #5E5E78)' }}
            >
              ✕
            </button>
          </div>

          {/* Розмір тексту: кнопки - / + */}
          <div className="mb-4">
            <p
              className="mb-2 text-xs font-bold"
              style={{ color: 'var(--color-muted, #5E5E78)' }}
            >
              Розмір тексту
            </p>
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={decreaseFont}
                disabled={settings.fontScale <= 80}
                aria-label="Зменшити текст"
                className="flex h-10 w-12 items-center justify-center rounded-[1rem] border text-lg font-bold transition hover:bg-primary-soft hover:text-primary disabled:cursor-not-allowed disabled:opacity-40"
                style={{
                  borderColor: 'var(--color-border, #E4E4F2)',
                  backgroundColor: 'var(--color-background, #F7F7FC)',
                  color: 'var(--color-foreground, #181828)',
                }}
              >
                −
              </button>

              <span className="text-sm font-extrabold">
                {settings.fontScale}%
              </span>

              <button
                type="button"
                onClick={increaseFont}
                disabled={settings.fontScale >= 160}
                aria-label="Збільшити текст"
                className="flex h-10 w-12 items-center justify-center rounded-[1rem] border text-lg font-bold transition hover:bg-primary-soft hover:text-primary disabled:cursor-not-allowed disabled:opacity-40"
                style={{
                  borderColor: 'var(--color-border, #E4E4F2)',
                  backgroundColor: 'var(--color-background, #F7F7FC)',
                  color: 'var(--color-foreground, #181828)',
                }}
              >
                +
              </button>
            </div>
          </div>

          {/* Кольорова схема */}
          <div className="mb-4">
            <p
              className="mb-2 text-xs font-bold"
              style={{ color: 'var(--color-muted, #5E5E78)' }}
            >
              Кольорова схема
            </p>
            <div className="grid grid-cols-3 gap-2">
              {[
                { label: 'Звичайна', value: 'default' },
                { label: 'Контраст', value: 'dark' },
                { label: 'Ч/Б', value: 'gray' },
              ].map((opt) => {
                const isActive = settings.theme === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => updateSetting('theme', opt.value)}
                    className="rounded-[1rem] border py-2 text-xs font-bold transition"
                    style={
                      isActive
                        ? {
                            backgroundColor: 'var(--color-primary, #4F46E5)',
                            borderColor: 'var(--color-primary, #4F46E5)',
                            color: '#FFFFFF',
                          }
                        : {
                            backgroundColor: 'var(--color-background, #F7F7FC)',
                            borderColor: 'var(--color-border, #E4E4F2)',
                            color: 'var(--color-foreground, #181828)',
                          }
                    }
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Перемикачі */}
          <div className="mb-4 space-y-2.5">
            <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium">
              <input
                type="checkbox"
                checked={settings.links}
                onChange={(e) => updateSetting('links', e.target.checked)}
                className="h-4 w-4 accent-[#4F46E5]"
              />
              Підкреслити посилання
            </label>
            <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium">
              <input
                type="checkbox"
                checked={settings.noAnim}
                onChange={(e) => updateSetting('noAnim', e.target.checked)}
                className="h-4 w-4 accent-[#4F46E5]"
              />
              Вимкнути анімації
            </label>
          </div>

          {/* Нижні кнопки */}
          <div
            className="flex gap-2 border-t pt-3"
            style={{ borderColor: 'var(--color-border, #E4E4F2)' }}
          >
            <button
              type="button"
              onClick={resetSettings}
              className="flex-1 rounded-[1rem] border py-2 text-xs font-bold transition hover:bg-primary-soft hover:text-primary"
              style={{
                borderColor: 'var(--color-border, #E4E4F2)',
                backgroundColor: 'var(--color-background, #F7F7FC)',
                color: 'var(--color-foreground, #181828)',
              }}
            >
              Скинути все
            </button>
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                updateSetting('hidden', true);
              }}
              className="flex-1 rounded-[1rem] border border-red-200 bg-red-50 py-2 text-xs font-bold text-red-700 transition hover:bg-red-100"
            >
              Приховати
            </button>
          </div>
        </div>
      )}

      {/* Плаваюча кнопка */}
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setIsOpen((v) => !v)}
          aria-label="Налаштування доступності"
          className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-white text-2xl text-white shadow-[0_10px_24px_rgba(79,70,229,.35)]"
          style={{
            backgroundColor: 'var(--color-primary, #4F46E5)',
          }}
        >
          <PersonArmsSpread color="#ffffff" />
        </button>
      </div>
    </div>
  );
}