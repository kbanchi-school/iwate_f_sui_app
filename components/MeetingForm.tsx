import React, { useState, useEffect } from 'react';
import { MeetingDetails, Topic } from '../types';
import { isContentInappropriate } from '../utils/moderation';

interface MeetingFormProps {
  topic: Topic;
  onSchedule: (details: MeetingDetails) => void;
  onClose: () => void;
  initialDetails?: MeetingDetails;
}

const MeetingForm: React.FC<MeetingFormProps> = ({ topic, onSchedule, onClose, initialDetails }) => {
  const [method, setMethod] = useState<'オンライン' | '対面'>('オンライン');
  const [location, setLocation] = useState('');
  const [dateTime, setDateTime] = useState('');
  const [error, setError] = useState('');
  const [isChecking, setIsChecking] = useState(false);
  
  const isEditing = !!initialDetails;

  useEffect(() => {
    if (initialDetails) {
      setMethod(initialDetails.method);
      setLocation(initialDetails.location);
      setDateTime(initialDetails.dateTime);
    }
  }, [initialDetails]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!location.trim() || !dateTime.trim()) {
      setError('すべてのフィールドを入力してください。');
      return;
    }
    setError('');
    setIsChecking(true);
    if(await isContentInappropriate(location)){
      setError('場所/URLに不適切な言葉が含まれているため、登録できません。');
      setIsChecking(false);
      return;
    }
    onSchedule({ method, location, dateTime });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <p className="block text-sm font-medium text-gray-700 mb-1">議題:</p>
        <p className="text-md font-semibold text-gray-800 bg-gray-100 p-2 rounded-md">{topic.title}</p>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">会議形式</label>
        <div className="flex space-x-2 rounded-lg bg-gray-100 p-1">
          {(['オンライン', '対面'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMethod(m)}
              disabled={isChecking}
              className={`w-full rounded-md py-2 text-sm font-medium transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-100 focus:ring-indigo-500 disabled:opacity-70 ${
                method === m
                  ? 'bg-white text-indigo-600 shadow-sm'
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
          {method === 'オンライン' ? '会議URL' : '場所'}
        </label>
        <input
          type="text"
          id="meeting-location"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          disabled={isChecking}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm disabled:bg-gray-50"
          placeholder={method === 'オンライン' ? 'https://meet.example.com/...' : '例：3階 多目的ホール'}
          required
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
          disabled={isChecking}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm disabled:bg-gray-50"
          required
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
          className="flex justify-center items-center w-36 px-4 py-2 text-sm font-medium text-white bg-indigo-600 border border-transparent rounded-md shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-indigo-400 disabled:cursor-not-allowed"
        >
          {isChecking ? '確認中...' : (isEditing ? '会議を更新' : '会議を設定')}
        </button>
      </div>
    </form>
  );
};

export default MeetingForm;