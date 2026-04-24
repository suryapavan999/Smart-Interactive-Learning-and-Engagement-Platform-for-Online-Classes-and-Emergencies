import React from 'react';
import { useLocation } from 'react-router-dom';
import { LayoutDashboard, MessageSquare, MessageCircle, Video, ListChecks, BarChart3, Bell } from 'lucide-react';

const teacherItems = [
  { label: 'Dashboard', to: '/teacher-dashboard', icon: LayoutDashboard },
  { label: 'Classroom', to: '/classroom', icon: MessageSquare },
  { label: 'Queries', to: '/queries', icon: MessageCircle },
  { label: 'Quizzes', to: '/quiz', icon: ListChecks },
  { label: 'Analytics', to: '/analytics', icon: BarChart3 },
];

const studentItems = [
  { label: 'Dashboard', to: '/student-dashboard', icon: LayoutDashboard },
  { label: 'Live Class', to: '/classroom/live', icon: Video, live: true },
  { label: 'My Queries', to: '/queries', icon: MessageCircle },
  { label: 'Quizzes', to: '/quiz', icon: ListChecks },
  { label: 'Announcements', to: '/announcements', icon: Bell },
];

export default function NavLinks({ role, liveActive, variant = 'desktop', onNavigate }) {
  const location = useLocation();
  const items = (role || '').toLowerCase() === 'teacher' ? teacherItems : studentItems;
  const isDesktop = variant === 'desktop';

  const baseWrapper = isDesktop
    ? 'hidden md:flex items-center gap-1'
    : 'flex flex-col gap-1 w-full mt-4';

  return (
    <div className={baseWrapper}>
      {items.map((item) => {
        const active = location.pathname === item.to || location.pathname.startsWith(item.to + '/');
        const Icon = item.icon;
        return (
          <button
            key={item.label}
            onClick={() => onNavigate?.(item.to)}
            className={`group relative inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium transition-colors transition-transform ${
              active
                ? 'text-indigo-600 dark:text-indigo-300 bg-indigo-50/80 dark:bg-indigo-500/10'
                : 'text-gray-600 dark:text-gray-300 hover:text-indigo-600 hover:bg-gray-100 dark:hover:bg-gray-800'
            }`}
          >
            <Icon size={16} className="shrink-0" />
            <span className="relative">
              {item.label}
              <span className="absolute left-0 -bottom-0.5 h-[2px] w-0 bg-indigo-500 rounded-full transition-all group-hover:w-full" />
            </span>
            {item.live && (
              <span
                className={`ml-1 flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                  liveActive
                    ? 'border-emerald-500/40 text-emerald-600 dark:text-emerald-400 bg-emerald-500/5'
                    : 'border-gray-300/60 text-gray-500 dark:text-gray-400 bg-gray-100/50 dark:bg-gray-800/60'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    liveActive ? 'bg-emerald-500 animate-pulse' : 'bg-gray-400'
                  }`}
                />
                {liveActive ? 'Online' : 'Offline'}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
