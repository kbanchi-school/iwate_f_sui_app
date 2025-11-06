
import React from 'react';
import { CheckBadgeIcon } from './icons';

const MeetingConfirmation: React.FC = () => {
    return (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex justify-center items-center p-4 animate-fade-in">
            <div className="bg-white rounded-xl shadow-2xl p-8 text-center transform animate-scale-in">
                <CheckBadgeIcon className="h-16 w-16 text-green-500 mx-auto animate-pulse" />
                <h2 className="text-3xl font-bold text-slate-800 mt-4">会議決定！！</h2>
                <p className="text-slate-500 mt-2">関係者に通知が送信されます。</p>
            </div>
            <style>{`
                @keyframes fade-in {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }
                @keyframes scale-in {
                    from { transform: scale(0.9); opacity: 0; }
                    to { transform: scale(1); opacity: 1; }
                }
                .animate-fade-in { animation: fade-in 0.3s ease-out forwards; }
                .animate-scale-in { animation: scale-in 0.4s ease-out forwards; }
            `}</style>
        </div>
    );
};

export default MeetingConfirmation;
