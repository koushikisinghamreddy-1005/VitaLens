
import React, { useState, useEffect } from 'react';
import { ScanType, ScanResult, Language, User } from './types';
import { UI_STRINGS } from './translations';
import { analyzeHealthImage } from './services/geminiService';
import Scanner from './components/Scanner';
import ResultCard from './components/ResultCard';
import Auth from './components/Auth';
import Setup from './components/Setup';
import Profile from './components/Profile';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [view, setView] = useState<'scan' | 'goals'>('scan');
  const [activeTab, setActiveTab] = useState<ScanType>('meal');
  const [lang, setLang] = useState<Language>('en');
  const [result, setResult] = useState<ScanResult | null>(null);
  const [currentImage, setCurrentImage] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const savedUser = localStorage.getItem('vitalens_user');
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (e) {
        localStorage.removeItem('vitalens_user');
      }
    }
  }, []);

  const t = (key: string) => UI_STRINGS[key]?.[lang] || key;

  const handleScan = async (base64: string) => {
    if (!user) return;
    setIsLoading(true);
    setResult(null);
    setCurrentImage(base64);
    try {
      const scanResult = await analyzeHealthImage(base64, activeTab, lang, user);
      setResult(scanResult);
    } catch (error) {
      console.error(error);
      alert("Analysis failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const onAuthSuccess = (u: User) => {
    const newUser = { ...u, isSetupComplete: u.isSetupComplete ?? false };
    setUser(newUser);
    localStorage.setItem('vitalens_user', JSON.stringify(newUser));
  };

  const onSetupComplete = (setupData: Partial<User>) => {
    if (!user) return;
    const updatedUser = { ...user, ...setupData, isSetupComplete: true };
    setUser(updatedUser);
    localStorage.setItem('vitalens_user', JSON.stringify(updatedUser));
  };

  const onLogout = () => {
    setUser(null);
    localStorage.removeItem('vitalens_user');
  };

  if (!user) {
    return <Auth onAuth={onAuthSuccess} t={t} lang={lang} setLang={setLang} />;
  }

  if (!user.isSetupComplete) {
    return <Setup onComplete={onSetupComplete} t={t} />;
  }

  const isTabActive = (tabView: 'scan' | 'goals', tabType?: ScanType) => {
    if (tabView === 'goals') return view === 'goals';
    return view === 'scan' && activeTab === tabType;
  };

  return (
    <div className="min-h-screen bg-white flex flex-col max-w-md mx-auto relative font-sans text-gray-900 shadow-xl">
      <header className="p-4 bg-white sticky top-0 z-10 flex justify-between items-center border-b border-gray-100">
        <h1 className="text-2xl font-black text-emerald-600 tracking-tight cursor-pointer" onClick={() => { setView('scan'); setActiveTab('meal'); setResult(null); }}>{t('app_name')}</h1>
        <div className="flex items-center gap-4">
          <select 
            value={lang} 
            onChange={(e) => setLang(e.target.value as Language)}
            className="bg-gray-50 border-none rounded-full px-2 py-1 text-[10px] font-black outline-none cursor-pointer"
          >
            <option value="en">EN</option>
            <option value="te">తెలుగు</option>
            <option value="hi">हिन्दी</option>
            <option value="es">ES</option>
            <option value="fr">FR</option>
            <option value="de">DE</option>
          </select>
          <button onClick={onLogout} className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-1 hover:text-red-500 transition-colors">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg>
            {t('logout')}
          </button>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto pb-28">
        {view === 'goals' ? (
          <Profile user={user} t={t} onLogout={onLogout} setUser={setUser} />
        ) : (
          <div className="p-6 space-y-6">
            {!result && !isLoading && (
              <div className="text-center space-y-2 py-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <h2 className="text-3xl font-black text-emerald-900">
                  {activeTab === 'meal' ? t('smart_meal_analyzer') : t('barcode_scan')}
                </h2>
                <p className="text-gray-500 text-sm font-medium">{t('snap_photo_feedback')}</p>
                <div className="pt-10">
                  <Scanner onScan={handleScan} t={t} />
                </div>
              </div>
            )}

            {isLoading && (
              <div className="flex flex-col items-center py-32 space-y-8">
                <div className="relative">
                  <div className="animate-spin rounded-full h-24 w-24 border-[8px] border-emerald-500 border-t-transparent"></div>
                  <div className="absolute inset-0 flex items-center justify-center font-black text-emerald-600 text-2xl animate-pulse">V</div>
                </div>
                <div className="text-center space-y-2">
                  <p className="text-emerald-700 font-black tracking-widest text-xs uppercase animate-pulse">{t('analyzing')}</p>
                  <p className="text-gray-400 text-[10px] font-bold">GEMINI AI PROCESSING...</p>
                </div>
              </div>
            )}

            {result && !isLoading && (
              <div className="animate-in fade-in zoom-in duration-500">
                <ResultCard result={result} t={t} lang={lang} base64Image={currentImage} />
                <button onClick={() => setResult(null)} className="w-full mt-8 py-5 bg-emerald-600 text-white rounded-[24px] font-black text-sm uppercase tracking-widest shadow-xl shadow-emerald-100 active:scale-95 transition-all">
                   {t('scan_your_meal')}
                </button>
              </div>
            )}
          </div>
        )}
      </main>

      <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white border-t border-gray-100 p-2 flex justify-around items-center shadow-[0_-10px_40px_rgba(0,0,0,0.05)] z-20 rounded-t-[32px]">
        <button 
          onClick={() => { setView('scan'); setActiveTab('meal'); setResult(null); }} 
          className={`flex-1 flex flex-col items-center gap-1.5 py-3 px-2 rounded-2xl transition-all duration-300 ${isTabActive('scan', 'meal') ? 'bg-emerald-50 text-emerald-600' : 'text-gray-300 hover:text-gray-400'}`}
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
          <span className="text-[10px] font-black uppercase tracking-tight">{t('meal_analyzer')}</span>
        </button>

        <button 
          onClick={() => { setView('scan'); setActiveTab('barcode'); setResult(null); }} 
          className={`flex-1 flex flex-col items-center gap-1.5 py-3 px-2 rounded-2xl transition-all duration-300 ${isTabActive('scan', 'barcode') ? 'bg-emerald-50 text-emerald-600' : 'text-gray-300 hover:text-gray-400'}`}
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z"></path></svg>
          <span className="text-[10px] font-black uppercase tracking-tight">{t('barcode_scan')}</span>
        </button>

        <button 
          onClick={() => setView('goals')} 
          className={`flex-1 flex flex-col items-center gap-1.5 py-3 px-2 rounded-2xl transition-all duration-300 ${isTabActive('goals') ? 'bg-emerald-50 text-emerald-600' : 'text-gray-300 hover:text-gray-400'}`}
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
          <span className="text-[10px] font-black uppercase tracking-tight">{t('my_goals')}</span>
        </button>
      </nav>
    </div>
  );
};

export default App;
