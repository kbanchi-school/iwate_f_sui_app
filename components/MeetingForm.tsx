import React, { useState } from 'react';
import { MeetingDetails } from '../types';

interface MeetingFormProps {
  topicTitle: string;
  onSubmit: (details: MeetingDetails) => void;
  onClose: () => void;
}

const MeetingForm: React.FC<MeetingFormProps> = ({ topicTitle, onSubmit, onClose }) => {
  const [method, setMethod] = useState<'オンライン' | '対面'>('対面');
  const [location, setLocation] = useState('');
  const [dateTime, setDateTime] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!location.trim() || !dateTime) {
      setError('すべてのフィールドを入力してください。');
      return;
    }
    onSubmit({ method, location, dateTime });
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="bg-indigo-50 p-3 rounded-md border border-indigo-200">
        <p className="text-sm text-indigo-700">議題:</p>
        <p className="font-semibold text-indigo-900">{topicTitle}</p>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">会議の方法</label>
        <div className="flex space-x-2 rounded-lg bg-gray-100 p-1">
          {(['対面', 'オンライン'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMethod(m)}
              className={`w-full rounded-md py-2 text-sm font-medium transition-colors focus:outline-none ${
                method === m
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-gray-600 hover:bg-gray-200'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>
      <div>
        <label htmlFor="meeting-location" className="block text-sm font-medium text-gray-700">
          {method === '対面' ? '場所' : 'URL'}
        </label>
        <input
          type="text"
          id="meeting-location"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
          placeholder={method === '対面' ? '例：3階 会議室' : '例：https://meet.example.com/xxxx'}
        />
      </div>
      <div>
        <label htmlFor="meeting-datetime" className="block text-sm font-medium text-gray-700">
          日時
        </label>
        <input
          type="datetime-local"
          id="meeting-datetime"
          value={dateTime}
          onChange={(e) => setDateTime(e.target.value)}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
        />
      </div>
      {error && <p className="text-red-500 text-sm">{error}</p>}
      <div className="flex justify-end space-x-3 pt-2">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
        >
          キャンセル
        </button>
        <button
          type="submit"
          className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 border border-transparent rounded-md shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
        >
          会議を設定
        </button>
      </div>
    </form>
  );
};

export default MeetingForm;
