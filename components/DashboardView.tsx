import React, { useMemo, useState } from 'react';
import { PieChart, Pie, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { ExerciseLog, ExpenseLog, FoodLog, UserGoals, ExpenseCategory, UserProfile } from '../types';

interface DashboardProps {
  foodLogs: FoodLog[];
  exerciseLogs: ExerciseLog[];
  expenseLogs: ExpenseLog[];
  goals: UserGoals;
  userProfile: UserProfile;
}

const formatCurrency = (val: number) => `$${val.toLocaleString()}`;

export const DashboardView: React.FC<DashboardProps> = ({ foodLogs, exerciseLogs, expenseLogs, goals, userProfile }) => {
  const [viewMode, setViewMode] = useState<'WEEK' | 'MONTH'>('WEEK');

  // --- Helper to filter logs by date range ---
  const filteredData = useMemo(() => {
    const now = new Date();
    const startOfPeriod = new Date();
    if (viewMode === 'WEEK') {
      const day = now.getDay();
      const diff = now.getDate() - day + (day === 0 ? -6 : 1); // Monday start
      startOfPeriod.setDate(diff);
      startOfPeriod.setHours(0,0,0,0);
    } else {
      startOfPeriod.setDate(1); // 1st of month
      startOfPeriod.setHours(0,0,0,0);
    }

    const filterFn = (log: { timestamp: number }) => log.timestamp >= startOfPeriod.getTime();

    return {
      food: foodLogs.filter(filterFn),
      exercise: exerciseLogs.filter(filterFn),
      expense: expenseLogs.filter(filterFn)
    };
  }, [viewMode, foodLogs, exerciseLogs, expenseLogs]);

  // --- Calculations ---
  const totals = useMemo(() => {
    const expenses = filteredData.expense.reduce((sum, item) => sum + item.amount, 0);
    const calories = filteredData.food.reduce((sum, item) => sum + item.calories, 0);
    const protein = filteredData.food.reduce((sum, item) => sum + item.protein, 0);
    const fat = filteredData.food.reduce((sum, item) => sum + item.fat, 0);
    const exerciseMins = filteredData.exercise.reduce((sum, item) => sum + item.durationMinutes, 0);

    return { expenses, calories, protein, fat, exerciseMins };
  }, [filteredData]);

  // --- Targets Logic ---
  const targets = useMemo(() => {
    const daysInPeriod = viewMode === 'WEEK' ? 7 : 30;
    return {
      expense: viewMode === 'WEEK' ? goals.weeklyBudget : goals.monthlyBudget,
      calories: goals.dailyCalories * daysInPeriod,
      exercise: viewMode === 'WEEK' ? goals.weeklyExerciseMinutes : goals.monthlyExerciseMinutes
    };
  }, [viewMode, goals]);

  // --- Chart Data ---
  const expenseByCategory = useMemo(() => {
    const map: Record<string, number> = {};
    Object.values(ExpenseCategory).forEach(c => map[c] = 0);
    filteredData.expense.forEach(e => {
      map[e.category] = (map[e.category] || 0) + e.amount;
    });
    return Object.keys(map).map(k => ({ name: k, value: map[k] })).filter(i => i.value > 0);
  }, [filteredData.expense]);

  // Wenqing Palette: Sage, Slate, Sand, Terracotta, Lavender
  const COLORS = ['#84a59d', '#8d99ae', '#f6bd60', '#e29578', '#b5838d'];

  const defaultBanner = "https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?q=80&w=1000&auto=format&fit=crop"; 
  const defaultAvatar = "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop";

  return (
    <div className="pb-28">
      {/* --- Banner & Profile Section --- */}
      <div className="relative mb-16">
        <div className="h-48 w-full overflow-hidden">
           <img 
            src={userProfile.bannerUrl || defaultBanner} 
            alt="Banner" 
            className="w-full h-full object-cover opacity-90 grayscale-[20%]"
           />
           <div className="absolute inset-0 bg-gradient-to-b from-transparent to-[#fdfcf8]/90"></div>
        </div>
        
        <div className="absolute -bottom-12 left-6 flex items-end space-x-4">
           <div className="relative">
             <img 
               src={userProfile.avatarUrl || defaultAvatar} 
               alt="Avatar" 
               className="w-24 h-24 rounded-full border-[5px] border-[#fdfcf8] shadow-lg object-cover"
             />
           </div>
           <div className="mb-2">
             <h1 className="text-2xl font-serif font-bold text-stone-800 tracking-wide">{userProfile.name}</h1>
             <p className="text-xs text-stone-500 font-mono tracking-widest uppercase">
                {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
             </p>
           </div>
        </div>
      </div>

      <div className="px-6 space-y-8">
        
        {/* Toggle Switch */}
        <div className="flex justify-end">
          <div className="bg-stone-100 p-1 rounded-full inline-flex relative shadow-inner">
             {/* Slider Background */}
            <div className={`absolute top-1 bottom-1 w-[calc(50%-4px)] bg-white rounded-full shadow-sm transition-all duration-300 ${viewMode === 'WEEK' ? 'left-1' : 'left-[calc(50%+2px)]'}`}></div>
            
            <button
              onClick={() => setViewMode('WEEK')}
              className={`relative z-10 px-4 py-1.5 text-xs font-serif tracking-widest rounded-full transition-colors ${viewMode === 'WEEK' ? 'text-stone-800 font-bold' : 'text-stone-400'}`}
            >
              本週
            </button>
            <button
              onClick={() => setViewMode('MONTH')}
              className={`relative z-10 px-4 py-1.5 text-xs font-serif tracking-widest rounded-full transition-colors ${viewMode === 'MONTH' ? 'text-stone-800 font-bold' : 'text-stone-400'}`}
            >
              本月
            </button>
          </div>
        </div>

        {/* --- Card: Finance --- */}
        <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-stone-100 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
             <svg width="80" height="80" viewBox="0 0 24 24" fill="currentColor"><path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/></svg>
          </div>
          <h3 className="text-stone-400 text-xs tracking-[0.2em] font-bold uppercase mb-4">Finance</h3>
          <div className="flex items-baseline gap-2 mb-2">
            <span className="text-3xl font-serif text-stone-700">{formatCurrency(totals.expenses)}</span>
            <span className="text-xs text-stone-400">/ {formatCurrency(targets.expense)}</span>
          </div>
          
          <div className="w-full bg-stone-100 h-1.5 rounded-full overflow-hidden">
            <div 
              className={`h-full rounded-full transition-all duration-1000 ${totals.expenses > targets.expense ? 'bg-[#e29578]' : 'bg-[#84a59d]'}`} 
              style={{ width: `${Math.min((totals.expenses / targets.expense) * 100, 100)}%` }}
            />
          </div>
          
          <div className="mt-6 pt-4 border-t border-dashed border-stone-200">
             <p className="text-stone-500 text-sm font-serif mb-2">花費分佈</p>
             <div className="h-32 w-full">
              {expenseByCategory.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={expenseByCategory}
                      innerRadius={30}
                      outerRadius={50}
                      paddingAngle={4}
                      dataKey="value"
                      stroke="none"
                    >
                      {expenseByCategory.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      formatter={(value: number) => formatCurrency(value)}
                      contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #f0f0f0', fontFamily: 'serif' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-full text-xs text-stone-300 italic">記錄一筆開銷來查看分佈</div>
              )}
             </div>
          </div>
        </div>

        {/* --- Card: Health & Diet --- */}
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2 bg-[#f4f1ea] p-6 rounded-[2rem] relative overflow-hidden">
            <h3 className="text-stone-500 text-xs tracking-[0.2em] font-bold uppercase mb-2">Calories</h3>
            <div className="flex justify-between items-end">
               <div>
                  <span className="text-3xl font-serif text-[#e29578]">{totals.calories.toLocaleString()}</span>
                  <span className="text-[10px] text-stone-500 ml-1">kcal</span>
               </div>
               <div className="text-right">
                  <div className="text-[10px] text-stone-400 mb-1">Target</div>
                  <div className="text-sm text-stone-600 font-medium">{targets.calories.toLocaleString()}</div>
               </div>
            </div>
             <div className="mt-4 flex gap-2">
                <div className="flex-1 bg-white/50 p-2 rounded-xl text-center">
                   <div className="text-[10px] text-stone-400">Protein</div>
                   <div className="font-serif text-stone-700">{totals.protein}g</div>
                </div>
                <div className="flex-1 bg-white/50 p-2 rounded-xl text-center">
                   <div className="text-[10px] text-stone-400">Fat</div>
                   <div className="font-serif text-stone-700">{totals.fat}g</div>
                </div>
             </div>
          </div>

          <div className="col-span-2 bg-stone-800 text-[#fdfcf8] p-6 rounded-[2rem] relative overflow-hidden flex items-center justify-between">
            <div>
              <h3 className="text-stone-400 text-xs tracking-[0.2em] font-bold uppercase mb-1">Exercise</h3>
              <div className="flex items-baseline gap-1">
                 <span className="text-4xl font-serif">{totals.exerciseMins}</span>
                 <span className="text-xs text-stone-400">min</span>
              </div>
              <p className="text-[10px] text-stone-500 mt-1">Goal: {targets.exercise} mins</p>
            </div>
            <div className="h-16 w-16 relative">
               <svg className="w-full h-full transform -rotate-90">
                 <circle cx="32" cy="32" r="28" stroke="#44403c" strokeWidth="4" fill="none" />
                 <circle 
                  cx="32" cy="32" r="28" 
                  stroke="#84a59d" 
                  strokeWidth="4" 
                  fill="none" 
                  strokeDasharray={175} 
                  strokeDashoffset={175 - (Math.min(totals.exerciseMins / targets.exercise, 1) * 175)} 
                  className="transition-all duration-1000 ease-out"
                />
               </svg>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
