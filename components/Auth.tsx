
import React, { useState } from 'react';
import { User, Language } from '../types';

interface AuthProps {
  onAuth: (u: User) => void;
  t: (k: string) => string;
  lang: Language;
  setLang: (l: Language) => void;
}

const Auth: React.FC<AuthProps> = ({ onAuth, t, lang, setLang }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({ 
    name: '', 
    email: '', 
    password: '',
    goal: 'Clean Eating', 
    allergies: '' 
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Simulate authentication
    onAuth({ 
      name: formData.name || formData.email.split('@')[0], 
      email: formData.email,
      goal: formData.goal,
      allergies: formData.allergies,
      isSetupComplete: false
    });
  };

  const handleGoogleLogin = () => {
    onAuth({ 
      name: 'Google User', 
      email: 'user@gmail.com',
      isSetupComplete: false
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6 max-w-md mx-auto relative overflow-hidden">
      {/* Background Decorative Element */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[30%] bg-emerald-100/50 rounded-full blur-3xl -z-10"></div>
      <div className="absolute bottom-[-5%] right-[-5%] w-[40%] h-[25%] bg-emerald-50 rounded-full blur-3xl -z-10"></div>

      <div className="text-center mb-10 space-y-2 animate-in fade-in slide-in-from-top-4 duration-700">
        <div className="w-20 h-20 bg-emerald-600 text-white rounded-[32px] flex items-center justify-center text-4xl font-black mx-auto shadow-2xl shadow-emerald-200 mb-6">
          V
        </div>
        <h1 className="text-3xl font-black text-gray-900 tracking-tight">{t('welcome_title')}</h1>
        <p className="text-gray-400 font-medium text-sm">{t('welcome_subtitle')}</p>
      </div>
      
      <div className="bg-white w-full p-8 rounded-[40px] shadow-2xl shadow-emerald-100/30 border border-gray-100 animate-in zoom-in-95 duration-500">
        <h2 className="text-xl font-black text-gray-800 mb-6 text-center uppercase tracking-widest">
          {isLogin ? 'Welcome Back' : 'Create Account'}
        </h2>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div>
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1.5 ml-1">Full Name</label>
              <input 
                type="text" required 
                placeholder="John Doe"
                className="w-full p-4 bg-gray-50 border border-transparent rounded-2xl focus:bg-white focus:border-emerald-500 outline-none transition-all font-bold text-sm"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
              />
            </div>
          )}
          <div>
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1.5 ml-1">Email Address</label>
            <input 
              type="email" required 
              placeholder="name@example.com"
              className="w-full p-4 bg-gray-50 border border-transparent rounded-2xl focus:bg-white focus:border-emerald-500 outline-none transition-all font-bold text-sm"
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
            />
          </div>
          <div>
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1.5 ml-1">Password</label>
            <input 
              type="password" required 
              placeholder="••••••••"
              className="w-full p-4 bg-gray-50 border border-transparent rounded-2xl focus:bg-white focus:border-emerald-500 outline-none transition-all font-bold text-sm"
              value={formData.password}
              onChange={(e) => setFormData({...formData, password: e.target.value})}
            />
          </div>
          
          <button type="submit" className="w-full py-4 bg-emerald-600 text-white rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl shadow-emerald-100 active:scale-95 transition-all mt-4">
            {isLogin ? 'Sign In' : 'Get Started'}
          </button>
        </form>

        <div className="mt-8 relative text-center">
          <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-100"></div></div>
          <span className="relative bg-white px-4 text-[10px] font-black text-gray-300 uppercase tracking-widest">or</span>
        </div>

        <button 
          onClick={handleGoogleLogin}
          className="w-full flex items-center justify-center gap-3 py-4 border border-gray-100 rounded-2xl font-bold text-gray-700 hover:bg-gray-50 active:scale-95 transition-all shadow-sm mt-6"
        >
          <img src="https://www.gstatic.com/images/branding/product/1x/gsa_512dp.png" className="w-6 h-6" alt="Google" />
          {t('login_with_google')}
        </button>

        <div className="mt-8 text-center">
          <button onClick={() => setIsLogin(!isLogin)} className="text-emerald-600 text-xs font-black uppercase tracking-widest hover:text-emerald-700">
            {isLogin ? 'Need an account? Sign Up' : 'Have an account? Login'}
          </button>
        </div>

        <div className="mt-10 pt-6 border-t border-gray-50 flex flex-wrap justify-center gap-3">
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

export default Auth;
