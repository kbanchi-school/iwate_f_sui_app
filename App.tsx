// Fix: Implementing the main App component with state management, handlers, and mock data.
import React, { useState, useEffect } from 'react';
import { Topic, Opinion, Stance, User, MeetingDetails, Question, Reply, UserRole } from './types';
import Header from './components/Header';
import TopicList from './components/TopicList';
import TopicDetail from './components/TopicDetail';
import Modal from './components/Modal';
import TopicForm from './components/TopicForm';
import MeetingForm from './components/MeetingForm';
import UserSetup from './components/UserSetup';

// Mock Data
const initialUsers: { [key: string]: User } = {
  teacher: { name: '田中 先生', role: '先生' },
  student1: { name: '山田 太郎', role: '生徒' },
  student2: { name: '鈴木 花子', role: '生徒' },
  student3: { name: '佐藤 次郎', role: '生徒' },
  student4: { name: '伊藤 さくら', role: '生徒' },
};

const initialTopics: Topic[] = [
  {
    id: 'topic-1',
    title: '文化祭の出し物について',
    description: '今年の文化祭で、私たちのクラスがどんな出し物をするか決めたいと思います。カフェ、お化け屋敷、演劇など、色々な案があると思いますが、みんなの意見を聞かせてください。',
    author: initialUsers.student2,
    opinions: [
      {
        id: 'opinion-1-1',
        text: 'カフェがいいと思います！準備も比較的簡単だし、みんなで協力して内装を考えたり、メニューを決めたりするのが楽しそうです。',
        stance: Stance.For,
        author: initialUsers.student3,
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(),
        likedBy: [initialUsers.student1.name, initialUsers.student4.name],
        questions: [],
      },
      {
        id: 'opinion-1-2',
        text: 'お化け屋敷は準備が大変そうだけど、一番盛り上がるんじゃないかな？みんなで怖がらせる役と驚く役をやるの、絶対楽しい！',
        stance: Stance.For,
        author: initialUsers.student4,
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 1).toISOString(),
        likedBy: [initialUsers.student2.name],
        questions: [
            {
                id: 'q-1-2-1',
                text: 'お化け屋敷、面白そうですね！具体的にどんなお化けを出すか、何かアイデアはありますか？',
                author: initialUsers.student1,
                createdAt: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString(),
            }
        ],
      },
    ],
  },
  {
    id: 'topic-2',
    title: 'クラスTシャツのデザイン',
    description: '体育祭で着るクラスTシャツのデザインを募集します。背中にクラス全員の名前を入れるかどうか、色はどうするかなど、アイデアを出し合って最高のTシャツを作りましょう！',
    author: initialUsers.teacher,
    opinions: [],
    meeting: {
        method: '対面',
        location: '3階 多目的室',
        dateTime: new Date(Date.now() + 1000 * 60 * 60 * 24 * 5).toISOString(),
    }
  },
];


function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [topics, setTopics] = useState<Topic[]>(initialTopics);
  const [selectedTopic, setSelectedTopic] = useState<Topic | null>(null);
  const [isNewTopicModalOpen, setIsNewTopicModalOpen] = useState(false);
  const [isMeetingMode, setIsMeetingMode] = useState(false);
  const [topicForMeetingId, setTopicForMeetingId] = useState<string | null>(null);
  const [isUserSetupModalOpen, setIsUserSetupModalOpen] = useState(false);

  useEffect(() => {
    try {
      const savedUser = localStorage.getItem('school_debate_user');
      if (savedUser) {
        setCurrentUser(JSON.parse(savedUser));
      }
    } catch (error) {
      console.error("Failed to parse user data from localStorage", error);
      localStorage.removeItem('school_debate_user');
    }
  }, []);

  const saveCurrentUser = (user: User) => {
    try {
      localStorage.setItem('school_debate_user', JSON.stringify(user));
      setCurrentUser(user);
    } catch (error) {
      console.error("Failed to save user data to localStorage", error);
    }
  };

  const handleSaveUserSettings = (user: User) => {
    saveCurrentUser(user);
    setIsUserSetupModalOpen(false);
  };

  const handleSelectTopic = (topic: Topic) => {
    setSelectedTopic(topic);
    setIsMeetingMode(false);
  };

  const handleBackToList = () => {
    setSelectedTopic(null);
  };

  const handleAddTopic = (title: string, description: string) => {
    if (!currentUser) return;
    const newTopic: Topic = {
      id: `topic-${Date.now()}`,
      title,
      description,
      author: currentUser,
      opinions: [],
    };
    setTopics(prevTopics => [newTopic, ...prevTopics]);
  };
  
  const handleAddOpinion = (opinionData: Omit<Opinion, 'id' | 'createdAt' | 'likedBy' | 'questions' | 'author'>) => {
    if (!selectedTopic || !currentUser) return;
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
        return { ...topic, opinions: [...topic.opinions, newOpinion] };
      }
      return topic;
    });

    setTopics(updatedTopics);
    setSelectedTopic(updatedTopics.find(t => t.id === selectedTopic.id) || null);
  };

  const handleLikeOpinion = (opinionId: string) => {
    if (!selectedTopic || !currentUser) return;
    
    const updatedTopics = topics.map(topic => {
      if (topic.id === selectedTopic.id) {
        const updatedOpinions = topic.opinions.map(opinion => {
          if (opinion.id === opinionId) {
            const isLiked = opinion.likedBy.includes(currentUser.name);
            const newLikedBy = isLiked
              ? opinion.likedBy.filter(name => name !== currentUser.name)
              : [...opinion.likedBy, currentUser.name];
            return { ...opinion, likedBy: newLikedBy };
          }
          return opinion;
        });
        return { ...topic, opinions: updatedOpinions };
      }
      return topic;
    });

    setTopics(updatedTopics);
    setSelectedTopic(updatedTopics.find(t => t.id === selectedTopic.id) || null);
  };

  const handleAddQuestion = (opinionId: string, questionText: string) => {
    if (!selectedTopic || !currentUser) return;
    
    const newQuestion: Question = {
        id: `question-${Date.now()}`,
        text: questionText,
        author: currentUser,
        createdAt: new Date().toISOString(),
    };

    const updatedTopics = topics.map(topic => {
        if (topic.id === selectedTopic.id) {
            const updatedOpinions = topic.opinions.map(opinion => {
                if (opinion.id === opinionId) {
                    return { ...opinion, questions: [...opinion.questions, newQuestion] };
                }
                return opinion;
            });
            return { ...topic, opinions: updatedOpinions };
        }
        return topic;
    });

    setTopics(updatedTopics);
    setSelectedTopic(updatedTopics.find(t => t.id === selectedTopic.id) || null);
  };

  const handleAddReply = (opinionId: string, questionId: string, replyText: string) => {
    if (!selectedTopic || !currentUser) return;

    const newReply: Reply = {
        text: replyText,
        author: currentUser,
        createdAt: new Date().toISOString(),
    };

    const updatedTopics = topics.map(topic => {
        if (topic.id === selectedTopic.id) {
            const updatedOpinions = topic.opinions.map(opinion => {
                if (opinion.id === opinionId) {
                    const updatedQuestions = opinion.questions.map(q => {
                        if (q.id === questionId) {
                            return { ...q, reply: newReply };
                        }
                        return q;
                    });
                    return { ...opinion, questions: updatedQuestions };
                }
                return opinion;
            });
            return { ...topic, opinions: updatedOpinions };
        }
        return topic;
    });

    setTopics(updatedTopics);
    setSelectedTopic(updatedTopics.find(t => t.id === selectedTopic.id) || null);
  };

  const handleSetMeeting = (details: MeetingDetails) => {
    if (!topicForMeetingId) return;
    
    const updatedTopics = topics.map(topic => {
      if (topic.id === topicForMeetingId) {
        return { ...topic, meeting: details };
      }
      return topic;
    });

    setTopics(updatedTopics);
    setTopicForMeetingId(null);
    setIsMeetingMode(false);
  };
  
  const handleSelectTopicForMeeting = (topicId: string) => {
    if (!currentUser) return;
    const topic = topics.find(t => t.id === topicId);
    if (topic && topic.author.name === currentUser.name) {
        setTopicForMeetingId(topicId);
    } else {
        alert('会議を設定できるのは、議題の提案者のみです。');
    }
  };

  const topicForMeeting = topics.find(t => t.id === topicForMeetingId) || null;
  
  if (!currentUser) {
    return <UserSetup onSave={saveCurrentUser} />;
  }

  return (
    <div className="bg-gradient-to-br from-slate-100 via-white to-blue-100 min-h-screen font-sans">
      <Header 
        currentUser={currentUser}
        onOpenSettings={() => setIsUserSetupModalOpen(true)}
      />
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        {selectedTopic ? (
          <TopicDetail
            topic={selectedTopic}
            onBack={handleBackToList}
            onAddOpinion={handleAddOpinion}
            onLikeOpinion={handleLikeOpinion}
            onAddQuestion={handleAddQuestion}
            onAddReply={handleAddReply}
            currentUser={currentUser}
          />
        ) : (
          <TopicList
            topics={topics}
            onSelectTopic={handleSelectTopic}
            onOpenNewTopicModal={() => setIsNewTopicModalOpen(true)}
            isMeetingMode={isMeetingMode}
            onToggleMeetingMode={setIsMeetingMode}
            onSelectTopicForMeeting={handleSelectTopicForMeeting}
            currentUser={currentUser}
          />
        )}
      </main>
      
      <Modal
        isOpen={isNewTopicModalOpen}
        onClose={() => setIsNewTopicModalOpen(false)}
        title="新しい議題を提案"
      >
        <TopicForm
          onAddTopic={handleAddTopic}
          onClose={() => setIsNewTopicModalOpen(false)}
        />
      </Modal>

      <Modal
        isOpen={!!topicForMeeting}
        onClose={() => setTopicForMeetingId(null)}
        title="会議を設定"
      >
        {topicForMeeting && (
            <MeetingForm
                topicTitle={topicForMeeting.title}
                onSubmit={handleSetMeeting}
                onClose={() => setTopicForMeetingId(null)}
            />
        )}
      </Modal>

      <Modal
        isOpen={isUserSetupModalOpen}
        onClose={() => setIsUserSetupModalOpen(false)}
        title="ユーザー設定の変更"
      >
        <UserSetup
          onSave={handleSaveUserSettings}
          onClose={() => setIsUserSetupModalOpen(false)}
          currentUser={currentUser}
          isModal={true}
        />
      </Modal>

    </div>
  );
}

export default App;