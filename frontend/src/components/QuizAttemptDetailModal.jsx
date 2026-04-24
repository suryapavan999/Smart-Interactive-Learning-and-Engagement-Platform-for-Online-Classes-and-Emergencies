import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FaTimes } from 'react-icons/fa';
import api from '../services/api';

export default function QuizAttemptDetailModal({ isOpen, resultId, onClose }) {
  const [loading, setLoading] = useState(false);
  const [detail, setDetail] = useState(null);

  useEffect(() => {
    if (!isOpen || !resultId) return;
    const load = async () => {
      setLoading(true);
      try {
        const { data } = await api.get(`/api/quizzes/result/${resultId}`);
        setDetail(data?.result || null);
      } catch (e) {
        setDetail(null);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [isOpen, resultId]);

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
            className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col"
          >
            <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-800">
              <div>
                <div className="text-lg font-semibold">Attempt Details</div>
                {detail && (
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    Score: {detail.correctCount}/{detail.totalQuestions} ({detail.percent}%) · {detail.submittedAt ? new Date(detail.submittedAt).toLocaleString() : ''}
                  </div>
                )}
              </div>
              <button onClick={onClose} className="p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800"><FaTimes/></button>
            </div>

            <div className="p-4 overflow-y-auto">
              {loading ? (
                <div className="text-sm text-gray-500">Loading...</div>
              ) : !detail ? (
                <div className="text-sm text-gray-500">No data found</div>
              ) : (
                <div className="space-y-4">
                  {(detail.detailedAnswers || []).map((a, idx) => (
                    <div key={idx} className="rounded-xl border border-gray-200 dark:border-gray-800 p-4">
                      <div className="mb-2 text-sm font-semibold">Q{idx + 1}. {a.question}</div>
                      <div className="grid gap-2">
                        {(a.options || []).map((opt, i) => {
                          const isSel = a.selectedOption === i;
                          const isCor = a.correctOption === i;
                          return (
                            <div key={i} className={`px-3 py-2 rounded-lg border text-sm ${isCor ? 'border-green-500 bg-green-50 dark:bg-green-950/20' : 'border-gray-200 dark:border-gray-800'} ${isSel && !isCor ? 'border-red-500 bg-red-50 dark:bg-red-950/20' : ''}`}>
                              <span className="font-mono mr-2">{String.fromCharCode(65+i)}.</span>
                              {opt}
                              {isCor && <span className="ml-2 text-xs text-green-600">(correct)</span>}
                              {isSel && !isCor && <span className="ml-2 text-xs text-red-600">(your answer)</span>}
                              {isSel && isCor && <span className="ml-2 text-xs text-green-600">(you)</span>}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
