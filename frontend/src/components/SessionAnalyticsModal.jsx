import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FaTimes, FaDownload } from 'react-icons/fa';
import api from '../services/api';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

const CLASS_ID = 'class101';

export default function SessionAnalyticsModal({ sessionId, isOpen, onClose }) {
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState(null);
  const [results, setResults] = useState([]);

  useEffect(() => {
    if (!isOpen || !sessionId) return;
    const load = async () => {
      setLoading(true);
      try {
        const { data } = await api.get(`/api/quizzes/session/results/${CLASS_ID}`, { params: { sessionId } });
        setSummary(data?.summary || null);
        setResults(Array.isArray(data?.results) ? data.results : []);
      } catch (e) {
        setSummary(null);
        setResults([]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [isOpen, sessionId]);

  const exportCSV = () => {
    const headers = ['studentName','totalMarks','correctCount','totalQuestions','submittedAt'];
    const rows = results.map(r => [
      JSON.stringify(r.studentName || ''),
      r.totalMarks ?? '',
      r.correctCount ?? '',
      (r.answers && r.answers.length) || '',
      r.submittedAt ? new Date(r.submittedAt).toISOString() : ''
    ]);
    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `session_${String(sessionId).slice(-6)}_results.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={(e) => { if (e.target === e.currentTarget) onClose?.(); }}
        >
          <motion.div
            initial={{ scale: 0.96, y: 10 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.96, y: 10 }}
            className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl max-w-5xl w-full max-h-[90vh] overflow-hidden flex flex-col"
          >
            <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-800">
              <div>
                <div className="text-lg font-semibold">Session Analytics</div>
                <div className="text-xs text-gray-500 dark:text-gray-400">Session ID: {String(sessionId).slice(-6)}</div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={exportCSV} className="px-3 py-1.5 rounded-md bg-indigo-600 hover:bg-indigo-700 text-white flex items-center gap-2"><FaDownload/> Export CSV</button>
                <button onClick={onClose} className="p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800"><FaTimes/></button>
              </div>
            </div>

            <div className="p-4 overflow-y-auto">
              {loading ? (
                <div className="text-sm text-gray-500">Loading...</div>
              ) : (
                <div className="space-y-6">
                  {summary && (
                    <div className="grid gap-4 sm:grid-cols-3">
                      <div className="rounded-xl border border-gray-200 dark:border-gray-800 p-4">
                        <div className="text-xs text-gray-500">Questions</div>
                        <div className="mt-1 text-2xl font-semibold">{summary.totalQuestions}</div>
                      </div>
                      <div className="rounded-xl border border-gray-200 dark:border-gray-800 p-4">
                        <div className="text-xs text-gray-500">Submissions</div>
                        <div className="mt-1 text-2xl font-semibold">{summary.totalSubmissions}</div>
                      </div>
                      <div className="rounded-xl border border-gray-200 dark:border-gray-800 p-4">
                        <div className="text-xs text-gray-500">Average Score</div>
                        <div className="mt-1 text-2xl font-semibold text-indigo-600">{summary.averageScore}</div>
                      </div>
                    </div>
                  )}

                  <div className="rounded-xl border border-gray-200 dark:border-gray-800 p-4">
                    <div className="text-sm font-semibold mb-3">Top Performers</div>
                    <div className="h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={results.slice(0, 10).map(r => ({ name: r.studentName, marks: r.totalMarks }))} margin={{ left: 12, right: 12 }}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="name" tickLine={false} axisLine={false} hide/>
                          <YAxis tickLine={false} axisLine={false} />
                          <Tooltip />
                          <Bar dataKey="marks" fill="#6366F1" radius={[8,8,0,0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  <div className="rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="bg-gray-50 dark:bg-gray-800/50 text-left">
                            <th className="p-3 font-medium">Student</th>
                            <th className="p-3 font-medium">Score</th>
                            <th className="p-3 font-medium">Correct</th>
                            <th className="p-3 font-medium">Questions</th>
                            <th className="p-3 font-medium">Submitted</th>
                          </tr>
                        </thead>
                        <tbody>
                          {results.map((r, idx) => (
                            <tr key={idx} className="border-t border-gray-200 dark:border-gray-800">
                              <td className="p-3">{r.studentName}</td>
                              <td className="p-3 font-semibold">{r.totalMarks}</td>
                              <td className="p-3">{r.correctCount}</td>
                              <td className="p-3">{r.answers?.length || 0}</td>
                              <td className="p-3 text-xs text-gray-500">{r.submittedAt ? new Date(r.submittedAt).toLocaleString() : '-'}</td>
                            </tr>
                          ))}
                          {results.length === 0 && (
                            <tr>
                              <td colSpan={5} className="p-6 text-center text-gray-500 dark:text-gray-400">No submissions</td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
