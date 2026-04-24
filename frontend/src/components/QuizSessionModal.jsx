import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FaClock, FaTimes } from 'react-icons/fa';
import api from '../services/api';

export default function QuizSessionModal({ session, onClose, onSubmitted }) {
  const { sessionId, questions = [], mode = 'all', totalDuration = 0, remaining = 0, classId } = session || {};
  const [answers, setAnswers] = useState(() => Array(questions.length).fill(null));
  const [submitted, setSubmitted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(() => (remaining || totalDuration || questions.reduce((s, q) => s + (q.duration || 30), 0)));
  const [currentIndex, setCurrentIndex] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const totalQuestions = questions.length;

  useEffect(() => {
    if (submitted) return;
    const timer = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(timer);
          handleSubmit(true);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [submitted]);

  const progress = useMemo(() => {
    const answered = answers.filter((a) => a !== null && a !== undefined).length;
    return Math.round((answered / Math.max(totalQuestions, 1)) * 100);
  }, [answers, totalQuestions]);

  const setAnswer = (qIdx, value) => {
    setAnswers((arr) => {
      const next = [...arr];
      next[qIdx] = value;
      return next;
    });
  };

  const handleSubmit = async (auto = false) => {
    if (submitting || submitted) return;
    const filled = answers.map((a) => (a === null || a === undefined ? -1 : a));
    setSubmitting(true);
    try {
      const studentId = localStorage.getItem('userId') || 'demo-student';
      const studentName = localStorage.getItem('userName') || 'Student';
      const { data } = await api.post('/api/quizzes/session/submit', {
        quizSessionId: sessionId,
        classId,
        studentId,
        studentName,
        answers: filled,
      });
      setSubmitted(true);
      onSubmitted?.(data?.summary);
    } catch (e) {
      // basic error swallow; could surface toast if available
    } finally {
      setSubmitting(false);
    }
  };

  const onNext = () => setCurrentIndex((i) => Math.min(i + 1, totalQuestions - 1));
  const onPrev = () => setCurrentIndex((i) => Math.max(i - 1, 0));

  const getTimerColor = () => {
    if (timeLeft > 60) return 'text-green-600';
    if (timeLeft > 20) return 'text-yellow-600';
    return 'text-red-600';
  };

  if (!session) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={(e) => { if (e.target === e.currentTarget && submitted) onClose?.(); }}
      >
        <motion.div
          initial={{ scale: 0.95, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.95, y: 20 }}
          className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto"
        >
          {/* Header */}
          <div className="relative p-6 border-b border-gray-200 dark:border-gray-800 bg-gradient-to-r from-indigo-600 to-purple-600">
            <div className="flex items-center justify-between text-white">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white/20 rounded-lg"><FaClock className="text-xl"/></div>
                <div>
                  <h2 className="text-xl font-bold">Quiz Session</h2>
                  <p className="text-sm opacity-90">Answer all questions before time runs out</p>
                </div>
              </div>
              <div className={`text-2xl font-bold ${getTimerColor()}`}>{timeLeft}s</div>
            </div>
            <button onClick={onClose} disabled={!submitted} className="absolute top-4 right-4 p-2 hover:bg-white/20 rounded-lg transition-colors"><FaTimes className="text-white"/></button>
          </div>

          {/* Progress */}
          <div className="p-4">
            <div className="h-2 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden">
              <div className="h-full bg-indigo-600" style={{ width: `${progress}%`}} />
            </div>
            <div className="mt-2 text-xs text-gray-500 dark:text-gray-400">{progress}% completed</div>
          </div>

          {/* Questions */}
          <div className="p-6">
            {mode === 'all' ? (
              <div className="space-y-6">
                {questions.map((q, idx) => (
                  <div key={idx} className="rounded-xl border border-gray-200 dark:border-gray-800 p-4">
                    <div className="font-semibold mb-3">Q{idx + 1}. {q.question}</div>
                    <div className="grid gap-2">
                      {q.options.map((opt, i) => (
                        <button
                          key={i}
                          onClick={() => setAnswer(idx, i)}
                          className={`text-left p-3 rounded-xl border transition ${answers[idx]===i? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-900/20':'border-gray-200 dark:border-gray-800 hover:border-indigo-300'}`}
                        >
                          <div className="flex items-center gap-3">
                            <div className={`w-5 h-5 rounded-full border-2 ${answers[idx]===i? 'border-indigo-600 bg-indigo-600':'border-gray-300 dark:border-gray-600'}`}/>
                            <span>{opt}</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-gray-200 dark:border-gray-800 p-4">
                <div className="mb-3 flex items-center justify-between">
                  <div className="font-semibold">Q{currentIndex + 1} of {totalQuestions}</div>
                  <div className="text-xs text-gray-500">Per-question time not enforced; using session timer</div>
                </div>
                <div className="font-semibold mb-3">{questions[currentIndex]?.question}</div>
                <div className="grid gap-2">
                  {questions[currentIndex]?.options?.map((opt, i) => (
                    <button
                      key={i}
                      onClick={() => setAnswer(currentIndex, i)}
                      className={`text-left p-3 rounded-xl border transition ${answers[currentIndex]===i? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-900/20':'border-gray-200 dark:border-gray-800 hover:border-indigo-300'}`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-5 h-5 rounded-full border-2 ${answers[currentIndex]===i? 'border-indigo-600 bg-indigo-600':'border-gray-300 dark:border-gray-600'}`}/>
                        <span>{opt}</span>
                      </div>
                    </button>
                  ))}
                </div>
                <div className="flex items-center justify-between mt-4">
                  <button onClick={onPrev} className="px-4 py-2 rounded-lg border">Prev</button>
                  <button onClick={onNext} className="px-4 py-2 rounded-lg border">Next</button>
                </div>
              </div>
            )}

            <button
              onClick={() => handleSubmit(false)}
              disabled={submitting || submitted}
              className="w-full mt-6 py-3 rounded-xl font-semibold bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white shadow-lg disabled:opacity-50"
            >
              {submitting ? 'Submitting...' : 'Submit All'}
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
