
import React, { useState } from 'react';
import { Stance, Opinion } from '../types';
import { isContentInappropriate } from '../utils/moderation';

interface OpinionFormProps {
  onSubmit: (opinion: Omit<Opinion, 'id' | 'createdAt' | 'likedBy' | 'questions' | 'author'>) => void;
}

const OpinionForm: React.FC<OpinionFormProps> = ({ onSubmit }) => {
  const [text, setText] = useState('');
  const [stance, setStance] = useState<Stance>(Stance.For);
  const [error, setError] = useState('');
  const [isChecking, setIsChecking] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) {
      setError('意見を入力してください。');
      return;
    }
    setError('');
    setIsChecking(true);

    if (await isContentInappropriate(text)) {
      setError('不適切な言葉が含まれているため、投稿できません。');
      setIsChecking(false);
      return;
    }

    onSubmit({ text, stance });
    setText('');
    setIsChecking(false);
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 mb-8">
      <h3 className="text-lg font-semibold text-slate-800 mb-4">あなたの意見を投稿</h3>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-600 mb-2">立場を選択</label>
          <div className="flex space-x-2 rounded-lg bg-slate-100 p-1">
            {(Object.values(Stance) as Array<Stance>).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setStance(s)}
                disabled={isChecking}
                className={`w-full rounded-md py-2 text-sm font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-100 focus:ring-indigo-500 disabled:opacity-70 ${
                  stance === s
                    ? 'bg-white text-indigo-600 shadow-sm'
                    : 'text-slate-600 hover:bg-slate-200'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label htmlFor="opinion-text" className="block text-sm font-medium text-slate-600">
            意見
          </label>
          <textarea
            id="opinion-text"
            rows={4}
            value={text}
            onChange={(e) => setText(e.target.value)}
            disabled={isChecking}
            className="mt-1 block w-full rounded-md border-slate-300 bg-white text-slate-900 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm disabled:bg-slate-50"
            placeholder="理由や考えを具体的に記述してください。"
          />
        </div>
        {error && <p className="text-red-500 text-sm">{error}</p>}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isChecking}
            className="flex justify-center items-center w-36 px-5 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-lg shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white focus:ring-indigo-500 transition-all disabled:bg-indigo-400 disabled:cursor-not-allowed"
          >
            {isChecking ? '確認中...' : '意見を投稿する'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default OpinionForm;
