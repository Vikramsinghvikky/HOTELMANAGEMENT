import React, { createContext, useContext, useState } from 'react';
import { TRANSLATIONS } from './translations';
import { DISH_TRANSLATIONS } from './dishTranslations';

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(
    () => localStorage.getItem('tikka_customer_lang') || 'en'
  );

  const setLang = (code) => {
    setLangState(code);
    localStorage.setItem('tikka_customer_lang', code);
  };

  const t = (key, vars = {}) => {
    const dict = TRANSLATIONS[lang] || TRANSLATIONS.en;
    let str = dict[key] || TRANSLATIONS.en[key] || key;
    Object.entries(vars).forEach(([k, v]) => {
      str = str.replace(`{${k}}`, String(v));
    });
    return str;
  };

  const getCategoryLabel = (category) => {
    return t(`cat_${category}`) || category;
  };

  const getDishName = (item) => {
    if (!item) return '';
    if (lang === 'en') return item.name;
    return DISH_TRANSLATIONS[item.name]?.[lang]?.name || item.name;
  };

  const getDishDesc = (item) => {
    if (!item) return '';
    if (lang === 'en') return item.desc || '';
    return DISH_TRANSLATIONS[item.name]?.[lang]?.desc || item.desc || '';
  };

  return (
    <LanguageContext.Provider
      value={{ lang, setLang, t, getCategoryLabel, getDishName, getDishDesc }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
}
