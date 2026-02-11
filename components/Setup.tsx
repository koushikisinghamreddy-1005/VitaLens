
import React, { useState } from 'react';
import { User } from '../types';

interface SetupProps {
  onComplete: (data: Partial<User>) => void;
  t: (k: string) => string;
}

const Setup: React.FC<SetupProps> = ({ onComplete, t }) => {
  const [step, setStep] = useState(1);
  const [data, setData] = useState<Partial<User>>({
    gender: 'Male',
    age: '',
    height: '',
    weight: '',
    activityLevel: 'Lightly Active',
    healthConditions: [],
    goal: 'None',
    allergies: ''
  });

  const next = () => setStep(s => Math.min(s + 1, 5));
  const back = () => setStep(s => Math.max(s - 1, 1));
  
  const toggleCondition = (c: string) => {
    const current = data.healthConditions || [];
    if (current.includes(c)) {
      setData({...data, healthConditions: current.filter(x => x !== c)});
    } else {
      setData({...data, healthConditions: [...current, c]});
    }
  };

  return (
    <div className="min-h-screen bg-emerald-50 flex flex-col items-center justify-center p-6 max-w-md mx-auto">
      <div className="w-full bg-white p-8 rounded-[40px] shadow-2xl border border-emerald-100">
        {/* Progress Bar */}
        <div className="flex justify-between items-center mb-10 px-4 relative">
          <div className="absolute left-4 right-4 h-0.5 bg-gray-100 top-1/2 -translate-y-1/2 z-0"></div>
          <div className={`absolute left-4 right-4 h-0.5 bg-emerald-500 top-1/2 -translate-y-1/2 z-0 transition-all duration-500`} style={{width: `${(step-1)*25}%`}}></div>
          {[1,2,3,4,5].map(i => (
            <div key={i} className={`w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-black z-10 transition-all ${step >= i ? 'bg-emerald-600 text-white shadow-lg' : 'bg-gray-100 text-gray-400'}`}>
              {step > i ? '✓' : i}
            </div>
          ))}
        </div>

        {step === 1 && (
          <div className="space-y-6 animate-in slide-in-from-right-4">
            <h2 className="text-2xl font-black text-gray-800">{t('body_metrics_title')}</h2>
            <p className="text-gray-400 text-sm font-medium">This helps us calculate your BMI and daily needs.</p>
            <div className="space-y-4">
              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2">Gender</label>
                <select className="w-full p-4 bg-gray-50 border-none rounded-2xl font-bold" value={data.gender} onChange={e => setData({...data, gender: e.target.value})}>
                  <option>Male</option><option>Female</option><option>Other</option>
                </select>
              </div>
              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2">Age</label>
                <input type="number" placeholder="e.g., 25" className="w-full p-4 bg-gray-50 border-none rounded-2xl font-bold" value={data.age} onChange={e => setData({...data, age: e.target.value})} />
              </div>
              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2">Height (cm)</label>
                <input type="number" placeholder="e.g., 175" className="w-full p-4 bg-gray-50 border-none rounded-2xl font-bold" value={data.height} onChange={e => setData({...data, height: e.target.value})} />
              </div>
              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2">Weight (kg)</label>
                <input type="number" placeholder="e.g., 70" className="w-full p-4 bg-gray-50 border-none rounded-2xl font-bold" value={data.weight} onChange={e => setData({...data, weight: e.target.value})} />
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6 animate-in slide-in-from-right-4">
            <h2 className="text-2xl font-black text-gray-800">{t('activity_level_title')}</h2>
            <p className="text-gray-400 text-sm font-medium">How active are you on a typical day?</p>
            <div className="space-y-3">
              {['Sedentary', 'Lightly Active', 'Moderately Active', 'Very Active'].map(lvl => (
                <button 
                  key={lvl}
                  onClick={() => setData({...data, activityLevel: lvl})}
                  className={`w-full text-left p-4 rounded-2xl border transition-all flex items-center gap-4 ${data.activityLevel === lvl ? 'border-emerald-500 bg-emerald-50' : 'border-gray-100 hover:bg-gray-50'}`}
                >
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${data.activityLevel === lvl ? 'border-emerald-500 bg-emerald-500' : 'border-gray-300'}`}>
                    {data.activityLevel === lvl && <div className="w-2 h-2 bg-white rounded-full"></div>}
                  </div>
                  <div>
                    <p className={`font-bold text-sm ${data.activityLevel === lvl ? 'text-emerald-900' : 'text-gray-700'}`}>{lvl}</p>
                    <p className="text-[10px] text-gray-400 font-medium">Activity description goes here.</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6 animate-in slide-in-from-right-4">
            <h2 className="text-2xl font-black text-gray-800">{t('health_conditions_title')}</h2>
            <p className="text-gray-400 text-sm font-medium">Select any conditions that apply. This helps us flag problematic ingredients.</p>
            <div className="space-y-3">
              {['Diabetes', 'High Blood Pressure', 'High Cholesterol', 'PCOS', 'Thyroid Issues'].map(c => (
                <label key={c} className="flex items-center gap-4 p-4 bg-gray-50 rounded-2xl cursor-pointer hover:bg-emerald-50 transition-all border border-transparent hover:border-emerald-200">
                  <input type="checkbox" className="w-5 h-5 accent-emerald-600" checked={data.healthConditions?.includes(c)} onChange={() => toggleCondition(c)} />
                  <span className="font-bold text-sm text-gray-700">{c}</span>
                </label>
              ))}
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-6 animate-in slide-in-from-right-4">
            <h2 className="text-2xl font-black text-gray-800">{t('diet_allergies_title')}</h2>
            <p className="text-gray-400 text-sm font-medium">Let us know about your dietary choices.</p>
            <div className="space-y-4">
              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2">Dietary Preference</label>
                <select className="w-full p-4 bg-gray-50 border-none rounded-2xl font-bold" value={data.goal} onChange={e => setData({...data, goal: e.target.value})}>
                  <option>None</option><option>Vegetarian</option><option>Vegan</option><option>Keto</option><option>Paleo</option>
                </select>
              </div>
              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2">Food Allergies</label>
                <textarea 
                  placeholder="e.g., Peanuts, Shellfish, Gluten" 
                  className="w-full p-4 bg-gray-50 border-none rounded-2xl font-bold h-32 resize-none"
                  value={data.allergies}
                  onChange={e => setData({...data, allergies: e.target.value})}
                />
              </div>
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="space-y-8 animate-in zoom-in-95 py-8 text-center">
             <div className="w-24 h-24 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <svg className="w-12 h-12 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>
             </div>
             <h2 className="text-3xl font-black text-gray-800">Ready to Scan!</h2>
             <p className="text-gray-500 font-medium">Your profile is set up. Let's start tracking your health together.</p>
             <button onClick={() => onComplete(data)} className="w-full py-5 bg-emerald-600 text-white rounded-[24px] font-black text-lg shadow-xl shadow-emerald-200 active:scale-95 transition-all">
               {t('finish')}
             </button>
          </div>
        )}

        {step < 5 && (
          <div className="flex gap-4 mt-12 pt-8 border-t border-gray-50">
            <button onClick={back} disabled={step === 1} className={`flex-1 py-4 rounded-2xl font-black text-sm uppercase tracking-widest transition-all ${step === 1 ? 'bg-gray-100 text-gray-300' : 'bg-gray-100 text-gray-600 active:scale-95'}`}>
              {t('back')}
            </button>
            <button onClick={next} className="flex-1 py-4 bg-emerald-600 text-white rounded-2xl font-black text-sm uppercase tracking-widest shadow-lg shadow-emerald-100 active:scale-95 transition-all">
              {t('next')}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Setup;
