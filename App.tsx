import React, { useState, useEffect } from 'react';
import { TrackView } from './components/TrackView';
import { DashboardView } from './components/DashboardView';
import { GoalsView } from './components/GoalsView';
import { StatsView } from './components/StatsView';
import { MemoView } from './components/MemoView';
import { IconTarget, IconPlus, IconTrendingUp, IconChart, IconMemo } from './components/ui/Icons';
import { ExerciseLog, ExpenseLog, FoodLog, MemoItem, Tab, UserGoals, UserProfile } from './types';

// Default Goals
const DEFAULT_GOALS: UserGoals = {
  monthlyBudget: 30000,
  weeklyBudget: 7000,
  monthlyExerciseMinutes: 600, 
  weeklyExerciseMinutes: 150,
  dailyCalories: 2000,
  dailyProtein: 120,
  dailyFat: 60,
};

const DEFAULT_PROFILE: UserProfile = {
  name: '生活旅人',
  // No default images, will handle in UI
};

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>(Tab.DASHBOARD);
  
  // -- State Persistence --
  const [foodLogs, setFoodLogs] = useState<FoodLog[]>(() => {
    const saved = localStorage.getItem('foodLogs');
    return saved ? JSON.parse(saved) : [];
  });

  const [exerciseLogs, setExerciseLogs] = useState<ExerciseLog[]>(() => {
    const saved = localStorage.getItem('exerciseLogs');
    return saved ? JSON.parse(saved) : [];
  });

  const [expenseLogs, setExpenseLogs] = useState<ExpenseLog[]>(() => {
    const saved = localStorage.getItem('expenseLogs');
    return saved ? JSON.parse(saved) : [];
  });

  const [memos, setMemos] = useState<MemoItem[]>(() => {
    const saved = localStorage.getItem('memos');
    return saved ? JSON.parse(saved) : [];
  });

  const [goals, setGoals] = useState<UserGoals>(() => {
    const saved = localStorage.getItem('userGoals');
    return saved ? JSON.parse(saved) : DEFAULT_GOALS;
  });

  const [userProfile, setUserProfile] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('userProfile');
    return saved ? JSON.parse(saved) : DEFAULT_PROFILE;
  });

  // Save to LocalStorage effects
  useEffect(() => localStorage.setItem('foodLogs', JSON.stringify(foodLogs)), [foodLogs]);
  useEffect(() => localStorage.setItem('exerciseLogs', JSON.stringify(exerciseLogs)), [exerciseLogs]);
  useEffect(() => localStorage.setItem('expenseLogs', JSON.stringify(expenseLogs)), [expenseLogs]);
  useEffect(() => localStorage.setItem('memos', JSON.stringify(memos)), [memos]);
  useEffect(() => localStorage.setItem('userGoals', JSON.stringify(goals)), [goals]);
  useEffect(() => localStorage.setItem('userProfile', JSON.stringify(userProfile)), [userProfile]);

  // -- Handlers --
  const handleAddFood = (log: FoodLog) => setFoodLogs(prev => [log, ...prev]);
  const handleAddExercise = (log: ExerciseLog) => setExerciseLogs(prev => [log, ...prev]);
  const handleAddExpense = (log: ExpenseLog) => setExpenseLogs(prev => [log, ...prev]);
  const handleUpdateGoals = (newGoals: UserGoals) => setGoals(newGoals);
  const handleUpdateProfile = (newProfile: UserProfile) => setUserProfile(newProfile);

  // Memo Handlers
  const handleAddMemo = (text: string) => {
    const newMemo: MemoItem = {
      id: Date.now().toString(),
      text,
      completed: false,
      timestamp: Date.now(),
    };
    setMemos(prev => [newMemo, ...prev]);
  };
  const handleToggleMemo = (id: string) => {
    setMemos(prev => prev.map(m => m.id === id ? { ...m, completed: !m.completed } : m));
  };
  const handleDeleteMemo = (id: string) => {
    setMemos(prev => prev.filter(m => m.id !== id));
  };

  return (
    <div className="min-h-screen max-w-lg mx-auto bg-[#fdfcf8] flex flex-col relative shadow-[0_0_40px_rgba(0,0,0,0.05)] border-x border-[#f0ebe5]">
      
      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto no-scrollbar">
        {activeTab === Tab.DASHBOARD && (
          <DashboardView 
            foodLogs={foodLogs} 
            exerciseLogs={exerciseLogs} 
            expenseLogs={expenseLogs}
            goals={goals}
            userProfile={userProfile}
          />
        )}
        {activeTab === Tab.TRACK && (
          <TrackView 
            onAddFood={handleAddFood}
            onAddExercise={handleAddExercise}
            onAddExpense={handleAddExpense}
          />
        )}
        {activeTab === Tab.STATS && (
          <StatsView 
            foodLogs={foodLogs} 
            exerciseLogs={exerciseLogs} 
            expenseLogs={expenseLogs}
          />
        )}
        {activeTab === Tab.MEMO && (
          <MemoView 
            memos={memos}
            onAdd={handleAddMemo}
            onToggle={handleToggleMemo}
            onDelete={handleDeleteMemo}
          />
        )}
        {activeTab === Tab.GOALS && (
          <GoalsView 
            currentGoals={goals}
            onSave={handleUpdateGoals}
            userProfile={userProfile}
            onUpdateProfile={handleUpdateProfile}
          />
        )}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 max-w-lg w-full bg-white/95 backdrop-blur-md border-t border-stone-100 py-3 px-4 z-20">
        <div className="grid grid-cols-5 items-end">
          
          <button
            onClick={() => setActiveTab(Tab.DASHBOARD)}
            className={`flex flex-col items-center gap-1 transition-all duration-300 pb-1 ${activeTab === Tab.DASHBOARD ? 'text-stone-800 -translate-y-1' : 'text-stone-300 hover:text-stone-500'}`}
          >
            <IconTrendingUp className="w-5 h-5" />
            <span className="text-[10px] font-medium tracking-widest scale-90">生活</span>
          </button>

          <button
            onClick={() => setActiveTab(Tab.STATS)}
            className={`flex flex-col items-center gap-1 transition-all duration-300 pb-1 ${activeTab === Tab.STATS ? 'text-stone-800 -translate-y-1' : 'text-stone-300 hover:text-stone-500'}`}
          >
            <IconChart className="w-5 h-5" />
            <span className="text-[10px] font-medium tracking-widest scale-90">統計</span>
          </button>

          {/* Center Plus Button */}
          <div className="flex justify-center relative">
            <button
              onClick={() => setActiveTab(Tab.TRACK)}
              className={`bg-stone-800 text-[#fdfcf8] rounded-full p-4 shadow-[0_8px_20px_rgba(60,60,60,0.25)] hover:scale-105 transition-all duration-300 hover:bg-[#57534e] absolute -bottom-1`}
            >
              <IconPlus className="w-6 h-6" />
            </button>
          </div>

          <button
            onClick={() => setActiveTab(Tab.MEMO)}
            className={`flex flex-col items-center gap-1 transition-all duration-300 pb-1 ${activeTab === Tab.MEMO ? 'text-stone-800 -translate-y-1' : 'text-stone-300 hover:text-stone-500'}`}
          >
            <IconMemo className="w-5 h-5" />
            <span className="text-[10px] font-medium tracking-widest scale-90">備忘</span>
          </button>

          <button
            onClick={() => setActiveTab(Tab.GOALS)}
            className={`flex flex-col items-center gap-1 transition-all duration-300 pb-1 ${activeTab === Tab.GOALS ? 'text-stone-800 -translate-y-1' : 'text-stone-300 hover:text-stone-500'}`}
          >
            <IconTarget className="w-5 h-5" />
            <span className="text-[10px] font-medium tracking-widest scale-90">設定</span>
          </button>

        </div>
      </nav>
    </div>
  );
};

export default App;
