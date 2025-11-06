import React, { useState } from 'react';
import { isContentInappropriate } from '../utils/moderation';

interface TopicFormProps {
  onAddTopic: (title: string, description: string) => void;
  onClose: () => void;
}

const TopicForm: React.FC<TopicFormProps> = ({ onAddTopic, onClose }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [isChecking, setIsChecking] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      setError('すべてのフィールドを入力してください。');
      return;
    }
    setError('');
    setIsChecking(true);

    const isTitleUnsafe = await isContentInappropriate(title);
    const isDescriptionUnsafe = await isContentInappropriate(description);

    if (isTitleUnsafe || isDescriptionUnsafe) {
      setError('不適切な言葉が含まれているため、投稿できません。');
      setIsChecking(false);
      return;
    }

    onAddTopic(title, description);
    // The modal will close, so no need to set isChecking to false.
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="topic-title" className="block text-sm font-medium text-gray-700">
          議題タイトル
        </label>
        <input
          type="text"
          id="topic-title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
          placeholder="例：制服の廃止について"
        />
      </div>
      <div>
        <label htmlFor="topic-description" className="block text-sm font-medium text-gray-700">
          説明
        </label>
        <textarea
          id="topic-description"
          rows={4}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
          placeholder="この議題で話し合いたいことの概要を書いてください。"
        />
      </div>
      {error && <p className="text-red-500 text-sm">{error}</p>}
      <div className="flex justify-end space-x-3 pt-2">
        <button
          type="button"
          onClick={onClose}
          disabled={isChecking}
          className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
        >
          キャンセル
        </button>
        <button
          type="submit"
          disabled={isChecking}
          className="flex justify-center items-center w-32 px-4 py-2 text-sm font-medium text-white bg-indigo-600 border border-transparent rounded-md shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-indigo-400 disabled:cursor-not-allowed"
        >
          {isChecking ? '確認中...' : '議題を提案'}
        </button>
      </div>
    </form>
  );
};

export default TopicForm;