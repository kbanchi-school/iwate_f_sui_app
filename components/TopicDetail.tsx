import React, { useState, useMemo } from 'react';
import { Topic, User, Opinion, Stance, Question, Reply, MeetingDetails } from '../types';
import OpinionForm from './OpinionForm';
import { 
    ArrowLeftIcon, 
    HandThumbUpIcon, 
    ChatBubbleIcon, 
    PaperAirplaneIcon,
    CalendarDaysIcon,
    ClockIcon,
    MapPinIcon,
    LinkIcon,
    PencilSquareIcon,
    TrashIcon
} from './icons';
import { isContentInappropriate } from '../utils/moderation';

interface TopicDetailProps {
  topic: Topic;
  currentUser: User;
  onBack: () => void;
  onAddOpinion: (opinion: Omit<Opinion, 'id' | 'createdAt' | 'likedBy' | 'questions' | 'author'>) => void;
  onToggleLike: (opinionId: string) => void;
  onAddQuestion: (opinionId: string, questionText: string) => void;
  onAddReply: (opinionId: string, questionId: string, replyText: string) => void;
  onEditMeeting: (topicId: string) => void;
  onCancelMeeting: (topicId: string) => void;
}

const AVATAR_COLORS = [
  'bg-red-500', 'bg-orange-500', 'bg-amber-500', 'bg-yellow-500', 
  'bg-lime-500', 'bg-green-500', 'bg-emerald-500', 'bg-teal-500', 
  'bg-cyan-500', 'bg-sky-500', 'bg-blue-500', 'bg-indigo-500', 
  'bg-violet-500', 'bg-purple-500', 'bg-fuchsia-500', 'bg-pink-500', 'bg-rose-500'
];

const getAvatarColor = (name: string) => {
  const charCodeSum = name.split('').reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return AVATAR_COLORS[charCodeSum % AVATAR_COLORS.length];
};

const Avatar: React.FC<{ user: User }> = ({ user }) => (
  <div className={`w-10 h-10 rounded-full flex-shrink-0 flex items-center justify-center text-white font-bold ${getAvatarColor(user.name)}`}>
    {user.name.charAt(0)}
  </div>
);

const RoleBadge: React.FC<{ role: '先生' | '生徒' }> = ({ role }) => {
    const isTeacher = role === '先生';
    return (
        <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${isTeacher ? 'bg-indigo-100 text-indigo-800' : 'bg-gray-100 text-gray-700'}`}>
            {role}
        </span>
    );
};

const StanceBadge: React.FC<{ stance: Stance }> = ({ stance }) => {
  const stanceStyles: Record<Stance, string> = {
    [Stance.For]: 'bg-blue-100 text-blue-800 border-blue-200',
    [Stance.Against]: 'bg-red-100 text-red-800 border-red-200',
    [Stance.Neutral]: 'bg-gray-100 text-gray-800 border-gray-200',
  };
  return (
    <span className={`px-2.5 py-1 text-xs font-semibold rounded-full border ${stanceStyles[stance]}`}>
      {stance}
    </span>
  );
};

const UserInfo: React.FC<{user: User, date: string}> = ({user, date}) => (
    <div className="flex items-center space-x-2">
        <p className="font-semibold text-gray-800">{user.name}</p>
        <RoleBadge role={user.role} />
        {user.role === '生徒' && user.grade && (
            <span className="text-xs text-gray-500">({user.grade}年)</span>
        )}
        <span className="text-xs text-gray-400">&middot;</span>
        <p className="text-xs text-gray-500">{new Date(date).toLocaleString('ja-JP')}</p>
    </div>
);

const MeetingInfo: React.FC<{meeting: MeetingDetails, topicAuthor: User, currentUser: User, onEdit: () => void, onCancel: () => void}> = ({meeting, topicAuthor, currentUser, onEdit, onCancel}) => (
    <div className="bg-white p-5 rounded-lg border border-gray-200 mb-8">
        <div className="flex justify-between items-start">
            <div>
                <h3 className="text-lg font-semibold text-gray-800 flex items-center">
                    <CalendarDaysIcon className="h-6 w-6 mr-2 text-indigo-500"/>
                    会議の予定
                </h3>
            </div>
            {currentUser.name === topicAuthor.name && (
                <div className="flex space-x-2">
                    <button onClick={onEdit} className="p-2 text-gray-500 hover:bg-gray-100 hover:text-indigo-600 rounded-md"><PencilSquareIcon className="h-5 w-5"/></button>
                    <button onClick={onCancel} className="p-2 text-gray-500 hover:bg-red-50 hover:text-red-600 rounded-md"><TrashIcon className="h-5 w-5"/></button>
                </div>
            )}
        </div>
        <div className="mt-4 pl-8 space-y-3 text-gray-700">
            <div className="flex items-center space-x-3">
                <ClockIcon className="h-5 w-5 text-gray-400" />
                <span>{new Date(meeting.dateTime).toLocaleString('ja-JP', { dateStyle: 'long', timeStyle: 'short' })}</span>
            </div>
            <div className="flex items-center space-x-3">
                {meeting.method === 'オンライン' ? <LinkIcon className="h-5 w-5 text-gray-400" /> : <MapPinIcon className="h-5 w-5 text-gray-400" />}
                <span className="truncate">{meeting.location}</span>
            </div>
        </div>
    </div>
);


const TopicDetail: React.FC<TopicDetailProps> = ({
  topic, currentUser, onBack, onAddOpinion, onToggleLike, onAddQuestion, onAddReply, onEditMeeting, onCancelMeeting
}) => {
  const [activeQuestionForms, setActiveQuestionForms] = useState<Record<string, string>>({}); 
  const [activeReplyForms, setActiveReplyForms] = useState<Record<string, string>>({});
  const [isChecking, setIsChecking] = useState<Record<string, boolean>>({});
  const [error, setError] = useState<Record<string, string>>({});
  
  const opinionsByStance = useMemo(() => {
    return topic.opinions.reduce((acc, opinion) => {
      acc[opinion.stance] = [...(acc[opinion.stance] || []), opinion];
      return acc;
    }, {} as Record<Stance, Opinion[]>);
  }, [topic.opinions]);

  const sortedStances = [Stance.For, Stance.Against, Stance.Neutral];
  
  const handleFormSubmit = async (id: string, text: string, action: (text: string) => void) => {
    setError(prev => ({ ...prev, [id]: '' }));
    setIsChecking(prev => ({ ...prev, [id]: true }));
    if(await isContentInappropriate(text)) {
      setError(prev => ({ ...prev, [id]: '不適切な言葉が含まれているため、投稿できません。' }));
      setIsChecking(prev => ({ ...prev, [id]: false }));
      return;
    }
    action(text);
    setIsChecking(prev => ({ ...prev, [id]: false }));
  }


  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 lg:p-8">
      <header className="mb-6">
        <button
          onClick={onBack}
          className="inline-flex items-center text-sm font-medium text-gray-600 hover:text-indigo-600 mb-4 group"
        >
          <ArrowLeftIcon className="h-4 w-4 mr-2 transition-transform group-hover:-translate-x-1" />
          議題一覧に戻る
        </button>
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 break-words">{topic.title}</h1>
        <p className="mt-3 text-gray-600">{topic.description}</p>
        <div className="mt-4 flex items-center space-x-2">
            <p className="text-sm text-gray-500">提案者:</p>
            <UserInfo user={topic.author} date={topic.createdAt} />
        </div>
      </header>

      <main>
        {topic.meeting && <MeetingInfo 
            meeting={topic.meeting}
            topicAuthor={topic.author}
            currentUser={currentUser}
            onEdit={() => onEditMeeting(topic.id)}
            onCancel={() => onCancelMeeting(topic.id)}
        />}
        
        <OpinionForm onSubmit={onAddOpinion} />

        <div className="space-y-10">
          {sortedStances.map(stance => (
            opinionsByStance[stance] && opinionsByStance[stance].length > 0 && (
              <section key={stance}>
                <div className="flex items-center mb-4">
                  <StanceBadge stance={stance} />
                  <span className="ml-3 font-semibold text-gray-700">({opinionsByStance[stance].length})</span>
                  <div className="flex-grow h-px bg-gray-200 ml-4"></div>
                </div>
                <div className="space-y-6">
                  {opinionsByStance[stance].map(opinion => (
                    <article key={opinion.id} className="bg-white p-5 rounded-xl shadow-sm border border-gray-200">
                      <div className="flex items-start space-x-4">
                        <Avatar user={opinion.author} />
                        <div className="flex-grow">
                          <UserInfo user={opinion.author} date={opinion.createdAt} />
                          <p className="mt-2 text-gray-800 whitespace-pre-wrap">{opinion.text}</p>
                          
                          <div className="mt-4 flex items-center space-x-4 text-sm">
                            <button onClick={() => onToggleLike(opinion.id)} className={`flex items-center space-x-1.5 group ${opinion.likedBy.includes(currentUser.name) ? 'text-indigo-600 font-semibold' : 'text-gray-500 hover:text-indigo-600'}`}>
                              <HandThumbUpIcon className={`h-5 w-5 transition-transform group-hover:scale-110 ${opinion.likedBy.includes(currentUser.name) ? '' : 'text-gray-400 group-hover:text-indigo-500'}`}/>
                              <span>{opinion.likedBy.length}</span>
                            </button>
                             <div className="flex items-center space-x-1.5 text-gray-500">
                                <ChatBubbleIcon className="h-5 w-5 text-gray-400" />
                                <span>{opinion.questions.length}</span>
                             </div>
                          </div>
                          
                          <div className="mt-5 space-y-4">
                            {opinion.questions.map(q => (
                                <div key={q.id} className="flex space-x-3">
                                    <div className="flex flex-col items-center">
                                        <Avatar user={q.author} />
                                        {q.reply && <div className="w-px h-full bg-gray-200 my-1"></div>}
                                    </div>
                                    <div className="flex-grow">
                                        <div className="bg-gray-50 p-3 rounded-lg border border-gray-200/80">
                                            <UserInfo user={q.author} date={q.createdAt}/>
                                            <p className="text-sm text-gray-800 mt-1">{q.text}</p>
                                        </div>
                                        {q.reply && (
                                            <div className="flex space-x-3 mt-3">
                                                <Avatar user={q.reply.author} />
                                                <div className="bg-indigo-50 p-3 rounded-lg border border-indigo-200/80 flex-grow">
                                                    <UserInfo user={q.reply.author} date={q.reply.createdAt}/>
                                                    <p className="text-sm text-indigo-900 mt-1">{q.reply.text}</p>
                                                </div>
                                            </div>
                                        )}
                                        {!q.reply && currentUser.name === opinion.author.name && (
                                            <form onSubmit={(e) => {
                                                e.preventDefault();
                                                const replyText = activeReplyForms[q.id];
                                                if(replyText && replyText.trim()) {
                                                    handleFormSubmit(`reply-${q.id}`, replyText.trim(), (text) => {
                                                        onAddReply(opinion.id, q.id, text);
                                                        setActiveReplyForms(prev => ({...prev, [q.id]: ''}));
                                                    });
                                                }
                                            }} className="mt-3 flex items-center space-x-2">
                                                <input type="text" placeholder="返信する..." value={activeReplyForms[q.id] || ''} onChange={(e) => setActiveReplyForms(prev => ({...prev, [q.id]: e.target.value}))} disabled={isChecking[`reply-${q.id}`]} className="block w-full text-sm rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 disabled:bg-gray-50"/>
                                                <button type="submit" className="p-2 rounded-full text-indigo-600 hover:bg-indigo-100 disabled:opacity-50 disabled:cursor-not-allowed" disabled={isChecking[`reply-${q.id}`] || !activeReplyForms[q.id] || !activeReplyForms[q.id].trim()}>
                                                    <PaperAirplaneIcon className="h-5 w-5"/>
                                                </button>
                                            </form>
                                        )}
                                        {error[`reply-${q.id}`] && <p className="text-red-500 text-xs mt-1">{error[`reply-${q.id}`]}</p>}
                                    </div>
                                </div>
                            ))}
                            <form onSubmit={(e) => {
                                e.preventDefault();
                                const questionText = activeQuestionForms[opinion.id];
                                if(questionText && questionText.trim()) {
                                    handleFormSubmit(`question-${opinion.id}`, questionText.trim(), (text) => {
                                        onAddQuestion(opinion.id, text);
                                        setActiveQuestionForms(prev => ({...prev, [opinion.id]: ''}));
                                    });
                                }
                             }} className="flex items-center space-x-3 pt-2">
                                <Avatar user={currentUser} />
                                <div className="flex-grow">
                                    <input type="text" placeholder="この意見について質問する..." value={activeQuestionForms[opinion.id] || ''} onChange={(e) => setActiveQuestionForms(prev => ({...prev, [opinion.id]: e.target.value}))} disabled={isChecking[`question-${opinion.id}`]} className="block w-full text-sm rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 disabled:bg-gray-50"/>
                                    {error[`question-${opinion.id}`] && <p className="text-red-500 text-xs mt-1">{error[`question-${opinion.id}`]}</p>}
                                </div>
                                <button type="submit" className="p-2 rounded-full text-indigo-600 hover:bg-indigo-100 disabled:opacity-50 disabled:cursor-not-allowed" disabled={isChecking[`question-${opinion.id}`] || !activeQuestionForms[opinion.id] || !activeQuestionForms[opinion.id].trim()}>
                                    <PaperAirplaneIcon className="h-5 w-5"/>
                                </button>
                            </form>
                          </div>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            )
          ))}
        </div>
      </main>
    </div>
  );
};

export default TopicDetail;
