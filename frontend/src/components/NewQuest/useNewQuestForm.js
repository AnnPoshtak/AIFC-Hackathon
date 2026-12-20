import { useState } from 'react';

const INITIAL_CATEGORIES = ['Природа', 'Історія', 'Культура', 'Відпочинок з дітьми'];

export const useNewQuestForm = () => {
  const [companion, setCompanion] = useState('family');
  const [categories, setCategories] = useState(INITIAL_CATEGORIES);
  const [customCategory, setCustomCategory] = useState('');
  const [isAutoPicked, setIsAutoPicked] = useState(true);
  const [allowSpending, setAllowSpending] = useState(false);
  const [minutes, setMinutes] = useState(90);
  const [locationState, setLocationState] = useState('idle');
  const [coords, setCoords] = useState(null);

  const handleCompanionChange = (item) => {
    setCompanion(item.id);
    setCategories(item.defaultCategories);
    setIsAutoPicked(true);
  };

  const handleCategoryToggle = (id) => {
    setIsAutoPicked(false);
    setCategories((currentCategories) =>
      currentCategories.includes(id)
        ? currentCategories.filter((category) => category !== id)
        : [...currentCategories, id]
    );
  };

  const requestLocation = () => {
    if (!('geolocation' in navigator)) {
      setLocationState('error');
      return;
    }

    setLocationState('loading');

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCoords({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        setLocationState('ready');
      },
      () => setLocationState('error'),
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handleSubmit = () => ({
    companion,
    categories,
    customCategory: categories.includes('other') ? customCategory.trim() : '',
    allowSpending,
    minutes,
    coords,
  });

  const hasOtherSelected = categories.includes('other');
  const isFormValid =
    categories.length > 0 &&
    ['ready', 'error'].includes(locationState) &&
    (!hasOtherSelected || customCategory.trim().length > 0);

  return {
    allowSpending,
    categories,
    companion,
    customCategory,
    handleCategoryToggle,
    handleCompanionChange,
    handleSubmit,
    isAutoPicked,
    isFormValid,
    locationState,
    minutes,
    requestLocation,
    setAllowSpending,
    setCustomCategory,
    setMinutes,
    stopsCount: Math.max(2, Math.round(minutes / 30)),
  };
};
