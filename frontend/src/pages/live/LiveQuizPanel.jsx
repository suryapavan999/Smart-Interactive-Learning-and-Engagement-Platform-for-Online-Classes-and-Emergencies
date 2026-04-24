import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import Loader from '../../components/Loader';

const CLASS_ID = 'class101';

export default function LiveQuizPanel() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/api/quizzes/session/results/${CLASS_ID}`);
      setSummary(data?.summary || null);
    } catch {
      setSummary(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="h-full flex flex-col">
      <div className="pb-2 border-b border-gray-200 dark:border-gray-800"><div className="font-semibold text-sm">Live Quiz</div></div>
      <div className="flex-1 overflow-y-auto py-3">
        {loading ? (
          <Loader label="Loading session..." />
        ) : !summary ? (
          <div className="text-sm text-gray-500 dark:text-gray-400">No active summary. Use Start Quiz from controls.</div>
        ) : (
          <div className="space-y-3 text-sm">
            <div className="rounded-lg border border-gray-200 dark:border-gray-800 p-3">
              <div className="text-xs text-gray-500">Questions</div>
              <div className="text-lg font-semibold">{summary.totalQuestions}</div>
            </div>
            <div className="rounded-lg border border-gray-200 dark:border-gray-800 p-3">
              <div className="text-xs text-gray-500">Submissions</div>
              <div className="text-lg font-semibold">{summary.totalSubmissions}</div>
            </div>
            <div className="rounded-lg border border-gray-200 dark:border-gray-800 p-3">
              <div className="text-xs text-gray-500">Average Score</div>
              <div className="text-lg font-semibold">{summary.averageScore}</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
