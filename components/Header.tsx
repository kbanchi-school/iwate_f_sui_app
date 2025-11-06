
// Fix: Providing an implementation for the Header component.
import React, { useState } from 'react';
import { User } from '../types';
import { BellIcon, UserCircleIcon, AcademicCapIcon } from './icons';
import NotificationPanel from './NotificationPanel';

interface HeaderProps {
  currentUser: User;
  onOpenSettings: () => void;
}

const Header: React.FC<HeaderProps> = ({ currentUser, onOpenSettings }) => {
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const unreadCount = 0; // Placeholder for notification count

  return (
    <header className="bg-white/80 backdrop-blur-lg shadow-sm sticky top-0 z-40 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-3">
             <AcademicCapIcon className="h-8 w-8 text-indigo-500"/>
             <h1 className="text-2xl font-bold text-slate-800 tracking-tight">
                学校会議
             </h1>
          </div>

          <div className="flex items-center space-x-4">
            <div className="relative">
              <button
                onClick={() => setIsNotificationsOpen(prev => !prev)}
                className="p-2 rounded-full text-slate-500 hover:text-slate-700 hover:bg-slate-200/60 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white focus:ring-indigo-500"
                aria-label="通知を開く"
              >
                <BellIcon className="h-6 w-6" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-xs font-medium text-white">
                    {unreadCount}
                  </span>
                )}
              </button>
              {isNotificationsOpen && (
                 <div 
                   className="absolute right-0 mt-2 w-80 sm:w-96 origin-top-right rounded-md shadow-lg"
                   onClick={() => setIsNotificationsOpen(false)}
                 >
                    <NotificationPanel />
                 </div>
              )}
            </div>

            <div className="h-8 w-px bg-slate-200" aria-hidden="true"></div>

            <button
              onClick={onOpenSettings}
              className="flex items-center space-x-2 text-slate-600 group p-2 rounded-lg hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white focus:ring-indigo-500"
              aria-label="ユーザー設定を開く"
            >
              <UserCircleIcon className="h-8 w-8 text-slate-400 group-hover:text-indigo-500" />
              <div className="text-left hidden sm:block">
                <p className="text-sm font-semibold text-slate-800">
                  {currentUser.name}
                  {currentUser.role === '生徒' && currentUser.grade && ` (${currentUser.grade}年)`}
                </p>
                <p className="text-xs text-slate-500">{currentUser.role}</p>
              </div>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
