import React, { useState, useRef } from 'react';
import { UserGoals, UserProfile } from '../types';
import { IconCamera } from './ui/Icons';

interface GoalsViewProps {
  currentGoals: UserGoals;
  onSave: (goals: UserGoals) => void;
  userProfile: UserProfile;
  onUpdateProfile: (profile: UserProfile) => void;
}

export const GoalsView: React.FC<GoalsViewProps> = ({ currentGoals, onSave, userProfile, onUpdateProfile }) => {
  const [goalForm, setGoalForm] = useState<UserGoals>(currentGoals);
  const [profileForm, setProfileForm] = useState<UserProfile>(userProfile);
  
  const bannerInputRef = useRef<HTMLInputElement>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  const handleGoalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(goalForm);
    alert("目標設定已更新！");
  };
  
  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile(profileForm);
    alert("個人資料已更新！");
  }

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, field: 'avatarUrl' | 'bannerUrl') => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfileForm(prev => ({ ...prev, [field]: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="pb-28 px-6 pt-6">
      <h2 className="text-3xl font-serif font-bold mb-8 text-stone-800 border-l-4 border-[#e29578] pl-4">設定與目標</h2>
      
      {/* --- Profile Settings --- */}
      <section className="mb-10 animate-fade-in">
        <h3 className="text-sm font-bold text-stone-400 tracking-widest uppercase mb-4">Personal Profile</h3>
        <form onSubmit={handleProfileSubmit} className="bg-white p-6 rounded-3xl shadow-sm border border-stone-100 space-y-6">
           <div className="space-y-4">
              {/* Banner Upload */}
              <div>
                <label className="block text-xs font-serif text-stone-500 mb-2">封面照片 (Banner)</label>
                <div 
                  onClick={() => bannerInputRef.current?.click()}
                  className="h-32 w-full rounded-2xl bg-stone-100 overflow-hidden cursor-pointer relative group border-2 border-dashed border-stone-200 hover:border-stone-400 transition-all"
                >
                  {profileForm.bannerUrl ? (
                    <img src={profileForm.bannerUrl} className="w-full h-full object-cover opacity-80 group-hover:opacity-60 transition-opacity" alt="Banner" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-stone-400">點擊上傳</div>
                  )}
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                     <IconCamera className="text-stone-600 w-8 h-8" />
                  </div>
                </div>
                <input ref={bannerInputRef} type="file" accept="image/*" className="hidden" onChange={e => handleImageUpload(e, 'bannerUrl')} />
              </div>

              {/* Avatar & Name */}
              <div className="flex gap-4 items-center">
                 <div 
                    onClick={() => avatarInputRef.current?.click()}
                    className="w-20 h-20 rounded-full bg-stone-200 flex-shrink-0 cursor-pointer overflow-hidden border-2 border-dashed border-stone-300 hover:border-stone-500 relative group"
                 >
                    {profileForm.avatarUrl ? (
                      <img src={profileForm.avatarUrl} className="w-full h-full object-cover" alt="Avatar" />
                    ) : (
                      <div className="flex items-center justify-center w-full h-full text-stone-400 text-xs">Avatar</div>
                    )}
                    <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                       <IconCamera className="text-white w-5 h-5" />
                    </div>
                 </div>
                 <input ref={avatarInputRef} type="file" accept="image/*" className="hidden" onChange={e => handleImageUpload(e, 'avatarUrl')} />
                 
                 <div className="flex-1">
                   <label className="block text-xs font-serif text-stone-500 mb-1">顯示名稱</label>
                   <input 
                      type="text" 
                      value={profileForm.name} 
                      onChange={e => setProfileForm({...profileForm, name: e.target.value})} 
                      className="w-full bg-stone-50 border-b border-stone-200 px-2 py-2 focus:outline-none focus:border-stone-500 transition-colors font-serif text-stone-800"
                   />
                 </div>
              </div>
           </div>
           <button type="submit" className="w-full bg-[#84a59d] hover:bg-[#6b8c85] text-white font-serif py-3 rounded-xl transition-colors shadow-sm">
             更新個人資料
           </button>
        </form>
      </section>

      {/* --- Goals Settings --- */}
      <section className="animate-fade-in delay-100">
        <h3 className="text-sm font-bold text-stone-400 tracking-widest uppercase mb-4">Goals & Limits</h3>
        <form onSubmit={handleGoalSubmit} className="bg-white p-6 rounded-3xl shadow-sm border border-stone-100 space-y-8">
          
          {/* Money Section */}
          <div className="relative">
            <h4 className="text-[#84a59d] font-bold font-serif mb-4 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#84a59d]"></span> 財務目標
            </h4>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-stone-500 mb-1">每週預算 ($)</label>
                <input type="number" value={goalForm.weeklyBudget} onChange={e => setGoalForm({...goalForm, weeklyBudget: Number(e.target.value)})} className="w-full p-3 bg-stone-50 rounded-xl border-none focus:ring-1 focus:ring-[#84a59d] text-stone-700" />
              </div>
              <div>
                <label className="block text-xs text-stone-500 mb-1">每月預算 ($)</label>
                <input type="number" value={goalForm.monthlyBudget} onChange={e => setGoalForm({...goalForm, monthlyBudget: Number(e.target.value)})} className="w-full p-3 bg-stone-50 rounded-xl border-none focus:ring-1 focus:ring-[#84a59d] text-stone-700" />
              </div>
            </div>
          </div>

          {/* Health Section */}
          <div>
             <h4 className="text-[#e29578] font-bold font-serif mb-4 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#e29578]"></span> 飲食目標 (每日)
            </h4>
            <div className="space-y-4">
               <div>
                <label className="block text-xs text-stone-500 mb-1">目標熱量 (kcal)</label>
                <input type="number" value={goalForm.dailyCalories} onChange={e => setGoalForm({...goalForm, dailyCalories: Number(e.target.value)})} className="w-full p-3 bg-stone-50 rounded-xl border-none focus:ring-1 focus:ring-[#e29578] text-stone-700" />
              </div>
               <div className="grid grid-cols-2 gap-4">
                 <div>
                  <label className="block text-xs text-stone-500 mb-1">目標蛋白質 (g)</label>
                  <input type="number" value={goalForm.dailyProtein} onChange={e => setGoalForm({...goalForm, dailyProtein: Number(e.target.value)})} className="w-full p-3 bg-stone-50 rounded-xl border-none focus:ring-1 focus:ring-[#e29578] text-stone-700" />
                </div>
                <div>
                  <label className="block text-xs text-stone-500 mb-1">目標脂肪 (g)</label>
                  <input type="number" value={goalForm.dailyFat} onChange={e => setGoalForm({...goalForm, dailyFat: Number(e.target.value)})} className="w-full p-3 bg-stone-50 rounded-xl border-none focus:ring-1 focus:ring-[#e29578] text-stone-700" />
                </div>
               </div>
            </div>
          </div>

          {/* Exercise Section */}
          <div>
            <h4 className="text-[#8d99ae] font-bold font-serif mb-4 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#8d99ae]"></span> 運動目標
            </h4>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-stone-500 mb-1">每週 (mins)</label>
                <input type="number" value={goalForm.weeklyExerciseMinutes} onChange={e => setGoalForm({...goalForm, weeklyExerciseMinutes: Number(e.target.value)})} className="w-full p-3 bg-stone-50 rounded-xl border-none focus:ring-1 focus:ring-[#8d99ae] text-stone-700" />
              </div>
              <div>
                <label className="block text-xs text-stone-500 mb-1">每月 (mins)</label>
                <input type="number" value={goalForm.monthlyExerciseMinutes} onChange={e => setGoalForm({...goalForm, monthlyExerciseMinutes: Number(e.target.value)})} className="w-full p-3 bg-stone-50 rounded-xl border-none focus:ring-1 focus:ring-[#8d99ae] text-stone-700" />
              </div>
            </div>
          </div>

          <button type="submit" className="w-full bg-stone-800 text-white font-serif py-4 rounded-xl hover:bg-black transition-colors shadow-lg">
            儲存目標設定
          </button>
        </form>
      </section>
    </div>
  );
};
