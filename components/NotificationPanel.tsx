
// Fix: Providing an implementation for the NotificationPanel component.
import React from 'react';
import { BellIcon } from './icons';

const NotificationPanel: React.FC = () => {
    return (
        <div className="p-4 bg-white rounded-lg shadow-md border">
            <h3 className="font-semibold flex items-center text-slate-800 text-lg border-b pb-2 mb-4">
                <BellIcon className="h-5 w-5 mr-2 text-indigo-600" />
                通知
            </h3>
            <div className="mt-4 text-center text-gray-500 py-8">
                <p>通知はまだありません。</p>
            </div>
        </div>
    );
}

export default NotificationPanel;
