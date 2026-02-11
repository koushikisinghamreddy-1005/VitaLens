
import React, { useState, useEffect } from 'react';
import { ScanResult, Language } from '../types';
import { playSpeech, stopSpeech } from '../services/geminiService';

interface ResultCardProps {
  result: ScanResult;
  t: (key: string) => string;
  lang: Language;
  base64Image?: string;
}

const ResultCard: React.FC<ResultCardProps> = ({ result, t, lang, base64Image }) => {
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    return () => {
      stopSpeech();
    };
  }, []);

  const handleAudioToggle = async () => {
    if (isSpeaking) {
      stopSpeech();
      setIsSpeaking(false);
    } else {
      setIsSpeaking(true);
      
      // Construct narrative strictly using result data which should now be 100% translated by AI
      const itemsList = result.identifiedItems.map(item => `${item.name}: ${item.weight}`).join(', ');
      const improvements = result.healthyImprovements.join('. ');
      const micronutrientsList = result.micronutrients.map(m => `${m.label}: ${m.value}`).join(', ');
      const allergensText = result.allergens.length > 0 
        ? `${t('allergen_notice')}: ${result.allergens.join(', ')}` 
        : '';

      const narrative = `
        ${result.title}. 
        ${result.summary}. 
        ${t('identified_items')}: ${itemsList}. 
        ${t('micronutrients')}: ${micronutrientsList}.
        ${allergensText}. 
        ${t('healthy_improvements')}: ${improvements}. 
        ${t('portion_guidance')}: ${result.portionGuidance}.
      `;

      await playSpeech(narrative, lang, () => {
        setIsSpeaking(false);
      });
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden text-gray-800 animate-in fade-in zoom-in duration-300">
      {/* Header Bar */}
      <div className="p-4 bg-white border-b flex justify-between items-center">
        <h2 className="text-xl font-bold text-emerald-900 line-clamp-1">{result.title}</h2>
        <div className="flex gap-2">
           <button 
             onClick={handleAudioToggle} 
             className={`p-3 rounded-full transition-all active:scale-90 shadow-md ${isSpeaking ? 'bg-red-500 text-white animate-pulse' : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100'}`}
             title={isSpeaking ? "Stop" : t('listen')}
           >
             {isSpeaking ? (
               <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8 7a1 1 0 00-1 1v4a1 1 0 001 1h4a1 1 0 001-1V8a1 1 0 00-1-1H8z" clipRule="evenodd"></path></svg>
             ) : (
               <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z"></path></svg>
             )}
           </button>
           <button className="bg-emerald-600 text-white px-4 py-2 rounded-xl text-sm font-bold shadow-sm hover:bg-emerald-700 active:scale-95 transition-all">
            {t('log_meal')}
          </button>
        </div>
      </div>

      <div className="p-5 space-y-6">
        {/* Meal Image */}
        {base64Image && (
          <div className="flex justify-center">
            <img src={`data:image/jpeg;base64,${base64Image}`} alt="meal" className="w-40 h-40 object-cover rounded-[32px] shadow-2xl border-4 border-white" />
          </div>
        )}

        {/* Recommended Selection Badge */}
        {result.healthStatus === 'recommended' && (
          <div className="bg-emerald-50 border border-emerald-100 text-emerald-600 text-[10px] font-black tracking-widest text-center py-2.5 rounded-xl">
            ✓ {t('recommended_selection')}
          </div>
        )}

        {/* Allergen Notice */}
        {result.allergens.length > 0 && (
          <div className="bg-red-50 border border-red-100 p-4 rounded-2xl text-red-800">
            <h3 className="text-[10px] font-black tracking-widest flex items-center gap-2 mb-2">
               ⚠ {t('allergen_notice')}
            </h3>
            <ul className="text-[12px] space-y-1 list-disc list-inside opacity-90 font-medium">
              {result.allergens.map((all, i) => <li key={i}>{all}</li>)}
            </ul>
          </div>
        )}

        {/* Dashboard Stats */}
        <div className="space-y-4">
          <h3 className="text-center text-[10px] font-black text-gray-400 tracking-widest uppercase">{t('adjust_weight')}</h3>
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-2xl flex flex-col items-center">
              <p className="text-[9px] font-black text-emerald-600 mb-1">{t('total_grams')}</p>
              <p className="text-xl font-bold text-emerald-900">{result.totalWeight}</p>
            </div>
            <div className="bg-gray-50 border border-gray-100 p-4 rounded-2xl flex flex-col items-center">
              <p className="text-[9px] font-black text-gray-400 mb-1">{t('calories').toUpperCase()}</p>
              <p className="text-xl font-bold text-emerald-600">{result.nutrients.calories}</p>
            </div>
            <div className="bg-gray-50 border border-gray-100 p-4 rounded-2xl flex flex-col items-center">
              <p className="text-[9px] font-black text-gray-400 mb-1">{t('macros')}</p>
              <p className="text-[11px] font-bold text-gray-700">{result.totalMacros}</p>
            </div>
          </div>
        </div>

        {/* Identified vs Micro */}
        <div className="grid grid-cols-2 gap-6">
          <section className="space-y-3">
            <h3 className="text-[10px] font-black text-emerald-600 tracking-widest uppercase border-b border-emerald-100 pb-2">{t('micronutrients')}</h3>
            <div className="space-y-2">
              {result.micronutrients.map((micro, i) => (
                <div key={i} className="flex justify-between items-center text-[11px] border-b border-gray-50 pb-1">
                  <span className="text-gray-500 font-medium">{micro.label}</span>
                  <span className="text-gray-800 font-bold">{micro.value}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="space-y-3">
            <div className="flex justify-between items-center border-b border-emerald-100 pb-2">
              <h3 className="text-[10px] font-black text-emerald-600 tracking-widest uppercase">{t('identified_items')}</h3>
              <span className="text-[8px] text-emerald-400 font-bold">{t('weight')}</span>
            </div>
            <div className="space-y-2.5">
              {result.identifiedItems.map((item, i) => (
                <div key={i} className="p-3 bg-gray-50 rounded-xl border border-gray-100 shadow-sm">
                  <div className="flex justify-between items-start mb-1">
                    <p className="text-[11px] font-bold text-gray-800 line-clamp-1">{item.name}</p>
                    <p className="text-[10px] font-black text-emerald-500">{item.weight}</p>
                  </div>
                  <div className="flex justify-between text-[9px] text-gray-400 font-medium">
                    <span>{item.calories}</span>
                    <span>{item.macros}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Detailed Analysis (Summary) */}
        <section className="pt-4 border-t">
          <h3 className="text-[10px] font-black text-emerald-900 tracking-widest uppercase mb-2.5">{t('detailed_analysis')}</h3>
          <p className="text-[12px] leading-relaxed text-gray-600 font-medium whitespace-pre-line bg-gray-50 p-4 rounded-2xl border border-gray-100">
            {result.summary}
          </p>
        </section>

        {/* Healthy Improvements */}
        <section>
          <h3 className="text-[10px] font-black text-emerald-600 tracking-widest uppercase flex items-center gap-2 mb-3">
            ✨ {t('healthy_improvements')}
          </h3>
          <div className="flex flex-wrap gap-2.5">
            {result.healthyImprovements.map((tip, i) => (
              <span key={i} className="px-4 py-2 bg-emerald-50 text-emerald-700 text-[11px] font-bold rounded-full border border-emerald-100 shadow-sm">
                {tip}
              </span>
            ))}
          </div>
        </section>

        {/* Portion Guidance */}
        <section className="pt-2">
          <h3 className="text-[10px] font-black text-emerald-900 tracking-widest uppercase mb-2">{t('portion_guidance')}</h3>
          <p className="text-[12px] italic text-gray-500 leading-relaxed font-medium bg-emerald-50/30 p-4 rounded-2xl">
            {result.portionGuidance}
          </p>
        </section>
      </div>
    </div>
  );
};

export default ResultCard;
