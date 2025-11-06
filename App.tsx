import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import TopicList from './components/TopicList';
import TopicDetail from './components/TopicDetail';
import UserSetup from './components/UserSetup';
import Modal from './components/Modal';
import TopicForm from './components/TopicForm';
import MeetingForm from './components/MeetingForm';
import MeetingConfirmation from './components/MeetingConfirmation';
import { Topic, User, Opinion, Stance, Question, Reply, MeetingDetails, Notification, NotificationType } from './types';

// Mock Data
const initialTopics: Topic[] = [
  {
    id: 'topic-1',
    title: '制服の廃止について',
    description: '現在の制服制度を廃止し、私服での登校を許可することについて、生徒と先生の意見を募集します。メリット・デメリットを出し合って議論しましょう。',
    author: { name: '鈴木先生', role: '先生' },
    createdAt: new Date('2023-10-26T10:00:00Z').toISOString(),
    opinions: [
      {
        id: 'opinion-1-1',
        text: '制服は毎日の服装を考えなくていいので楽です。また、生徒間の経済格差が見えにくくなるというメリットもあると思います。',
        stance: Stance.Against,
        author: { name: '佐藤 健太', role: '生徒', grade: 2 },
        createdAt: new Date('2023-10-26T11:00:00Z').toISOString(),
        likedBy: ['高橋 美咲'],
        questions: [],
      },
      {
        id: 'opinion-1-2',
        text: '私服にすることで、自己表現の機会が増え、個性を尊重する校風につながると思います。TPOを学ぶ良い機会にもなるはずです。',
        stance: Stance.For,
        author: { name: '高橋 美咲', role: '生徒', grade: 3 },
        createdAt: new Date('2023-10-26T11:30:00Z').toISOString(),
        likedBy: ['佐藤 健太', '鈴木先生'],
        questions: [
            {
                id: 'q-1-1',
                text: 'TPOを学ぶ機会とのことですが、守れない生徒が出てきた場合の指導はどう考えていますか？',
                author: { name: '鈴木先生', role: '先生' },
                createdAt: new Date('2023-10-26T14:00:00Z').toISOString(),
                reply: {
                    text: '最初は試行期間を設けて、服装のガイドラインを生徒会主体で作成するのはどうでしょうか。',
                    author: { name: '高橋 美咲', role: '生徒', grade: 3 },
                    createdAt: new Date('2023-10-26T15:00:00Z').toISOString(),
                }
            }
        ],
      },
    ],
  },
];


const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [selectedTopic, setSelectedTopic] = useState<Topic | null>(null);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  // Modal states
  const [isUserSetupModalOpen, setIsUserSetupModalOpen] = useState(false);
  const [isNewTopicModalOpen, setIsNewTopicModalOpen] = useState(false);
  const [isMeetingModalOpen, setIsMeetingModalOpen] = useState(false);
  const [topicForMeeting, setTopicForMeeting] = useState<Topic | null>(null);
  const [showMeetingConfirmation, setShowMeetingConfirmation] = useState(false);
  
  const [isMeetingMode, setIsMeetingMode] = useState(false);

  useEffect(() => {
    // Load user, topics, and notifications from localStorage
    const savedUser = localStorage.getItem('school-meeting-user');
    const savedTopics = localStorage.getItem('school-meeting-topics');

    if (savedUser) {
      setCurrentUser(JSON.parse(savedUser));
    }
    if (savedTopics) {
      setTopics(JSON.parse(savedTopics));
    } else {
      setTopics(initialTopics); // Load mock data if nothing is saved
    }
  }, []);

  // Persist data to localStorage
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('school-meeting-user', JSON.stringify(currentUser));
    }
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('school-meeting-topics', JSON.stringify(topics));
  }, [topics]);

  const addNotification = (newNotification: Omit<Notification, 'id' | 'createdAt' | 'isRead'>) => {
    const notification: Notification = {
      ...newNotification,
      id: `notif-${Date.now()}`,
      createdAt: new Date().toISOString(),
      isRead: false,
    };
    setNotifications(prev => [notification, ...prev]);
  };

  const handleSaveUser = (user: User) => {
    setCurrentUser(user);
    setIsUserSetupModalOpen(false);
  };

  const handleAddTopic = (title: string, description: string) => {
    if (!currentUser) return;
    const newTopic: Topic = {
      id: `topic-${Date.now()}`,
      title,
      description,
      author: currentUser,
      opinions: [],
      createdAt: new Date().toISOString(),
    };
    setTopics(prevTopics => [newTopic, ...prevTopics]);
    setIsNewTopicModalOpen(false);
  };
  
  const handleSelectTopicForMeeting = (topicId: string) => {
    const topic = topics.find(t => t.id === topicId);
    if (topic) {
        if(topic.author.name !== currentUser?.name){
            alert('会議を設定できるのは、議題の提案者のみです。');
            return;
        }
        setTopicForMeeting(topic);
        setIsMeetingModalOpen(true);
    }
    setIsMeetingMode(false);
  };
  
  const handleOpenMeetingModalForEdit = (topicId: string) => {
     const topic = topics.find(t => t.id === topicId);
     if (topic) {
        setTopicForMeeting(topic);
        setIsMeetingModalOpen(true);
     }
  };

  const handleScheduleMeeting = (details: MeetingDetails) => {
      if (!topicForMeeting) return;
      setTopics(prevTopics => prevTopics.map(t => 
        t.id === topicForMeeting.id ? { ...t, meeting: details } : t
      ));
      if(selectedTopic?.id === topicForMeeting.id) {
          setSelectedTopic(prev => prev ? {...prev, meeting: details} : null);
      }
      setIsMeetingModalOpen(false);
      setTopicForMeeting(null);
      setShowMeetingConfirmation(true);
      setTimeout(() => setShowMeetingConfirmation(false), 2500);
  };
  
  const handleCancelMeeting = (topicId: string) => {
      if(window.confirm('本当にこの会議をキャンセルしますか？')){
          setTopics(prevTopics => prevTopics.map(t => {
              if (t.id === topicId) {
                  const { meeting, ...rest } = t;
                  return rest;
              }
              return t;
          }));
          if(selectedTopic?.id === topicId) {
              const { meeting, ...rest } = selectedTopic;
              setSelectedTopic(rest);
          }
      }
  };

  const handleAddOpinion = (opinionData: Omit<Opinion, 'id' | 'createdAt' | 'likedBy' | 'questions' | 'author'>) => {
    if (!currentUser || !selectedTopic) return;
    const newOpinion: Opinion = {
        ...opinionData,
        id: `opinion-${Date.now()}`,
        author: currentUser,
        createdAt: new Date().toISOString(),
        likedBy: [],
        questions: [],
    };
    const updatedTopics = topics.map(topic => {
        if (topic.id === selectedTopic.id) {
            const updatedOpinions = [...topic.opinions, newOpinion];
            const updatedTopic = { ...topic, opinions: updatedOpinions };
            setSelectedTopic(updatedTopic);
            return updatedTopic;
        }
        return topic;
    });
    setTopics(updatedTopics);
  };

  const handleToggleLike = (opinionId: string) => {
    if (!currentUser || !selectedTopic) return;
    const updatedTopics = topics.map(topic => {
      if (topic.id === selectedTopic.id) {
        const updatedOpinions = topic.opinions.map(op => {
          if (op.id === opinionId) {
            const isLiked = op.likedBy.includes(currentUser.name);
            const newLikedBy = isLiked 
              ? op.likedBy.filter(name => name !== currentUser.name)
              : [...op.likedBy, currentUser.name];
            return { ...op, likedBy: newLikedBy };
          }
          return op;
        });
        const updatedTopic = { ...topic, opinions: updatedOpinions };
        setSelectedTopic(updatedTopic);
        return updatedTopic;
      }
      return topic;
    });
    setTopics(updatedTopics);
  };

  const handleAddQuestion = (opinionId: string, questionText: string) => {
    if (!currentUser || !selectedTopic) return;
    const newQuestion: Question = {
      id: `q-${Date.now()}`,
      text: questionText,
      author: currentUser,
      createdAt: new Date().toISOString(),
    };
    const updatedTopics = topics.map(topic => {
      if (topic.id === selectedTopic.id) {
        const updatedOpinions = topic.opinions.map(op => {
          if (op.id === opinionId) {
            return { ...op, questions: [...op.questions, newQuestion] };
          }
          return op;
        });
        const updatedTopic = { ...topic, opinions: updatedOpinions };
        setSelectedTopic(updatedTopic);
        return updatedTopic;
      }
      return topic;
    });
    setTopics(updatedTopics);
  };

  const handleAddReply = (opinionId: string, questionId: string, replyText: string) => {
    if (!currentUser || !selectedTopic) return;
    const newReply: Reply = {
      text: replyText,
      author: currentUser,
      createdAt: new Date().toISOString(),
    };
    const updatedTopics = topics.map(topic => {
      if (topic.id === selectedTopic.id) {
        const updatedOpinions = topic.opinions.map(op => {
          if (op.id === opinionId) {
            const updatedQuestions = op.questions.map(q => {
              if (q.id === questionId) {
                return { ...q, reply: newReply };
              }
              return q;
            });
            return { ...op, questions: updatedQuestions };
          }
          return op;
        });
        const updatedTopic = { ...topic, opinions: updatedOpinions };
        setSelectedTopic(updatedTopic);
        return updatedTopic;
      }
      return topic;
    });
    setTopics(updatedTopics);
  };
  

  if (!currentUser) {
    return <UserSetup onSave={handleSaveUser} />;
  }

  return (
    <div className="bg-amber-50 min-h-screen">
      <Header currentUser={currentUser} onOpenSettings={() => setIsUserSetupModalOpen(true)} />
      
      <main>
        {selectedTopic ? (
          <TopicDetail
            topic={selectedTopic}
            currentUser={currentUser}
            onBack={() => setSelectedTopic(null)}
            onAddOpinion={handleAddOpinion}
            onToggleLike={handleToggleLike}
            onAddQuestion={handleAddQuestion}
            onAddReply={handleAddReply}
            onEditMeeting={handleOpenMeetingModalForEdit}
            onCancelMeeting={handleCancelMeeting}
          />
        ) : (
          <TopicList
            topics={topics}
            onSelectTopic={setSelectedTopic}
            onOpenNewTopicModal={() => setIsNewTopicModalOpen(true)}
            isMeetingMode={isMeetingMode}
            onToggleMeetingMode={setIsMeetingMode}
            onSelectTopicForMeeting={handleSelectTopicForMeeting}
            currentUser={currentUser}
          />
        )}
      </main>

      <Modal isOpen={isUserSetupModalOpen} onClose={() => setIsUserSetupModalOpen(false)} title="ユーザー設定">
        <UserSetup
          onSave={handleSaveUser}
          onClose={() => setIsUserSetupModalOpen(false)}
          currentUser={currentUser}
          isModal={true}
        />
      </Modal>

      <Modal isOpen={isNewTopicModalOpen} onClose={() => setIsNewTopicModalOpen(false)} title="新しい議題を提案">
        <TopicForm onAddTopic={handleAddTopic} onClose={() => setIsNewTopicModalOpen(false)} />
      </Modal>
      
      <Modal isOpen={isMeetingModalOpen} onClose={() => setIsMeetingModalOpen(false)} title={`「${topicForMeeting?.title}」の会議設定`}>
        {topicForMeeting && (
          <MeetingForm 
            topic={topicForMeeting}
            onSchedule={handleScheduleMeeting}
            onClose={() => setIsMeetingModalOpen(false)}
            initialDetails={topicForMeeting.meeting}
          />
        )}
      </Modal>

      {showMeetingConfirmation && <MeetingConfirmation />}
    </div>
  );
};

export default App;