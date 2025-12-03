
import React from 'react';
import { TRANSLATIONS } from '../constants';
import { Language, AdSettings } from '../types';
import { useData } from '../contexts/DataContext';

interface AdBannerProps {
  lang: Language;
  orientation: 'horizontal' | 'vertical' | 'square';
  placement: keyof AdSettings; // New Prop
  className?: string;
}

const AdBanner: React.FC<AdBannerProps> = ({ lang, orientation, placement, className = '' }) => {
  const t = TRANSLATIONS[lang];
  const { adSettings } = useData(lang);

  // If this specific placement is disabled in admin, return null
  if (!adSettings[placement]) {
      return null;
  }

  let sizeClasses = '';
  switch (orientation) {
    case 'horizontal':
      sizeClasses = 'w-full h-32 md:h-40';
      break;
    case 'vertical':
      sizeClasses = 'w-full h-64 md:h-[600px]';
      break;
    case 'square':
      sizeClasses = 'w-full aspect-square';
      break;
  }

  return (
    <div className={`bg-slate-100 border-2 border-dashed border-slate-300 rounded-xl flex items-center justify-center relative overflow-hidden group ${sizeClasses} ${className}`}>
       <div className="absolute inset-0 bg-[linear-gradient(45deg,transparent_25%,rgba(255,255,255,0.5)_50%,transparent_75%,transparent_100%)] bg-[length:250%_250%,100%_100%] bg-[position:-100%_0,0_0] bg-no-repeat transition-[background-position_0s] duration-0 group-hover:duration-[1500ms] group-hover:bg-[position:200%_0,0_0]"></div>
       <div className="text-center p-4">
           <span className="block text-3xl mb-2 opacity-20">📢</span>
           <p className="text-slate-400 font-bold uppercase tracking-widest text-xs md:text-sm">
             {t.adSpace}
           </p>
       </div>
    </div>
  );
};

export default AdBanner;
