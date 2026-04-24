import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaTimes, FaClock, FaCheckCircle, FaTimesCircle } from 'react-icons/fa';
import api from '../services/api';

export default function QuizModal({ quiz, onClose, onSubmit }) {
  const [selectedOption, setSelectedOption] = useState(null);
  const [timeLeft, setTimeLeft] = useState(quiz.duration || 30);
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (submitted) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmit(true); // Auto-submit when time runs out
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [submitted]);

  const handleSubmit = async (autoSubmit = false) => {
    if (submitted) return;
    
    if (!autoSubmit && selectedOption === null) {
      return;
    }

    setSubmitted(true);

    try {
      const studentId = localStorage.getItem('userId') || 'demo-student';
      const studentName = localStorage.getItem('userName') || 'Student';
      
      const response = await api.post('/api/quizzes/submit', {
        quizId: quiz._id,
        studentId,
        studentName,
        selectedOption: autoSubmit ? -1 : selectedOption
      });

      setResult(response.data);
      
      if (onSubmit) {
        onSubmit({
          quizId: quiz._id,
          studentName,
          selectedOption: autoSubmit ? -1 : selectedOption,
          isCorrect: response.data.isCorrect
        });
      }
    } catch (error) {
      console.error('Error submitting quiz:', error);
      setResult({
        isCorrect: false,
        correctOption: quiz.correctOption,
        explanation: error.response?.data?.error || 'Failed to submit answer'
      });
    }
  };

  const getTimerColor = () => {
    if (timeLeft > 20) return 'text-green-600';
    if (timeLeft > 10) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
        onClick={(e) => {
          if (e.target === e.currentTarget && submitted) {
            onClose();
          }
        }}
      >
        <motion.div
          initial={{ scale: 0.9, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.9, y: 20 }}
          className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
        >
          {/* Header */}
          <div className="relative p-6 border-b border-gray-200 dark:border-gray-800 bg-gradient-to-r from-indigo-600 to-purple-600">
            <div className="flex items-center justify-between text-white">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white/20 rounded-lg">
                  <FaClock className="text-xl" />
                </div>
                <div>
                  <h2 className="text-xl font-bold">Quick Quiz</h2>
                  <p className="text-sm opacity-90">Answer before time runs out!</p>
                </div>
              </div>
              {!submitted && (
                <div className={`text-3xl font-bold ${getTimerColor()}`}>
                  {timeLeft}s
                </div>
              )}
            </div>
            {submitted && (
              <button
                onClick={onClose}
                className="absolute top-4 right-4 p-2 hover:bg-white/20 rounded-lg transition-colors"
              >
                <FaTimes className="text-white" />
              </button>
            )}
          </div>

          {/* Question & Options */}
          {!submitted ? (
            <div className="p-6">
              <h3 className="text-lg font-semibold mb-6">{quiz.question}</h3>
              
              <div className="space-y-3">
                {quiz.options.map((option, index) => (
                  <motion.button
                    key={index}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setSelectedOption(index)}
                    className={`w-full p-4 rounded-xl border-2 text-left transition-all ${
                      selectedOption === index
                        ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-900/20'
                        : 'border-gray-200 dark:border-gray-700 hover:border-indigo-300'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                          selectedOption === index
                            ? 'border-indigo-600 bg-indigo-600'
                            : 'border-gray-300 dark:border-gray-600'
                        }`}
                      >
                        {selectedOption === index && (
                          <div className="w-3 h-3 bg-white rounded-full" />
                        )}
                      </div>
                      <span className="font-medium">{option}</span>
                    </div>
                  </motion.button>
                ))}
              </div>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleSubmit(false)}
                disabled={selectedOption === null}
                className={`w-full mt-6 py-3 rounded-xl font-semibold transition-all ${
                  selectedOption === null
                    ? 'bg-gray-300 dark:bg-gray-700 cursor-not-allowed'
                    : 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white shadow-lg'
                }`}
              >
                Submit Answer
              </motion.button>
            </div>
          ) : (
            /* Result Display */
            <div className="p-6">
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="text-center mb-6"
              >
                {result?.isCorrect ? (
                  <div>
                    <FaCheckCircle className="text-6xl text-green-500 mx-auto mb-4" />
                    <h3 className="text-2xl font-bold text-green-600 mb-2">Correct! 🎉</h3>
                    <p className="text-gray-600 dark:text-gray-400">Great job!</p>
                  </div>
                ) : (
                  <div>
                    <FaTimesCircle className="text-6xl text-red-500 mx-auto mb-4" />
                    <h3 className="text-2xl font-bold text-red-600 mb-2">Incorrect</h3>
                    <p className="text-gray-600 dark:text-gray-400">
                      The correct answer was: <strong>{quiz.options[result?.correctOption]}</strong>
                    </p>
                  </div>
                )}
              </motion.div>

              {result?.explanation && (
                <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-4 mb-4">
                  <h4 className="font-semibold text-blue-900 dark:text-blue-300 mb-2">Explanation:</h4>
                  <p className="text-sm text-blue-800 dark:text-blue-400">{result.explanation}</p>
                </div>
              )}

              <button
                onClick={onClose}
                className="w-full py-3 rounded-xl font-semibold bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white shadow-lg transition-all"
              >
                Close
              </button>
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
