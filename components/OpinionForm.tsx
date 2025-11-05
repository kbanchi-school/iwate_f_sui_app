import React, { useState } from 'react';
import { Stance, Opinion } from '../types';

interface OpinionFormProps {
  onSubmit: (opinion: Omit<Opinion, 'id' | 'createdAt' | 'likedBy' | 'questions' | 'author'>) => void;
}

const OpinionForm: React.FC<OpinionFormProps> = ({ onSubmit }) => {
  const [text, setText] = useState('');
  const [stance, setStance] = useState<Stance>(Stance.For);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) {
      setError('意見を入力してください。');
      return;
    }
    onSubmit({ text, stance });
    setText('');
    setError('');
  };

  return (
    <div className="bg-white/70 backdrop-blur-sm p-6 rounded-2xl shadow-lg border border-slate-200/80 mb-8">
      <h3 className="text-lg font-semibold text-slate-800 mb-4">あなたの意見を投稿</h3>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">立場を選択</label>
          <div className="flex space-x-2 rounded-lg bg-slate-100 p-1">
            {(Object.values(Stance) as Array<Stance>).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setStance(s)}
                className={`w-full rounded-md py-2 text-sm font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 ${
                  stance === s
                    ? 'bg-white text-indigo-600 shadow'
                    : 'text-slate-600 hover:bg-slate-200'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label htmlFor="opinion-text" className="block text-sm font-medium text-gray-700">
            意見
          </label>
          <textarea
            id="opinion-text"
            rows={4}
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
            placeholder="理由や考えを具体的に記述してください。"
          />
        </div>
        {error && <p className="text-red-500 text-sm">{error}</p>}
        <div className="flex justify-end">
          <button
            type="submit"
            className="px-5 py-2 text-sm font-semibold text-white bg-gradient-to-r from-sky-500 to-indigo-500 rounded-lg shadow-md hover:from-sky-600 hover:to-indigo-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all transform hover:scale-105"
          >
            意見を投稿する
          </button>
        </div>
      </form>
    </div>
  );
};

export default OpinionForm;