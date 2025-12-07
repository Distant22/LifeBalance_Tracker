import React, { useMemo, useState } from 'react';
import { AreaChart, Area, XAxis, Tooltip, ResponsiveContainer, BarChart, Bar, CartesianGrid } from 'recharts';
import { ExerciseLog, ExpenseLog, FoodLog } from '../types';

interface StatsViewProps {
  foodLogs: FoodLog[];
  exerciseLogs: ExerciseLog[];
  expenseLogs: ExpenseLog[];
}

type TimeFrame = 'MONTH' | 'YEAR';

export const StatsView: React.FC<StatsViewProps> = ({ foodLogs, exerciseLogs, expenseLogs }) => {
  const [timeFrame, setTimeFrame] = useState<TimeFrame>('MONTH');

  // --- Data Aggregation Logic ---
  const chartData = useMemo(() => {
    const dataMap: Record<string, { name: string; expense: number; calories: number; exercise: number }> = {};

    const getKey = (timestamp: number) => {
      const date = new Date(timestamp);
      if (timeFrame === 'MONTH') {
        // Return format "YYYY-MM" but display "MMM"
        return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      } else {
        return `${date.getFullYear()}`;
      }
    };

    const getLabel = (timestamp: number) => {
      const date = new Date(timestamp);
      if (timeFrame === 'MONTH') {
        return date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' }); // e.g., "Nov 23"
      } else {
        return date.getFullYear().toString();
      }
    };

    // 1. Initialize keys based on logs to ensure we span the range
    const allTimestamps = [
        ...expenseLogs.map(l => l.timestamp),
        ...foodLogs.map(l => l.timestamp),
        ...exerciseLogs.map(l => l.timestamp)
    ];

    if (allTimestamps.length === 0) return [];

    const minTime = Math.min(...allTimestamps);
    const maxTime = Math.max(...allTimestamps);
    const startDate = new Date(minTime);
    const endDate = new Date(maxTime);

    // Populate dataMap with 0s for continuity
    const current = new Date(startDate);
    current.setDate(1); // Start of month/year

    while (current <= endDate || (current.getMonth() === endDate.getMonth() && current.getFullYear() === endDate.getFullYear())) {
        const timestamp = current.getTime();
        const key = getKey(timestamp);
        dataMap[key] = {
            name: getLabel(timestamp),
            expense: 0,
            calories: 0,
            exercise: 0
        };
        
        if (timeFrame === 'MONTH') {
            current.setMonth(current.getMonth() + 1);
        } else {
            current.setFullYear(current.getFullYear() + 1);
        }
    }

    // 2. Fill Data
    expenseLogs.forEach(log => {
        const key = getKey(log.timestamp);
        if (dataMap[key]) dataMap[key].expense += log.amount;
    });

    foodLogs.forEach(log => {
        const key = getKey(log.timestamp);
        if (dataMap[key]) dataMap[key].calories += log.calories;
    });

    exerciseLogs.forEach(log => {
        const key = getKey(log.timestamp);
        if (dataMap[key]) dataMap[key].exercise += log.durationMinutes;
    });

    // Convert map to array and sort
    return Object.values(dataMap);

  }, [foodLogs, exerciseLogs, expenseLogs, timeFrame]);

  // Wenqing Palette
  const colorExpense = "#84a59d"; // Sage
  const colorCalories = "#e29578"; // Terracotta
  const colorExercise = "#8d99ae"; // Slate

  const CustomTooltip = ({ active, payload, label, unit }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-stone-100 shadow-lg rounded-xl">
          <p className="font-serif text-stone-600 text-sm mb-1 font-bold">{label}</p>
          <p className="text-stone-500 text-xs">
            <span className="font-bold text-stone-800">{payload[0].value.toLocaleString()}</span> {unit}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="pb-28 pt-6 px-6">
      <div className="flex justify-between items-end mb-8 border-b border-stone-100 pb-4">
        <div>
           <h2 className="text-3xl font-serif font-bold text-stone-800">歷史回顧</h2>
           <p className="text-xs text-stone-400 font-mono mt-1 tracking-widest uppercase">Analytics & Trends</p>
        </div>
        
        {/* Toggle */}
        <div className="bg-stone-100 p-1 rounded-lg flex text-xs font-serif">
          <button
            onClick={() => setTimeFrame('MONTH')}
            className={`px-3 py-1.5 rounded-md transition-all ${timeFrame === 'MONTH' ? 'bg-white shadow-sm text-stone-800 font-bold' : 'text-stone-400'}`}
          >
            月視圖
          </button>
          <button
            onClick={() => setTimeFrame('YEAR')}
            className={`px-3 py-1.5 rounded-md transition-all ${timeFrame === 'YEAR' ? 'bg-white shadow-sm text-stone-800 font-bold' : 'text-stone-400'}`}
          >
            年視圖
          </button>
        </div>
      </div>

      {chartData.length === 0 ? (
          <div className="h-64 flex flex-col items-center justify-center text-stone-300 border-2 border-dashed border-stone-100 rounded-3xl">
              <p className="font-serif">尚未有足夠的數據進行分析</p>
              <p className="text-xs mt-2">請先開始記錄您的生活</p>
          </div>
      ) : (
        <div className="space-y-10 animate-fade-in">
            
            {/* 1. Expense Chart */}
            <div className="bg-white p-6 rounded-[2rem] shadow-[0_4px_20px_rgba(0,0,0,0.02)] border border-stone-50">
                <div className="flex items-center gap-2 mb-6">
                    <div className="w-2 h-6 bg-[#84a59d] rounded-full"></div>
                    <h3 className="text-lg font-serif font-bold text-stone-700">花費趨勢</h3>
                </div>
                <div className="h-48 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={chartData} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                            <defs>
                                <linearGradient id="splitColorExpense" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor={colorExpense} stopOpacity={0.3}/>
                                    <stop offset="95%" stopColor={colorExpense} stopOpacity={0}/>
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#a8a29e', fontSize: 10, fontFamily: 'serif'}} />
                            <Tooltip content={<CustomTooltip unit="$" />} cursor={{ stroke: '#84a59d', strokeWidth: 1, strokeDasharray: '4 4' }} />
                            <Area type="monotone" dataKey="expense" stroke={colorExpense} strokeWidth={3} fill="url(#splitColorExpense)" />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* 2. Calories Chart */}
            <div className="bg-white p-6 rounded-[2rem] shadow-[0_4px_20px_rgba(0,0,0,0.02)] border border-stone-50">
                <div className="flex items-center gap-2 mb-6">
                    <div className="w-2 h-6 bg-[#e29578] rounded-full"></div>
                    <h3 className="text-lg font-serif font-bold text-stone-700">熱量攝取</h3>
                </div>
                <div className="h-48 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={chartData} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                            <defs>
                                <linearGradient id="splitColorCal" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor={colorCalories} stopOpacity={0.3}/>
                                    <stop offset="95%" stopColor={colorCalories} stopOpacity={0}/>
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#a8a29e', fontSize: 10, fontFamily: 'serif'}} />
                            <Tooltip content={<CustomTooltip unit="kcal" />} cursor={{ stroke: '#e29578', strokeWidth: 1, strokeDasharray: '4 4' }} />
                            <Area type="monotone" dataKey="calories" stroke={colorCalories} strokeWidth={3} fill="url(#splitColorCal)" />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* 3. Exercise Chart (Bar) */}
            <div className="bg-white p-6 rounded-[2rem] shadow-[0_4px_20px_rgba(0,0,0,0.02)] border border-stone-50">
                <div className="flex items-center gap-2 mb-6">
                    <div className="w-2 h-6 bg-[#8d99ae] rounded-full"></div>
                    <h3 className="text-lg font-serif font-bold text-stone-700">運動時數</h3>
                </div>
                <div className="h-48 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#a8a29e', fontSize: 10, fontFamily: 'serif'}} />
                            <Tooltip content={<CustomTooltip unit="mins" />} cursor={{ fill: '#f5f5f4' }} />
                            <Bar dataKey="exercise" fill={colorExercise} radius={[4, 4, 0, 0]} barSize={20} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

        </div>
      )}
    </div>
  );
};
