import React from 'react';
import { Topic, User } from '../types';
import { PlusIcon, ChatBubbleIcon, CalendarDaysIcon, SparklesIcon, ClockIcon, MapPinIcon, LinkIcon, ThumbtackIcon } from './icons';

interface TopicListProps {
  topics: Topic[];
  onSelectTopic: (topic: Topic) => void;
  onOpenNewTopicModal: () => void;
  isMeetingMode: boolean;
  onToggleMeetingMode: (enabled: boolean) => void;
  onSelectTopicForMeeting: (topicId: string) => void;
  currentUser: User;
}

const POST_IT_COLORS = [
    'bg-yellow-200 hover:bg-yellow-300', 'bg-sky-200 hover:bg-sky-300', 
    'bg-green-200 hover:bg-green-300', 'bg-pink-200 hover:bg-pink-300', 
    'bg-purple-200 hover:bg-purple-300', 'bg-lime-200 hover:bg-lime-300',
];
const ROTATIONS = ['-rotate-2', 'rotate-1', '-rotate-1', 'rotate-2', 'rotate-3', '-rotate-3'];

const getDeterministicStyle = (id: string, styles: string[]): string => {
    const charCodeSum = id.split('').reduce((sum, char) => sum + char.charCodeAt(0), 0);
    return styles[charCodeSum % styles.length];
};

const TopicCard: React.FC<{
  topic: Topic, 
  onClick: () => void,
  isSelectable?: boolean,
  isDisabled?: boolean,
}> = ({ topic, onClick, isSelectable = false, isDisabled = false }) => {
  
  const color = getDeterministicStyle(topic.id, POST_IT_COLORS);
  const rotation = getDeterministicStyle(topic.id, ROTATIONS);

  const cardClasses = [
    'relative',
    'p-5',
    'shadow-md',
    'transition-all',
    'duration-200',
    'flex',
    'flex-col',
    'group',
    color,
    rotation,
    isSelectable ? 'cursor-pointer' : 'cursor-default',
    isDisabled ? 'opacity-60 cursor-not-allowed' : '',
    !isDisabled ? 'group-hover:rotate-0 group-hover:scale-105 group-hover:shadow-xl group-hover:z-10' : ''
  ].join(' ');

  return (
    <div onClick={isDisabled ? undefined : onClick} className={cardClasses}>
      <ThumbtackIcon className="absolute top-2 left-1/2 -translate-x-1/2 h-6 w-6 text-slate-500 opacity-40" />
      <div className="pt-4 flex flex-col flex-grow">
        <h3 className="text-lg font-bold text-gray-800 break-words">{topic.title}</h3>
        <p className="mt-2 text-sm text-gray-700/90 line-clamp-3 flex-grow">{topic.description}</p>
        <div className="mt-4 pt-4 border-t border-black/10 flex justify-between items-center text-sm text-gray-600/90">
          <div className="flex items-center">
            <p className="truncate">提案者: {topic.author.name}</p>
          </div>
          <div className="flex items-center space-x-3">
            {topic.meeting && <CalendarDaysIcon className="h-5 w-5 text-indigo-600" title="会議予定あり"/>}
            <div className="flex items-center space-x-1">
              <ChatBubbleIcon className="h-5 w-5"/>
              <span>{topic.opinions.length}</span>
            </div>
          </div>
        </div>
        {topic.meeting && (
            <div className="mt-3 pt-3 border-t border-black/10 space-y-2 text-xs text-gray-700">
                <div className="flex items-center space-x-2">
                    <ClockIcon className="h-4 w-4 text-gray-500" />
                    <span>{new Date(topic.meeting.dateTime).toLocaleString('ja-JP')}</span>
                </div>
                <div className="flex items-center space-x-2">
                    {topic.meeting.method === 'オンライン' ? <LinkIcon className="h-4 w-4 text-gray-500" /> : <MapPinIcon className="h-4 w-4 text-gray-500" />}
                    <span className="truncate">{topic.meeting.location}</span>
                </div>
            </div>
        )}
      </div>
    </div>
  );
};


const TopicList: React.FC<TopicListProps> = ({ topics, onSelectTopic, onOpenNewTopicModal, isMeetingMode, onToggleMeetingMode, onSelectTopicForMeeting, currentUser }) => {
  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
      <header className="flex flex-col sm:flex-row justify-between items-center mb-8 pb-4 border-b border-gray-900/10">
        <div>
            <h1 className="text-3xl font-bold text-gray-900">議題一覧</h1>
            <p className="mt-1 text-sm text-gray-600">話し合いたい議題を選んで、議論に参加しましょう。</p>
        </div>
        <div className="flex space-x-2 mt-4 sm:mt-0">
          <button
            onClick={() => onToggleMeetingMode(!isMeetingMode)}
            className={`inline-flex items-center justify-center px-4 py-2 font-medium rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors text-sm ${
                isMeetingMode 
                ? 'bg-gray-200 text-gray-800 hover:bg-gray-300' 
                : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
            }`}
          >
            <CalendarDaysIcon className={`h-5 w-5 mr-2 ${isMeetingMode ? 'text-indigo-600' : 'text-gray-400'}`} />
            {isMeetingMode ? 'キャンセル' : '会議を設定'}
          </button>
          <button
            onClick={onOpenNewTopicModal}
            className="inline-flex items-center justify-center px-4 py-2 font-medium text-white bg-indigo-600 rounded-lg shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors text-sm"
          >
            <PlusIcon className="h-5 w-5 mr-2" />
            新しい議題を提案
          </button>
        </div>
      </header>
      
      {isMeetingMode && (
          <div className="bg-indigo-50 border-l-4 border-indigo-400 p-4 rounded-md mb-8">
              <div className="flex">
                  <div className="flex-shrink-0">
                      <SparklesIcon className="h-5 w-5 text-indigo-600" aria-hidden="true" />
                  </div>
                  <div className="ml-3">
                      <p className="text-sm text-indigo-700">
                          会議を設定したい議題を選択してください。
                          <span className="font-medium">(自分が提案した議題のみ選択できます)</span>
                      </p>
                  </div>
              </div>
          </div>
      )}

      {topics.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {topics.map(topic => {
            const isAuthor = topic.author.name === currentUser.name;
            const isSelectableForMeeting = isMeetingMode && isAuthor;
            
            return (
              <TopicCard 
                key={topic.id}
                topic={topic}
                onClick={() => {
                  if (isSelectableForMeeting) {
                    onSelectTopicForMeeting(topic.id);
                  } else if (!isMeetingMode) {
                    onSelectTopic(topic);
                  } else {
                    alert('会議を設定できるのは、議題の提案者のみです。');
                  }
                }}
                isSelectable={isSelectableForMeeting || !isMeetingMode}
                isDisabled={isMeetingMode && !isAuthor}
              />
            );
          })}
        </div>
      ) : (
        <div className="text-center py-16 px-4 border-2 border-dashed border-gray-300 rounded-lg">
            <h3 className="text-lg font-medium text-gray-900">まだ議題がありません</h3>
            <p className="mt-1 text-sm text-gray-500">最初の議題を提案してみましょう！</p>
            <div className="mt-6">
                <button
                    onClick={onOpenNewTopicModal}
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                    <PlusIcon className="-ml-1 mr-2 h-5 w-5" />
                    新しい議題を提案
                </button>
            </div>
        </div>
      )}
    </div>
  );
};

export default TopicList;