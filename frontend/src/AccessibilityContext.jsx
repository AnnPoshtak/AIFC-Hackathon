import React, { createContext, useContext, useEffect, useState } from 'react';

const STORAGE_KEY = 'site_a11y_settings';

const defaults = {
  fontScale: 100, // від 80 до 160 з кроком 10
  theme: 'default', // 'default' | 'dark' | 'gray'
  links: false,
  noAnim: false,
  hidden: false,
};

const AccessibilityContext = createContext(null);

export function AccessibilityProvider({ children }) {
  const [settings, setSettings] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      const fontScale = Number.isFinite(Number(saved.fontScale))
        ? Number(saved.fontScale)
        : 100;
      return { ...defaults, ...saved, fontScale };
    } catch {
      return defaults;
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    const html = document.documentElement;

    html.style.fontSize = `${settings.fontScale}%`;

    html.classList.remove('a11y-theme-dark', 'a11y-theme-gray');
    if (settings.theme === 'dark') html.classList.add('a11y-theme-dark');
    if (settings.theme === 'gray') html.classList.add('a11y-theme-gray');

    html.classList.toggle('a11y-links', settings.links);
    html.classList.toggle('a11y-no-anim', settings.noAnim);
  }, [settings]);

  const updateSetting = (key, value) =>
    setSettings((prev) => ({ ...prev, [key]: value }));

  const increaseFont = () =>
    setSettings((prev) => ({
      ...prev,
      fontScale: Math.min(160, prev.fontScale + 10),
    }));

  const decreaseFont = () =>
    setSettings((prev) => ({
      ...prev,
      fontScale: Math.max(80, prev.fontScale - 10),
    }));

  const resetSettings = () => setSettings({ ...defaults, hidden: false });

  return (
    <AccessibilityContext.Provider
      value={{
        settings,
        updateSetting,
        increaseFont,
        decreaseFont,
        resetSettings,
      }}
    >
      {children}
    </AccessibilityContext.Provider>
  );
}

export const useAccessibility = () => useContext(AccessibilityContext);