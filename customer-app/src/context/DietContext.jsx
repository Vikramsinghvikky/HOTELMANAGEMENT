import React, { createContext, useContext, useState } from 'react';

const DietContext = createContext(null);

export const SHARED_REFRESHMENT_CATEGORIES = new Set([
  'BEVERAGES',
  'DRINKS',
  'ICE_CREAM',
  'DESSERTS',
]);

export function isSharedRefreshment(item) {
  if (!item) return false;
  if (item.available_for_all_diets) return true;
  const cat = String(item.category || '').toUpperCase();
  return SHARED_REFRESHMENT_CATEGORIES.has(cat);
}

export function DietProvider({ children }) {
  const [dietMode, setDietModeState] = useState(
    () => localStorage.getItem('tikka_diet_mode') || 'ALL'
  );

  const setDietMode = (mode) => {
    setDietModeState(mode);
    localStorage.setItem('tikka_diet_mode', mode);
  };

  const matchesDiet = (item) => {
    if (!item) return false;
    if (dietMode === 'ALL') return true;
    if (isSharedRefreshment(item)) return true;
    const itemDiet = item.diet_type || (item.veg ? 'VEG' : 'NON_VEG');
    return itemDiet === dietMode;
  };

  return (
    <DietContext.Provider value={{ dietMode, setDietMode, matchesDiet, isSharedRefreshment }}>
      {children}
    </DietContext.Provider>
  );
}

export function useDiet() {
  const ctx = useContext(DietContext);
  if (!ctx) throw new Error('useDiet must be used within DietProvider');
  return ctx;
}
