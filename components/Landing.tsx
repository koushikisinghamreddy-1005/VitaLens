
import React from 'react';
import { Language } from '../types';

interface LandingProps {
  onLogin: (email: string) => void;
  t: (k: string) => string;
  lang: Language;
  setLang: (l: Language) => void;
}

const Landing: React.FC<LandingProps> = ({ onLogin, t, lang, setLang }) => {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-8 max-w-md mx-auto">
      <div className="text-center mb-12 space-y-2">
        <h1 className="text-4xl font-black text-emerald-600 tracking-tight">{t('welcome_title')}</h1>
        <p className="text-gray-500 font-medium">{t('welcome_subtitle')}</p>
      </div>

      <div className="bg-white w-full p-10 rounded-[40px] shadow-2xl shadow-emerald-100/50 flex flex-col items-center border border-gray-100">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Login</h2>
        <p className="text-gray-400 text-sm font-medium mb-8">Please sign in to continue.</p>
        
        <button 
          onClick={() => onLogin('demo@vitalens.ai')}
          className="w-full flex items-center justify-center gap-3 py-4 border border-gray-200 rounded-2xl font-bold text-gray-700 hover:bg-gray-50 active:scale-95 transition-all shadow-sm"
        >
          <img src="https://www.gstatic.com/images/branding/product/1x/gsa_512dp.png" className="w-6 h-6" alt="Google" />
          {t('login_with_google')}
        </button>

        <div className="mt-12 pt-8 border-t border-gray-50 w-full flex flex-wrap justify-center gap-3">
           {['en', 'te', 'hi', 'es', 'fr', 'de'].map(l => (
             <button key={l} onClick={() => setLang(l as Language)} className={`px-3 py-1.5 rounded-xl text-[10px] font-black transition-all ${lang === l ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-200' : 'bg-gray-50 text-gray-400 hover:text-emerald-500'}`}>
               {l === 'te' ? 'తెలుగు' : l.toUpperCase()}
             </button>
           ))}
        </div>
      </div>
    </div>
  );
};

export default Landing;
