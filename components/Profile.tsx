
import React from 'react';
import { User } from '../types';

interface ProfileProps {
  user: User;
  t: (k: string) => string;
  onLogout: () => void;
  setUser: (u: User) => void;
}

const Profile: React.FC<ProfileProps> = ({ user, t, onLogout, setUser }) => {
  const updateStat = (field: keyof User, val: string) => {
    const newUser = { ...user, [field]: val };
    setUser(newUser);
    localStorage.setItem('vitalens_user', JSON.stringify(newUser));
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col items-center">
        <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center text-3xl font-bold mb-4 border-4 border-white shadow-md">
          {user.name[0]}
        </div>
        <h2 className="text-2xl font-bold text-gray-800">{user.name}</h2>
        <p className="text-sm text-gray-400 font-medium">{user.email}</p>
      </div>

      <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 space-y-5">
        <h3 className="font-bold text-gray-400 uppercase text-[10px] tracking-widest">{t('profile')} DATA</h3>
        
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-gray-400 uppercase">{t('weight')}</label>
            <input 
              type="text" placeholder="70kg"
              className="w-full p-3 bg-gray-50 rounded-xl border-none font-bold text-sm"
              value={user.weight || ''}
              onChange={(e) => updateStat('weight', e.target.value)}
            />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-gray-400 uppercase">{t('height')}</label>
            <input 
              type="text" placeholder="175cm"
              className="w-full p-3 bg-gray-50 rounded-xl border-none font-bold text-sm"
              value={user.height || ''}
              onChange={(e) => updateStat('height', e.target.value)}
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-[10px] font-bold text-gray-400 uppercase">{t('goal')}</label>
          <input 
            type="text"
            className="w-full p-3 bg-gray-50 rounded-xl border-none font-bold text-sm"
            value={user.goal || ''}
            onChange={(e) => updateStat('goal', e.target.value)}
          />
        </div>

        <div className="space-y-1">
          <label className="text-[10px] font-bold text-gray-400 uppercase">{t('allergies_label')}</label>
          <input 
            type="text"
            placeholder="e.g. Peanuts, Milk"
            className="w-full p-3 bg-gray-50 rounded-xl border-none font-bold text-sm text-red-600"
            value={user.allergies || ''}
            onChange={(e) => updateStat('allergies', e.target.value)}
          />
        </div>
      </div>

      <button onClick={onLogout} className="w-full py-4 text-red-500 font-bold bg-white rounded-2xl border border-red-100 hover:bg-red-50 transition-colors shadow-sm">
        {t('logout')}
      </button>
    </div>
  );
};

export default Profile;
