import React, { useEffect, useMemo, useState } from 'react';
import api from '../../services/api';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

const CLASS_ID = 'class101';

export default function LiveAnalyticsPanel() {
  const [sessions, setSessions] = useState([]);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get(`/api/quizzes/session/list/${CLASS_ID}`, { params: { limit: 20 } });
        setSessions(Array.isArray(data?.sessions) ? data.sessions : []);
      } catch {
        setSessions([]);
      }
    })();
  }, []);

  const series = useMemo(() => {
    return sessions.slice(-10).map(s => ({
      time: s.startAt ? new Date(s.startAt).toLocaleTimeString() : '',
      avg: s.averageScore || 0,
      subs: s.totalSubmissions || 0,
    }));
  }, [sessions]);

  return (
    <div className="h-full flex flex-col">
      <div className="pb-2 border-b border-gray-200 dark:border-gray-800"><div className="font-semibold text-sm">Live Analytics</div></div>
      <div className="flex-1 overflow-y-auto py-3 space-y-4">
        <div className="text-xs text-gray-500 dark:text-gray-400">Average score and submissions across recent sessions</div>
        <div className="h-56 rounded-xl border border-gray-200 dark:border-gray-800 p-2">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={series} margin={{ left: 12, right: 12 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" tickLine={false} axisLine={false} />
              <YAxis tickLine={false} axisLine={false} />
              <Tooltip />
              <Line type="monotone" dataKey="avg" stroke="#6366F1" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
