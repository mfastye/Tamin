
import React from 'react';

interface LanguageToggleProps {
  lang: 'en' | 'ar';
  setLang: (lang: 'en' | 'ar') => void;
}

const LanguageToggle: React.FC<LanguageToggleProps> = ({ lang, setLang }) => {
  return (
    <button 
      onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}
      className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-zinc-800 border border-zinc-700 hover:border-indigo-500 transition-all text-xs font-bold text-zinc-300"
    >
      <span className={lang === 'en' ? 'text-indigo-400' : ''}>EN</span>
      <div className="w-[1px] h-3 bg-zinc-700"></div>
      <span className={lang === 'ar' ? 'text-indigo-400' : ''}>AR</span>
    </button>
  );
};

export default LanguageToggle;
