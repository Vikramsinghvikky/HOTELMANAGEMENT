import React, { useState } from 'react';
import { Globe } from 'lucide-react';
import { LANGUAGES } from '../i18n/translations';
import { useLanguage } from '../i18n/LanguageContext';

export function LanguageSwitcher() {
  const { lang, setLang } = useLanguage();
  const [open, setOpen] = useState(false);

  const current = LANGUAGES.find((l) => l.code === lang) || LANGUAGES[0];

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="px-3 py-1.5 rounded-full bg-black/45 backdrop-blur-md border border-[#F1B434]/50 text-[#FFF4DC] text-xs font-bold flex items-center gap-1.5 hover:bg-black/65 transition cursor-pointer"
      >
        <Globe className="w-3.5 h-3.5 text-[#F1B434]" />
        <span>{current.short}</span>
      </button>

      {open && (
        <div className="absolute right-0 top-10 w-44 rounded-2xl bg-[#160808]/95 backdrop-blur-xl border border-[#D4A843]/50 p-1.5 shadow-2xl z-50 flex flex-col gap-1">
          {LANGUAGES.map((l) => (
            <button
              key={l.code}
              type="button"
              onClick={() => {
                setLang(l.code);
                setOpen(false);
              }}
              className={`w-full px-3 py-2 rounded-xl text-left text-xs font-semibold flex items-center justify-between transition cursor-pointer ${
                l.code === lang
                  ? 'bg-[#F1B434] text-[#1A0A0A] font-bold'
                  : 'text-white/90 hover:bg-white/10'
              }`}
            >
              <span>{l.label}</span>
              <span className="text-[10px] opacity-70 uppercase">{l.code}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
