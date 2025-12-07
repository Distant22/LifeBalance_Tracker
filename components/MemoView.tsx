import React, { useState } from 'react';
import { MemoItem } from '../types';
import { IconCheck, IconPlus, IconTrash } from './ui/Icons';

interface MemoViewProps {
  memos: MemoItem[];
  onAdd: (text: string) => void;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

export const MemoView: React.FC<MemoViewProps> = ({ memos, onAdd, onToggle, onDelete }) => {
  const [inputText, setInputText] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputText.trim()) {
      onAdd(inputText);
      setInputText('');
    }
  };

  // Sort: Incomplete first, then by date desc
  const sortedMemos = [...memos].sort((a, b) => {
    if (a.completed === b.completed) {
      return b.timestamp - a.timestamp;
    }
    return a.completed ? 1 : -1;
  });

  return (
    <div className="pb-28 pt-6 px-6">
      <h2 className="text-3xl font-serif font-bold mb-8 text-stone-800 border-l-4 border-[#8d99ae] pl-4">隨手備忘</h2>

      {/* Input Area */}
      <form onSubmit={handleSubmit} className="relative mb-8 shadow-sm">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="今天想做些什麼？"
          className="w-full p-4 pr-12 rounded-2xl border border-stone-100 bg-white font-serif text-stone-700 placeholder:text-stone-300 focus:outline-none focus:border-[#8d99ae] transition-colors"
        />
        <button
          type="submit"
          className="absolute right-2 top-2 bottom-2 w-10 bg-[#8d99ae] hover:bg-[#7a879d] text-white rounded-xl flex items-center justify-center transition-colors"
        >
          <IconPlus className="w-5 h-5" />
        </button>
      </form>

      {/* Memo List */}
      <div className="space-y-3">
        {sortedMemos.length === 0 ? (
           <div className="text-center py-12 text-stone-300 font-serif">
             <p className="italic">享受當下，或是記錄點什麼。</p>
           </div>
        ) : (
          sortedMemos.map((memo) => (
            <div
              key={memo.id}
              className={`group flex items-center gap-3 p-4 rounded-xl border transition-all duration-300 ${
                memo.completed
                  ? 'bg-stone-50 border-transparent opacity-60'
                  : 'bg-white border-stone-100 shadow-[0_2px_8px_rgba(0,0,0,0.02)]'
              }`}
            >
              <button
                onClick={() => onToggle(memo.id)}
                className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                  memo.completed
                    ? 'bg-[#8d99ae] border-[#8d99ae] text-white'
                    : 'border-stone-300 text-transparent hover:border-[#8d99ae]'
                }`}
              >
                <IconCheck className="w-3.5 h-3.5" />
              </button>
              
              <span className={`flex-1 font-serif text-stone-700 ${memo.completed ? 'line-through text-stone-400' : ''}`}>
                {memo.text}
              </span>

              <button
                onClick={() => onDelete(memo.id)}
                className="text-stone-300 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all p-2"
              >
                <IconTrash className="w-4 h-4" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
