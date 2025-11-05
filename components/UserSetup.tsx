import React, { useState, useEffect } from 'react';
import { User, UserRole } from '../types';
import { AcademicCapIcon } from './icons';

interface UserSetupProps {
  onSave: (user: User) => void;
  onClose?: () => void;
  currentUser?: User | null;
  isModal?: boolean;
}

const UserSetup: React.FC<UserSetupProps> = ({ onSave, onClose, currentUser, isModal }) => {
  const [name, setName] = useState('');
  const [role, setRole] = useState<UserRole>('生徒');
  const [error, setError] = useState('');

  useEffect(() => {
    if (currentUser) {
      setName(currentUser.name);
      setRole(currentUser.role);
    }
  }, [currentUser]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('名前を入力してください。');
      return;
    }
    onSave({ name, role });
  };

  const submitButtonText = isModal ? "保存する" : "始める";

  const formContent = (
    <form className={`space-y-6 ${isModal ? 'mt-0' : ''}`} onSubmit={handleSubmit}>
      <div>
        <label htmlFor="name" className="block text-sm font-medium text-gray-700">
          名前
        </label>
        <div className="mt-1">
          <input
            id="name"
            name="name"
            type="text"
            autoComplete="name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="block w-full appearance-none rounded-md border border-gray-300 px-3 py-2 placeholder-gray-400 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
            placeholder="山田 太郎"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">役割</label>
        <div className="flex space-x-2 rounded-lg bg-gray-100 p-1">
          {(['生徒', '先生'] as UserRole[]).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRole(r)}
              className={`w-full rounded-md py-2.5 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 ${
                role === r
                  ? 'bg-indigo-500 text-white shadow'
                  : 'text-gray-600 hover:bg-gray-200'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>
      
      {error && <p className="text-red-500 text-sm text-center">{error}</p>}

      <div className={isModal ? "flex justify-end space-x-3 pt-2" : ""}>
        {isModal && onClose && (
             <button
             type="button"
             onClick={onClose}
             className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
           >
             キャンセル
           </button>
        )}
        <button
          type="submit"
          className={isModal 
            ? "px-4 py-2 text-sm font-semibold text-white bg-gradient-to-r from-sky-500 to-indigo-500 rounded-lg shadow-md hover:from-sky-600 hover:to-indigo-600"
            : "group relative flex w-full justify-center rounded-lg border border-transparent bg-gradient-to-r from-sky-500 to-indigo-500 py-2.5 px-4 text-sm font-semibold text-white hover:from-sky-600 hover:to-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
          }
        >
          {submitButtonText}
        </button>
      </div>
    </form>
  );

  if (isModal) {
    return formContent;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-sky-100 to-blue-200 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8 space-y-6">
        <div className="flex flex-col items-center">
            <div className="p-3 bg-gradient-to-br from-sky-100 to-indigo-200 rounded-full mb-4">
                <AcademicCapIcon className="h-10 w-10 text-indigo-600" />
            </div>
          <h2 className="text-center text-3xl font-bold tracking-tight text-slate-900">
            ようこそ！
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            ディスカッションに参加するために、あなたの名前と役割を設定してください。
          </p>
        </div>
        {formContent}
      </div>
    </div>
  );
};

export default UserSetup;