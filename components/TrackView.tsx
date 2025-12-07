import React, { useState, useRef } from 'react';
import { ExerciseLog, ExerciseType, ExpenseCategory, ExpenseLog, FoodLog, FoodAnalysisResult } from '../types';
import { analyzeFoodImage } from '../services/geminiService';
import { IconCamera, IconDumbbell, IconUtensils, IconWallet } from './ui/Icons';

interface TrackViewProps {
  onAddFood: (log: FoodLog) => void;
  onAddExercise: (log: ExerciseLog) => void;
  onAddExpense: (log: ExpenseLog) => void;
}

type SubTab = 'FOOD' | 'EXERCISE' | 'EXPENSE';

export const TrackView: React.FC<TrackViewProps> = ({ onAddFood, onAddExercise, onAddExpense }) => {
  const [activeTab, setActiveTab] = useState<SubTab>('FOOD');

  // Food State
  const [foodImage, setFoodImage] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [foodForm, setFoodForm] = useState({ name: '', calories: '', protein: '', fat: '' });
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Exercise State
  const [exerciseType, setExerciseType] = useState<ExerciseType>(ExerciseType.GYM);
  const [duration, setDuration] = useState('');

  // Expense State
  const [expenseCategory, setExpenseCategory] = useState<ExpenseCategory>(ExpenseCategory.FOOD);
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');

  // --- Logic remains same, only styling updates below ---

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64 = reader.result as string;
        setFoodImage(base64);
        setAnalyzing(true);
        try {
          const result = await analyzeFoodImage(base64);
          setFoodForm({
            name: result.foodName,
            calories: result.calories.toString(),
            protein: result.protein.toString(),
            fat: result.fat.toString(),
          });
        } catch (error) {
          alert('AI Analysis failed. Please enter manually.');
        } finally {
          setAnalyzing(false);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const submitFood = (e: React.FormEvent) => {
    e.preventDefault();
    onAddFood({
      id: Date.now().toString(),
      date: new Date().toISOString(),
      timestamp: Date.now(),
      name: foodForm.name || 'Unknown Food',
      calories: Number(foodForm.calories),
      protein: Number(foodForm.protein),
      fat: Number(foodForm.fat),
      imageUrl: foodImage || undefined,
      isAiGenerated: !!foodImage,
    });
    setFoodForm({ name: '', calories: '', protein: '', fat: '' });
    setFoodImage(null);
    alert('飲食紀錄已儲存！');
  };

  const submitExercise = (e: React.FormEvent) => {
    e.preventDefault();
    onAddExercise({
      id: Date.now().toString(),
      date: new Date().toISOString(),
      timestamp: Date.now(),
      type: exerciseType,
      durationMinutes: Number(duration),
    });
    setDuration('');
    alert('運動紀錄已儲存！');
  };

  const submitExpense = (e: React.FormEvent) => {
    e.preventDefault();
    onAddExpense({
      id: Date.now().toString(),
      date: new Date().toISOString(),
      timestamp: Date.now(),
      category: expenseCategory,
      amount: Number(amount),
      note,
    });
    setAmount('');
    setNote('');
    alert('記帳紀錄已儲存！');
  };

  return (
    <div className="pb-28 pt-6 px-6">
      <h2 className="text-3xl font-serif font-bold mb-8 text-stone-800 border-l-4 border-[#84a59d] pl-4">新增紀錄</h2>
      
      {/* Sub-tabs - Wenqing Style: Tabs look like bookmarks or minimal pills */}
      <div className="flex mb-8 bg-stone-100 p-1.5 rounded-2xl">
        <button
          onClick={() => setActiveTab('FOOD')}
          className={`flex-1 py-3 rounded-xl flex items-center justify-center gap-2 transition-all duration-300 ${activeTab === 'FOOD' ? 'bg-white text-[#e29578] shadow-sm' : 'text-stone-400 hover:text-stone-600'}`}
        >
          <IconUtensils className="w-4 h-4" />
          <span className="text-xs font-serif font-bold tracking-widest">飲食</span>
        </button>
        <button
          onClick={() => setActiveTab('EXERCISE')}
          className={`flex-1 py-3 rounded-xl flex items-center justify-center gap-2 transition-all duration-300 ${activeTab === 'EXERCISE' ? 'bg-white text-[#8d99ae] shadow-sm' : 'text-stone-400 hover:text-stone-600'}`}
        >
          <IconDumbbell className="w-4 h-4" />
          <span className="text-xs font-serif font-bold tracking-widest">運動</span>
        </button>
        <button
          onClick={() => setActiveTab('EXPENSE')}
          className={`flex-1 py-3 rounded-xl flex items-center justify-center gap-2 transition-all duration-300 ${activeTab === 'EXPENSE' ? 'bg-white text-[#84a59d] shadow-sm' : 'text-stone-400 hover:text-stone-600'}`}
        >
          <IconWallet className="w-4 h-4" />
          <span className="text-xs font-serif font-bold tracking-widest">記帳</span>
        </button>
      </div>

      <div className="animate-fade-in">
        {activeTab === 'FOOD' && (
          <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-stone-100 relative overflow-hidden">
            {/* Decorative background element */}
            <div className="absolute top-0 right-0 w-24 h-24 bg-[#e29578]/5 rounded-bl-[2rem]"></div>

            <div className="mb-8 text-center relative z-10">
              <input
                type="file"
                accept="image/*"
                className="hidden"
                ref={fileInputRef}
                onChange={handleImageUpload}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-8 border-2 border-dashed border-[#e29578]/30 rounded-2xl bg-[#e29578]/5 text-[#e29578] font-serif hover:bg-[#e29578]/10 transition-colors flex flex-col items-center gap-3"
              >
                <div className="p-3 bg-white rounded-full shadow-sm">
                   <IconCamera className="w-6 h-6" />
                </div>
                <span className="tracking-widest text-sm">{analyzing ? 'AI 正在品味您的美食...' : '上傳食物照片 (AI 分析)'}</span>
              </button>
              {foodImage && (
                <div className="mt-6 relative rounded-2xl overflow-hidden h-56 w-full shadow-md">
                  <img src={foodImage} alt="Preview" className="w-full h-full object-cover" />
                  {analyzing && <div className="absolute inset-0 bg-stone-900/20 backdrop-blur-sm flex items-center justify-center text-white font-serif tracking-widest">Analyzing...</div>}
                </div>
              )}
            </div>

            <form onSubmit={submitFood} className="space-y-6 relative z-10">
              <div>
                <label className="block text-xs font-serif text-stone-400 mb-1 uppercase tracking-wider">Food Name</label>
                <input required type="text" value={foodForm.name} onChange={e => setFoodForm({...foodForm, name: e.target.value})} className="w-full p-4 bg-stone-50 rounded-xl border-none text-stone-700 font-serif placeholder:text-stone-300 focus:ring-1 focus:ring-[#e29578]" placeholder="e.g. Avocado Toast" />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-stone-50 p-3 rounded-xl text-center">
                  <label className="block text-[10px] text-stone-400 mb-1">CALORIES</label>
                  <input required type="number" value={foodForm.calories} onChange={e => setFoodForm({...foodForm, calories: e.target.value})} className="w-full bg-transparent text-center font-bold text-stone-700 border-none p-0 focus:ring-0" placeholder="0" />
                </div>
                <div className="bg-stone-50 p-3 rounded-xl text-center">
                  <label className="block text-[10px] text-stone-400 mb-1">PROTEIN (g)</label>
                  <input required type="number" value={foodForm.protein} onChange={e => setFoodForm({...foodForm, protein: e.target.value})} className="w-full bg-transparent text-center font-bold text-stone-700 border-none p-0 focus:ring-0" placeholder="0" />
                </div>
                <div className="bg-stone-50 p-3 rounded-xl text-center">
                  <label className="block text-[10px] text-stone-400 mb-1">FAT (g)</label>
                  <input required type="number" value={foodForm.fat} onChange={e => setFoodForm({...foodForm, fat: e.target.value})} className="w-full bg-transparent text-center font-bold text-stone-700 border-none p-0 focus:ring-0" placeholder="0" />
                </div>
              </div>
              <button type="submit" className="w-full bg-[#e29578] hover:bg-[#d08366] text-white font-serif py-4 rounded-xl transition-colors shadow-lg shadow-[#e29578]/20">
                紀錄美味
              </button>
            </form>
          </div>
        )}

        {activeTab === 'EXERCISE' && (
          <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-stone-100 relative overflow-hidden">
             <div className="absolute top-0 right-0 w-24 h-24 bg-[#8d99ae]/5 rounded-bl-[2rem]"></div>
            <form onSubmit={submitExercise} className="space-y-6 relative z-10">
              <div>
                <label className="block text-xs font-serif text-stone-400 mb-2 uppercase tracking-wider">Type</label>
                <div className="flex gap-3">
                  {Object.values(ExerciseType).map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setExerciseType(type)}
                      className={`flex-1 py-3 px-4 rounded-xl border transition-all duration-300 font-serif ${exerciseType === type ? 'bg-[#8d99ae] text-white border-transparent shadow-md' : 'bg-stone-50 border-transparent text-stone-500 hover:bg-stone-100'}`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-serif text-stone-400 mb-1 uppercase tracking-wider">Duration (mins)</label>
                <input required type="number" value={duration} onChange={e => setDuration(e.target.value)} className="w-full p-4 bg-stone-50 rounded-xl border-none text-stone-700 font-serif placeholder:text-stone-300 focus:ring-1 focus:ring-[#8d99ae]" placeholder="30" />
              </div>
              <button type="submit" className="w-full bg-[#8d99ae] hover:bg-[#7a879d] text-white font-serif py-4 rounded-xl transition-colors shadow-lg shadow-[#8d99ae]/20">
                紀錄汗水
              </button>
            </form>
          </div>
        )}

        {activeTab === 'EXPENSE' && (
          <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-stone-100 relative overflow-hidden">
             <div className="absolute top-0 right-0 w-24 h-24 bg-[#84a59d]/5 rounded-bl-[2rem]"></div>
            <form onSubmit={submitExpense} className="space-y-6 relative z-10">
              <div>
                <label className="block text-xs font-serif text-stone-400 mb-2 uppercase tracking-wider">Category</label>
                <div className="flex flex-wrap gap-2">
                  {Object.values(ExpenseCategory).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setExpenseCategory(cat)}
                      className={`py-2 px-4 text-sm rounded-full border transition-all duration-300 font-serif ${expenseCategory === cat ? 'bg-[#84a59d] text-white border-transparent shadow-md' : 'bg-stone-50 border-transparent text-stone-500 hover:bg-stone-100'}`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-serif text-stone-400 mb-1 uppercase tracking-wider">Amount</label>
                <div className="relative">
                  <span className="absolute left-4 top-4 text-stone-400 font-serif">$</span>
                  <input required type="number" value={amount} onChange={e => setAmount(e.target.value)} className="w-full pl-8 p-4 bg-stone-50 rounded-xl border-none text-stone-700 font-serif placeholder:text-stone-300 focus:ring-1 focus:ring-[#84a59d]" placeholder="100" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-serif text-stone-400 mb-1 uppercase tracking-wider">Note</label>
                <input type="text" value={note} onChange={e => setNote(e.target.value)} className="w-full p-4 bg-stone-50 rounded-xl border-none text-stone-700 font-serif placeholder:text-stone-300 focus:ring-1 focus:ring-[#84a59d]" placeholder="備註..." />
              </div>
              <button type="submit" className="w-full bg-[#84a59d] hover:bg-[#6b8c85] text-white font-serif py-4 rounded-xl transition-colors shadow-lg shadow-[#84a59d]/20">
                紀錄開支
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
