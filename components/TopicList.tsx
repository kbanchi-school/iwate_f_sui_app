import React from 'react';
import { Topic, User } from '../types';
import { PlusIcon, ChatBubbleIcon, CalendarDaysIcon, SparklesIcon, ThumbtackIcon } from './icons';

interface TopicListProps {
  topics: Topic[];
  onSelectTopic: (topic: Topic) => void;
  onOpenNewTopicModal: () => void;
  isMeetingMode: boolean;
  onToggleMeetingMode: (enabled: boolean) => void;
  onSelectTopicForMeeting: (topicId: string) => void;
  currentUser: User;
}

const TopicList: React.FC<TopicListProps> = ({
  topics,
  onSelectTopic,
  onOpenNewTopicModal,
  isMeetingMode,
  onToggleMeetingMode,
  onSelectTopicForMeeting,
  currentUser,
}) => {
  
  const GradientButton: React.FC<{onClick: () => void, children: React.ReactNode, className?: string}> = ({onClick, children, className}) => (
    <button
        onClick={onClick}
        className={`inline-flex items-center justify-center px-5 py-2.5 font-semibold text-white bg-gradient-to-r from-sky-500 to-indigo-500 rounded-lg shadow-md hover:from-sky-600 hover:to-indigo-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all duration-300 transform hover:scale-105 ${className}`}
    >
        {children}
    </button>
  );

  const cardColors = [
    { bg: 'bg-yellow-100', border: 'border-yellow-200', text: 'text-yellow-800', pin: 'text-yellow-400' },
    { bg: 'bg-sky-100', border: 'border-sky-200', text: 'text-sky-800', pin: 'text-sky-400' },
    { bg: 'bg-green-100', border: 'border-green-200', text: 'text-green-800', pin: 'text-green-400' },
    { bg: 'bg-pink-100', border: 'border-pink-200', text: 'text-pink-800', pin: 'text-pink-400' },
    { bg: 'bg-purple-100', border: 'border-purple-200', text: 'text-purple-800', pin: 'text-purple-400' },
  ];

  const rotations = ['-rotate-2', 'rotate-1', 'rotate-2', '-rotate-1', 'rotate-3', '-rotate-3'];
  
  const getDynamicStyles = (id: string) => {
    const hash = id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const color = cardColors[hash % cardColors.length];
    const rotation = rotations[hash % rotations.length];
    return { ...color, rotation };
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      {isMeetingMode && (
        <div className="bg-indigo-100 border-l-4 border-indigo-500 text-indigo-800 p-4 rounded-lg mb-6 shadow-sm" role="alert">
          <div className="flex justify-between items-center">
            <div>
              <p className="font-bold">会議設定モード</p>
              <p className="text-sm">会議を設定したい議題を選択してください。</p>
            </div>
            <button
              onClick={() => onToggleMeetingMode(false)}
              className="px-3 py-1 text-sm font-medium bg-white text-indigo-600 border border-indigo-300 rounded-md hover:bg-indigo-50"
            >
              キャンセル
            </button>
          </div>
        </div>
      )}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold text-slate-800">現在の議題一覧</h2>
        <div className="hidden sm:flex items-center space-x-3">
          <button
            onClick={() => onToggleMeetingMode(true)}
            className="flex items-center space-x-2 px-4 py-2 text-sm font-semibold text-indigo-700 bg-indigo-100 rounded-lg shadow-sm hover:bg-indigo-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
          >
            <CalendarDaysIcon className="h-5 w-5"/>
            <span>会議を設定</span>
          </button>
          <GradientButton onClick={onOpenNewTopicModal}>
            <SparklesIcon className="h-5 w-5 mr-2"/>
            <span>新しい議題を提案</span>
          </GradientButton>
        </div>
      </div>
      {topics.length > 0 ? (
        <div className="grid gap-x-6 gap-y-10 md:grid-cols-2 lg:grid-cols-3 pt-4">
          {topics.map((topic) => {
            const isAuthor = currentUser?.name === topic.author.name;
            const { bg, border, rotation, pin } = getDynamicStyles(topic.id);
            const canSelectInMeetingMode = isMeetingMode && isAuthor;

            return (
                <div
                key={topic.id}
                onClick={() => isMeetingMode ? (isAuthor && onSelectTopicForMeeting(topic.id)) : onSelectTopic(topic)}
                className={`relative p-6 pt-10 flex flex-col group transition-all duration-300 ease-in-out ${rotation} ${
                    isMeetingMode 
                    ? isAuthor
                        ? 'cursor-pointer hover:scale-105 hover:rotate-0'
                        : 'opacity-60 cursor-not-allowed'
                    : 'cursor-pointer hover:scale-105 hover:rotate-0'
                }`}
                >
                  <div className={`absolute inset-0 ${bg} border ${border} rounded-lg shadow-lg`}></div>
                  <ThumbtackIcon className={`absolute top-2 left-1/2 -ml-3 h-8 w-8 ${pin} opacity-80`} />

                  <div className="relative flex-grow flex flex-col">
                      <h3 className="text-xl font-semibold text-slate-900 mb-2">{topic.title}</h3>
                      <p className="text-gray-700 flex-grow line-clamp-4 mb-4">{topic.description}</p>
                      
                      <div className="flex justify-between items-center text-sm text-gray-600 border-t border-black/10 pt-4 mt-auto">
                          <span>提案者: {topic.author.name}</span>
                          <div className="flex items-center space-x-1.5">
                              <ChatBubbleIcon className="h-4 w-4" />
                              <span>{topic.opinions.length}</span>
                          </div>
                      </div>
                  </div>
                </div>
            )})}
        </div>
      ) : (
        <div className="text-center py-16 px-6 bg-white rounded-2xl shadow-lg border">
            <h3 className="text-xl font-semibold text-slate-700">議題がありません</h3>
            <p className="text-gray-500 mt-2 mb-6">最初の議題を提案してみましょう！</p>
            <GradientButton onClick={onOpenNewTopicModal}>
                <SparklesIcon className="h-5 w-5 mr-2"/>
                <span>新しい議題を提案</span>
            </GradientButton>
        </div>
      )}
       <button
        onClick={onOpenNewTopicModal}
        className="sm:hidden fixed bottom-6 right-6 flex items-center justify-center h-16 w-16 bg-gradient-to-r from-sky-500 to-indigo-500 rounded-full shadow-xl text-white hover:from-sky-600 hover:to-indigo-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transform transition-transform hover:scale-110"
        aria-label="新しい議題を提案"
      >
        <PlusIcon className="h-8 w-8" />
      </button>
    </div>
  );
};

export default TopicList;
