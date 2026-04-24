import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useLiveClass } from '../../context/LiveClassContext.jsx';
import { PlayCircle, MessageSquare, CheckCircle2, Megaphone, XCircle } from 'lucide-react';

export default function LiveControls({ onStartQuiz, onViewQueries }) {
  const { isActive, role, endClass, announce } = useLiveClass();
  const navigate = useNavigate();

  if (!isActive) return null;

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40">
      <div className="rounded-full shadow-lg border border-gray-200 dark:border-gray-800 bg-white/90 dark:bg-gray-900/90 backdrop-blur px-3 py-2 flex items-center gap-2">
        {role === 'teacher' && (
          <>
            <button onClick={onStartQuiz} className="px-3 py-1.5 rounded-full text-sm bg-indigo-600 hover:bg-indigo-700 text-white flex items-center gap-1"><PlayCircle size={16}/> Start Quiz</button>
            <button onClick={onViewQueries} className="px-3 py-1.5 rounded-full text-sm bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 flex items-center gap-1"><CheckCircle2 size={16}/> View Queries</button>
            <button onClick={() => { const text = window.prompt('Announcement'); if (text) announce(text); }} className="px-3 py-1.5 rounded-full text-sm bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 flex items-center gap-1"><Megaphone size={16}/> Announce</button>
            <button onClick={endClass} className="px-3 py-1.5 rounded-full text-sm bg-red-600 hover:bg-red-700 text-white flex items-center gap-1"><XCircle size={16}/> End Class</button>
          </>
        )}
        {role !== 'teacher' && (
          <button onClick={() => navigate('/classroom/live/chat')} className="px-3 py-1.5 rounded-full text-sm bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 flex items-center gap-1"><MessageSquare size={16}/> Chat</button>
        )}
      </div>
    </div>
  );
}
