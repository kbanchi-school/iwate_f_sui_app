import React, { useState } from 'react';
import { Topic, Opinion, Stance, Question, User, UserRole } from '../types';
import { ArrowLeftIcon, UserGroupIcon, ChatBubbleBottomCenterTextIcon, ArrowUturnLeftIcon, CalendarDaysIcon, ClockIcon, MapPinIcon, LinkIcon } from './icons';
import OpinionForm from './OpinionForm';
import Modal from './Modal';

interface TopicDetailProps {
  topic: Topic;
  onBack: () => void;
  onAddOpinion: (opinion: Omit<Opinion, 'id' | 'createdAt' | 'likedBy' | 'questions' | 'author'>) => void;
  onLikeOpinion: (opinionId: string) => void;
  onAddQuestion: (opinionId: string, questionText: string) => void;
  onAddReply: (opinionId: string, questionId: string, replyText: string) => void;
  currentUser: User;
}

const StanceBadge: React.FC<{ stance: Stance }> = ({ stance }) => {
  const stanceColors = {
    [Stance.For]: 'bg-blue-100 text-blue-800 border-blue-200',
    [Stance.Against]: 'bg-red-100 text-red-800 border-red-200',
    [Stance.Neutral]: 'bg-gray-100 text-gray-800 border-gray-200',
  };
  return (
    <span className={`px-2.5 py-1 text-xs font-semibold rounded-full border ${stanceColors[stance]}`}>
      {stance}
    </span>
  );
};

const RoleBadge: React.FC<{ role: UserRole }> = ({ role }) => {
    const isTeacher = role === '先生';
    const colors = isTeacher 
      ? 'bg-amber-100 text-amber-800' 
      : 'bg-cyan-100 text-cyan-800';
    return (
      <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${colors}`}>
        {role}
      </span>
    );
};

const Avatar: React.FC<{user: User}> = ({ user }) => {
    const getInitials = (name: string) => {
        const parts = name.split(' ');
        if (parts.length > 1 && parts[0] && parts[parts.length - 1]) {
            return parts[0][0] + parts[parts.length - 1][0];
        }
        return name.substring(0, 2);
    }

    const colors = [
        'bg-red-200 text-red-800', 'bg-blue-200 text-blue-800', 'bg-green-200 text-green-800',
        'bg-yellow-200 text-yellow-800', 'bg-purple-200 text-purple-800', 'bg-pink-200 text-pink-800',
        'bg-indigo-200 text-indigo-800', 'bg-cyan-200 text-cyan-800', 'bg-orange-200 text-orange-800',
    ];
    
    const colorIndex = (user.name.charCodeAt(0) + user.name.length) % colors.length;

    return (
        <div className={`w-10 h-10 rounded-full flex-shrink-0 flex items-center justify-center font-bold text-sm uppercase ${colors[colorIndex]}`}>
            {getInitials(user.name)}
        </div>
    );
}

const QuestionForm: React.FC<{ onSubmit: (text: string) => void; onClose: () => void; }> = ({ onSubmit, onClose }) => {
  const [text, setText] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) {
      setError('質問内容を入力してください。');
      return;
    }
    onSubmit(text);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="question-text" className="block text-sm font-medium text-gray-700">
          質問内容
        </label>
        <textarea
          id="question-text"
          rows={4}
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
          placeholder="意見に対しての質問を具体的に記述してください。"
        />
      </div>
      {error && <p className="text-red-500 text-sm">{error}</p>}
      <div className="flex justify-end space-x-3 pt-2">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
        >
          キャンセル
        </button>
        <button
          type="submit"
          className="px-4 py-2 text-sm font-semibold text-white bg-gradient-to-r from-sky-500 to-indigo-500 rounded-lg shadow-md hover:from-sky-600 hover:to-indigo-600"
        >
          質問を投稿
        </button>
      </div>
    </form>
  );
};

const ReplyForm: React.FC<{ onSubmit: (text: string) => void; onClose: () => void; question: Question }> = ({ onSubmit, onClose, question }) => {
    const [text, setText] = useState('');
    const [error, setError] = useState('');
  
    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (!text.trim()) {
        setError('返信内容を入力してください。');
        return;
      }
      onSubmit(text);
    };
  
    return (
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="bg-gray-50 p-3 rounded-md border">
            <p className="text-sm text-gray-500 mb-1">質問:</p>
            <p className="text-sm text-gray-800 whitespace-pre-wrap">{question.text}</p>
        </div>
        <div>
          <label htmlFor="reply-text" className="block text-sm font-medium text-gray-700">
            返信内容
          </label>
          <textarea
            id="reply-text"
            rows={4}
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
            placeholder="質問への回答を記述してください。"
          />
        </div>
        {error && <p className="text-red-500 text-sm">{error}</p>}
        <div className="flex justify-end space-x-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            キャンセル
          </button>
          <button
            type="submit"
            className="px-4 py-2 text-sm font-semibold text-white bg-gradient-to-r from-sky-500 to-indigo-500 rounded-lg shadow-md hover:from-sky-600 hover:to-indigo-600"
          >
            返信する
          </button>
        </div>
      </form>
    );
  };


const TopicDetail: React.FC<TopicDetailProps> = ({ topic, onBack, onAddOpinion, onLikeOpinion, onAddQuestion, onAddReply, currentUser }) => {
  const [isLikersModalOpen, setIsLikersModalOpen] = useState(false);
  const [viewingLikersOf, setViewingLikersOf] = useState<Opinion | null>(null);
  const [isQuestionModalOpen, setIsQuestionModalOpen] = useState(false);
  const [questioningOpinion, setQuestioningOpinion] = useState<Opinion | null>(null);
  const [isReplyModalOpen, setIsReplyModalOpen] = useState(false);
  const [replyingTo, setReplyingTo] = useState<{ opinion: Opinion; question: Question } | null>(null);

  const openLikersModal = (opinion: Opinion) => {
    if (opinion.likedBy.length > 0) {
      setViewingLikersOf(opinion);
      setIsLikersModalOpen(true);
    }
  };

  const closeLikersModal = () => {
    setIsLikersModalOpen(false);
    setViewingLikersOf(null);
  };

  const openQuestionModal = (opinion: Opinion) => {
    setQuestioningOpinion(opinion);
    setIsQuestionModalOpen(true);
  };

  const closeQuestionModal = () => {
    setQuestioningOpinion(null);
    setIsQuestionModalOpen(false);
  };

  const handleQuestionSubmit = (questionText: string) => {
    if (questioningOpinion) {
      onAddQuestion(questioningOpinion.id, questionText);
      closeQuestionModal();
    }
  };

  const openReplyModal = (opinion: Opinion, question: Question) => {
    setReplyingTo({ opinion, question });
    setIsReplyModalOpen(true);
  };

  const closeReplyModal = () => {
    setReplyingTo(null);
    setIsReplyModalOpen(false);
  };

  const handleReplySubmit = (replyText: string) => {
    if (replyingTo) {
      onAddReply(replyingTo.opinion.id, replyingTo.question.id, replyText);
      closeReplyModal();
    }
  };

  const sortedOpinions = [...topic.opinions].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return (
    <>
      <div className="p-4 sm:p-6 lg:p-8">
        <button
          onClick={onBack}
          className="inline-flex items-center space-x-2 text-indigo-600 hover:text-indigo-800 mb-6 group"
        >
          <ArrowLeftIcon className="h-5 w-5 transition-transform group-hover:-translate-x-1" />
          <span>議題一覧に戻る</span>
        </button>
        
        <div className="bg-white rounded-2xl shadow-lg p-6 sm:p-8 border mb-8">
          <h2 className="text-3xl font-bold text-slate-900 mb-3">{topic.title}</h2>
          <div className="flex items-center space-x-2 text-sm text-gray-500 mb-4">
              <span>提案者:</span>
              <span className="font-semibold text-gray-700">{topic.author.name}</span>
              <RoleBadge role={topic.author.role} />
          </div>
          <p className="text-gray-700 whitespace-pre-wrap">{topic.description}</p>
        </div>

        {topic.meeting && (
          <div className="bg-amber-50/80 border-l-4 border-amber-400 rounded-r-lg p-6 mb-8 shadow-sm">
            <div className="flex items-start">
              <CalendarDaysIcon className="h-6 w-6 text-amber-600 mr-4 flex-shrink-0"/>
              <div>
                <h3 className="text-lg font-semibold text-amber-900 mb-3">会議が予定されています</h3>
                <div className="space-y-3 text-amber-800">
                   <div className="flex items-center">
                     <span className="font-semibold w-20 flex-shrink-0">方法:</span>
                     <span>{topic.meeting.method}</span>
                   </div>
                   <div className="flex items-center">
                    <span className="font-semibold w-20 flex-shrink-0">
                      {topic.meeting.method === '対面' ? '場所:' : 'URL:'}
                    </span>
                    <span className="break-all">{topic.meeting.location}</span>
                   </div>
                   <div className="flex items-center">
                    <span className="font-semibold w-20 flex-shrink-0">日時:</span>
                    <span>
                      {new Date(topic.meeting.dateTime).toLocaleString('ja-JP', {
                        year: 'numeric', month: 'long', day: 'numeric', weekday: 'short', hour: '2-digit', minute: '2-digit'
                      })}
                    </span>
                   </div>
                </div>
              </div>
            </div>
          </div>
        )}

        <OpinionForm onSubmit={onAddOpinion} />
        
        <div>
          <h3 className="text-xl font-semibold text-slate-800 mb-4 border-b pb-2">
            みんなの意見 ({topic.opinions.length}件)
          </h3>
          {sortedOpinions.length > 0 ? (
            <div className="space-y-6">
              {sortedOpinions.map((opinion) => {
                const isLikedByCurrentUser = currentUser && opinion.likedBy.includes(currentUser.name);
                const sortedQuestions = opinion.questions ? [...opinion.questions].sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()) : [];

                return (
                  <div key={opinion.id} className="bg-white rounded-2xl shadow-lg p-5 border border-slate-200/80">
                    <div className="flex items-start space-x-4">
                        <Avatar user={opinion.author} />
                        <div className="flex-1">
                            <div className="flex justify-between items-start mb-1">
                                <div className="flex items-center space-x-3">
                                    <span className="font-semibold text-slate-800">{opinion.author.name}</span>
                                    <RoleBadge role={opinion.author.role} />
                                </div>
                                <div className="flex items-center text-xs text-gray-400">
                                    <ClockIcon className="w-4 h-4 mr-1"/>
                                    <span>{new Date(opinion.createdAt).toLocaleString('ja-JP')}</span>
                                </div>
                            </div>
                            <div className="mb-3 mt-1">
                                <StanceBadge stance={opinion.stance} />
                            </div>
                            <p className="text-gray-700 mb-3 whitespace-pre-wrap">{opinion.text}</p>
                            
                            <div className="flex items-center justify-end space-x-4">
                                <button
                                onClick={() => openQuestionModal(opinion)}
                                className="flex items-center space-x-2 px-3 py-1 border border-gray-300 rounded-full text-sm font-medium text-slate-700 bg-white hover:bg-gray-100 transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                                aria-label="質問する"
                                >
                                    <ChatBubbleBottomCenterTextIcon className="h-5 w-5" />
                                    <span>質問する</span>
                                </button>
                                
                                <button
                                onClick={() => onLikeOpinion(opinion.id)}
                                className={`flex items-center space-x-2 px-3 py-1 border rounded-full text-sm font-medium transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 ${
                                    isLikedByCurrentUser
                                        ? 'border-indigo-500 bg-indigo-100 text-indigo-700'
                                        : 'border-gray-300 bg-white text-slate-700 hover:bg-gray-100'
                                }`}
                                aria-pressed={isLikedByCurrentUser}
                                >
                                    <span className={`text-lg transition-all duration-200 ease-in-out ${isLikedByCurrentUser ? 'scale-110' : 'grayscale'}`}>👍️</span>
                                    <span
                                        className={`font-semibold ${opinion.likedBy.length > 0 ? 'hover:underline cursor-pointer' : 'cursor-default'}`}
                                        onClick={(e) => {
                                            if (opinion.likedBy.length > 0) {
                                                e.stopPropagation();
                                                openLikersModal(opinion);
                                            }
                                        }}
                                        aria-label="いいねした人の数を表示"
                                    >
                                        {opinion.likedBy.length}
                                    </span>
                                </button>
                            </div>
                        </div>
                    </div>

                    {sortedQuestions.length > 0 && (
                      <div className="mt-4 pt-4 border-t border-gray-200/80 ml-4 pl-10">
                        <div className="space-y-4">
                          {sortedQuestions.map(q => (
                            <div key={q.id} className="relative">
                               <div className="absolute top-0 -left-6 w-10 flex justify-center">
                                 <div className="w-px h-full bg-slate-200"></div>
                                 <div className="w-4 h-px absolute top-5 bg-slate-200"></div>
                               </div>
                                <div className="flex items-start space-x-3">
                                  <Avatar user={q.author} />
                                  <div className="flex-1 bg-slate-50 rounded-xl p-3">
                                    <div className="flex items-center space-x-2 mb-1">
                                        <span className="text-sm font-semibold text-slate-800">{q.author.name}</span>
                                        <RoleBadge role={q.author.role} />
                                    </div>
                                    <p className="text-sm text-gray-800 whitespace-pre-wrap">{q.text}</p>
                                  </div>
                                </div>
                                <div className="flex items-center justify-between text-xs text-gray-500 mt-1 ml-14 pl-4">
                                    <span>{new Date(q.createdAt).toLocaleString('ja-JP', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                                    {currentUser.name === opinion.author.name && !q.reply && (
                                    <button onClick={() => openReplyModal(opinion, q)} className="text-xs font-medium text-indigo-600 hover:underline">返信する</button>
                                    )}
                                </div>
                                
                                {q.reply && (
                                    <div className="mt-2 ml-14 flex items-start space-x-3 pl-4 relative">
                                        <div className="absolute top-0 -left-2 w-10 flex justify-center">
                                            <div className="w-px h-full bg-slate-200"></div>
                                            <div className="w-4 h-px absolute top-5 bg-slate-200"></div>
                                        </div>
                                        <div className="flex-1 flex items-start space-x-3">
                                            <Avatar user={q.reply.author} />
                                            <div className="flex-1 bg-indigo-50/70 rounded-xl p-3">
                                                <div className="flex items-center space-x-2 mb-1">
                                                    <span className="text-sm font-semibold text-slate-800">{q.reply.author.name}</span>
                                                    <span className="text-xs text-indigo-600">(意見の投稿者)</span>
                                                </div>
                                                <p className="text-sm text-gray-800 whitespace-pre-wrap">{q.reply.text}</p>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-10 px-6 bg-gray-50 rounded-lg">
              <p className="text-gray-500">まだ意見がありません。最初の意見を投稿しましょう！</p>
            </div>
          )}
        </div>
      </div>
      
      <Modal isOpen={isLikersModalOpen} onClose={closeLikersModal} title={`「いいね！」した人 (${viewingLikersOf?.likedBy.length || 0}人)`}>
        {viewingLikersOf && viewingLikersOf.likedBy.length > 0 ? (
          <ul className="space-y-3 max-h-60 overflow-y-auto">
            {viewingLikersOf.likedBy.map((name, index) => (
              <li key={index} className="flex items-center space-x-3 bg-gray-50 p-2 rounded-md">
                <UserGroupIcon className="h-5 w-5 text-gray-500" />
                <span className="text-gray-800">{name}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-gray-500 text-center">まだ「いいね！」した人はいません。</p>
        )}
      </Modal>

      <Modal isOpen={isQuestionModalOpen} onClose={closeQuestionModal} title={`「${questioningOpinion?.author.name}」さんへの質問`}>
        {questioningOpinion && <QuestionForm onSubmit={handleQuestionSubmit} onClose={closeQuestionModal} />}
      </Modal>

      <Modal isOpen={isReplyModalOpen} onClose={closeReplyModal} title={`質問への返信`}>
        {replyingTo && <ReplyForm onSubmit={handleReplySubmit} onClose={closeReplyModal} question={replyingTo.question} />}
      </Modal>
    </>
  );
};

export default TopicDetail;