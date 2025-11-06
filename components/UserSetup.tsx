
import React, { useState, useEffect } from 'react';
import { User, UserRole } from '../types';
import { AcademicCapIcon, InformationCircleIcon } from './icons';
import { isContentInappropriate } from '../utils/moderation';

interface UserSetupProps {
  onSave: (user: User) => void;
  onClose?: () => void;
  currentUser?: User | null;
  isModal?: boolean;
}

const UserSetup: React.FC<UserSetupProps> = ({ onSave, onClose, currentUser, isModal = false }) => {
  const [name, setName] = useState('');
  const [role, setRole] = useState<UserRole>('生徒');
  const [grade, setGrade] = useState<number | ''>('');
  const [error, setError] = useState('');
  const [isChecking, setIsChecking] = useState(false);

  useEffect(() => {
    if (currentUser) {
      setName(currentUser.name);
      setRole(currentUser.role);
      setGrade(currentUser.grade || '');
    }
  }, [currentUser]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!name.trim()) {
      setError('名前を入力してください。');
      return;
    }
    if (role === '生徒' && grade === '') {
      setError('学年を選択してください。');
      return;
    }
    
    setIsChecking(true);
    if (await isContentInappropriate(name)) {
      setError('名前に不適切な言葉が含まれているため、登録できません。');
      setIsChecking(false);
      return;
    }

    const user: User = {
      name: name.trim(),
      role,
      ...(role === '生徒' && { grade: Number(grade) }),
    };
    onSave(user);
    // No need to set isChecking to false if the component unmounts
  };

  const formContent = (
    <form onSubmit={handleSubmit} className="space-y-6">
       {!isModal && (
        <div className="bg-slate-100 border-l-4 border-slate-400 p-4 rounded-md">
            <div className="flex">
                <div className="flex-shrink-0">
                    <InformationCircleIcon className="h-5 w-5 text-slate-500" aria-hidden="true" />
                </div>
                <div className="ml-3">
                    <p className="text-sm text-slate-800">
                    円滑な議論のため、本名をフルネームで登録してください。
                    </p>
                </div>
            </div>
        </div>
      )}
      <div>
        <label htmlFor="user-name" className="block text-sm font-medium text-slate-600">
          名前
        </label>
        <input
          type="text"
          id="user-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          disabled={isChecking}
          className="mt-1 block w-full rounded-md border-slate-300 bg-white text-slate-900 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm disabled:bg-slate-50"
          placeholder="山田 太郎"
          required
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-600 mb-2">役割</label>
        <div className="flex space-x-2 rounded-lg bg-slate-100 p-1">
          {(['生徒', '先生'] as UserRole[]).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRole(r)}
              disabled={isChecking}
              className={`w-full rounded-md py-2 text-sm font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-100 focus:ring-indigo-500 disabled:opacity-70 ${
                role === r
                  ? 'bg-white text-indigo-600 shadow-sm'
                  : 'text-slate-600 hover:bg-slate-200'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>
      {role === '生徒' && (
        <div>
          <label className="block text-sm font-medium text-slate-600 mb-2">学年を選択</label>
          <div className="flex space-x-2 rounded-lg bg-slate-100 p-1">
            {([1, 2, 3] as const).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGrade(g)}
                disabled={isChecking}
                className={`w-full rounded-md py-2 text-sm font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-100 focus:ring-indigo-500 disabled:opacity-70 ${
                  grade === g
                  ? 'bg-white text-indigo-600 shadow-sm'
                  : 'text-slate-600 hover:bg-slate-200'
                }`}
              >
                {g}年生
              </button>
            ))}
          </div>
        </div>
      )}
      {error && <p className="text-red-500 text-sm text-center">{error}</p>}
      <div className={`flex ${isModal ? 'justify-end space-x-3' : ''} pt-4`}>
        {isModal && onClose && (
            <button
                type="button"
                onClick={onClose}
                disabled={isChecking}
                className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg shadow-sm hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white focus:ring-indigo-500 disabled:opacity-50"
            >
                キャンセル
            </button>
        )}
        <button
          type="submit"
          disabled={isChecking}
          className={`flex justify-center items-center px-6 py-2.5 text-sm font-semibold text-white bg-indigo-600 rounded-lg shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white focus:ring-indigo-500 transition-all disabled:bg-indigo-400 disabled:cursor-not-allowed ${isModal ? 'w-auto' : 'w-full'}`}
        >
          {isChecking ? '確認中...' : (currentUser ? '設定を保存' : '利用を開始する')}
        </button>
      </div>
    </form>
  );

  if (isModal) {
    return formContent;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center p-4">
      <div className="max-w-md w-full mx-auto">
        <div className="flex justify-center items-center mb-6 space-x-3">
            <AcademicCapIcon className="h-10 w-10 text-indigo-500" />
            <h1 className="text-3xl font-bold text-slate-800 text-center tracking-tight">
                学校会議へようこそ
            </h1>
        </div>
        <p className="text-center text-slate-600 mb-8">
            利用を開始するには、あなたの名前と役割を設定してください。
        </p>
        <div className="bg-white p-8 rounded-xl shadow-sm border">
            {formContent}
        </div>
      </div>
    </div>
  );
};

export default UserSetup;
