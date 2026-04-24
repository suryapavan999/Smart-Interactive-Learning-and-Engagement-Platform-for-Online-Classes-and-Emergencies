import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { FaChartBar } from 'react-icons/fa';
import Sidebar from '../components/Sidebar';
import Loader from '../components/Loader';
import api from '../services/api';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';
import QuizAttemptDetailModal from '../components/QuizAttemptDetailModal';

const CLASS_ID = 'class101';

export default function QuizHistory() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sessions, setSessions] = useState([]);
  const [filterSession, setFilterSession] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailId, setDetailId] = useState(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const studentId = localStorage.getItem('userId') || 'demo-student';
        const { data } = await api.get(`/api/quizzes/results/student/${CLASS_ID}`, { params: { studentId } });
        setItems(Array.isArray(data?.results) ? data.results : []);
      } catch (e) {
        setItems([]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  useEffect(() => {
    // fetch recent sessions for nicer labels
    (async () => {
      try {
        const { data } = await api.get(`/api/quizzes/session/list/${CLASS_ID}`, { params: { limit: 50 } });
        setSessions(Array.isArray(data?.sessions) ? data.sessions : []);
      } catch {
        setSessions([]);
      }
    })();
  }, []);

  const filtered = useMemo(() => {
    let list = items.slice();
    if (filterSession !== 'all') {
      list = list.filter(i => String(i.quizSessionId) === String(filterSession));
    }
    if (startDate) {
      const s = new Date(startDate);
      list = list.filter(i => new Date(i.submittedAt) >= s);
    }
    if (endDate) {
      const e = new Date(endDate);
      // include endDate entire day
      e.setHours(23,59,59,999);
      list = list.filter(i => new Date(i.submittedAt) <= e);
    }
    return list;
  }, [items, filterSession, startDate, endDate]);

  const attempts = filtered.length;
  const avg = attempts ? Math.round(filtered.reduce((s, r) => s + (r.percent || 0), 0) / attempts) : 0;
  const best = attempts ? Math.max(...filtered.map(i => i.percent || 0)) : 0;
  const last = filtered[0]?.percent || 0;

  const chartData = filtered.slice().reverse().map((r, idx) => ({
    attempt: idx + 1,
    percent: r.percent || 0,
  }));

  return (
    <div className="min-h-[calc(100vh-56px)] flex">
      <Sidebar />
      <div className="flex-1 p-4 sm:p-6 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-950 dark:to-gray-900">
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 rounded-lg bg-gradient-to-br from-indigo-600 to-purple-600">
                <FaChartBar className="text-white text-xl" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">Quiz History</h1>
                <p className="text-sm text-gray-500 dark:text-gray-400">Your past quiz session results</p>
              </div>
            </div>
          </div>

          {loading ? (
            <Loader label="Loading history..." />
          ) : (
            <div className="space-y-6">
              {/* Filters */}
              <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4">
                <div className="flex flex-wrap gap-3 items-end">
                  <div>
                    <div className="text-xs text-gray-500 mb-1">Session</div>
                    <select value={filterSession} onChange={(e)=>setFilterSession(e.target.value)} className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950">
                      <option value="all">All</option>
                      {Array.from(new Set(items.map(i => String(i.quizSessionId)))).map(id => (
                        <option key={id} value={id}>
                          {(() => {
                            const meta = sessions.find(s => String(s.sessionId) === String(id));
                            if (meta) return `${new Date(meta.startAt).toLocaleString()} · ${meta.totalQuestions} Q`;
                            return `Session ${String(id).slice(-6)}`;
                          })()}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <div className="text-xs text-gray-500 mb-1">From</div>
                    <input type="date" value={startDate} onChange={(e)=>setStartDate(e.target.value)} className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950"/>
                  </div>
                  <div>
                    <div className="text-xs text-gray-500 mb-1">To</div>
                    <input type="date" value={endDate} onChange={(e)=>setEndDate(e.target.value)} className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950"/>
                  </div>
                  <button onClick={()=>{setFilterSession('all'); setStartDate(''); setEndDate('');}} className="ml-auto px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800">Clear</button>
                </div>
              </div>
              {/* KPI Cards */}
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4">
                  <div className="text-xs text-gray-500">Attempts</div>
                  <div className="mt-1 text-2xl font-semibold">{attempts}</div>
                </div>
                <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4">
                  <div className="text-xs text-gray-500">Average</div>
                  <div className="mt-1 text-2xl font-semibold text-indigo-600">{avg}%</div>
                </div>
                <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4">
                  <div className="text-xs text-gray-500">Best</div>
                  <div className="mt-1 text-2xl font-semibold text-green-600">{best}%</div>
                </div>
                <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4">
                  <div className="text-xs text-gray-500">Last Attempt</div>
                  <div className="mt-1 text-2xl font-semibold">{last}%</div>
                </div>
              </div>

              {/* Progress over attempts */}
              <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4">
                <div className="text-sm font-semibold mb-3">Performance Over Attempts</div>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ left: 12, right: 12 }}>
                      <XAxis dataKey="attempt" tickLine={false} axisLine={false} />
                      <YAxis tickLine={false} axisLine={false} domain={[0, 100]} />
                      <Tooltip />
                      <Bar dataKey="percent" fill="#6366F1" radius={[8,8,0,0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Table */}
              <div className="rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden bg-white dark:bg-gray-900">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-gray-50 dark:bg-gray-800/50 text-left">
                        <th className="p-3 font-medium">Date</th>
                        <th className="p-3 font-medium">Score</th>
                        <th className="p-3 font-medium">Correct</th>
                        <th className="p-3 font-medium">Questions</th>
                        <th className="p-3 font-medium">Session</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.map((it) => (
                        <tr key={it._id} className="border-t border-gray-200 dark:border-gray-800">
                          <td className="p-3">{new Date(it.submittedAt).toLocaleString()}</td>
                          <td className="p-3 font-semibold">{it.percent}%</td>
                          <td className="p-3">{it.correctCount}</td>
                          <td className="p-3">{it.totalQuestions}</td>
                          <td className="p-3">
                            <div className="flex items-center gap-3">
                              <span className="text-xs text-gray-500">{String(it.quizSessionId).slice(-6)}</span>
                              <button onClick={()=>{setDetailId(it._id); setDetailOpen(true);}} className="px-3 py-1.5 rounded-md bg-indigo-600 hover:bg-indigo-700 text-white text-xs">View</button>
                            </div>
                          </td>
                        </tr>
                      ))}
                      {filtered.length === 0 && (
                        <tr>
                          <td colSpan={5} className="p-6 text-center text-gray-500 dark:text-gray-400">No quiz attempts yet.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
              <QuizAttemptDetailModal isOpen={detailOpen} resultId={detailId} onClose={()=>{setDetailOpen(false); setDetailId(null);}} />
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
