import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { FaChartBar, FaCheckCircle, FaTimesCircle, FaUsers } from 'react-icons/fa';
import { toast } from 'react-toastify';
import api from '../services/api';
import Sidebar from '../components/Sidebar';
import Loader from '../components/Loader';

const CLASS_ID = 'class101';

export default function QuizAnalytics() {
  const [quizzes, setQuizzes] = useState([]);
  const [selectedQuiz, setSelectedQuiz] = useState(null);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchQuizzes();
  }, []);

  const fetchQuizzes = async () => {
    setLoading(true);
    try {
      const response = await api.get(`/api/quizzes/${CLASS_ID}`);
      setQuizzes(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error('Failed to fetch quizzes:', error);
      toast.error('Failed to load quizzes');
      setQuizzes([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchResults = async (quizId) => {
    try {
      const response = await api.get(`/api/quizzes/results/${quizId}`);
      setResults(response.data);
      setSelectedQuiz(quizId);
    } catch (error) {
      console.error('Failed to fetch results:', error);
      toast.error('Failed to load quiz results');
    }
  };

  const getOptionLabel = (index) => {
    return ['A', 'B', 'C', 'D'][index];
  };

  return (
    <div className="min-h-[calc(100vh-56px)] flex">
      <Sidebar />
      <div className="flex-1 p-4 sm:p-6 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-950 dark:to-gray-900">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-7xl mx-auto"
        >
          {/* Header */}
          <div className="mb-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 rounded-lg bg-gradient-to-br from-purple-500 to-pink-600">
                <FaChartBar className="text-white text-xl" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">Quiz Analytics</h1>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  View performance metrics for all quizzes
                </p>
              </div>
            </div>
          </div>

          {loading ? (
            <Loader label="Loading quizzes..." />
          ) : (
            <div className="grid gap-6 lg:grid-cols-3">
              {/* Quiz List */}
              <div className="lg:col-span-1">
                <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4">
                  <h2 className="text-lg font-semibold mb-4">All Quizzes</h2>
                  <div className="space-y-2">
                    {quizzes.length === 0 ? (
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        No quizzes created yet
                      </p>
                    ) : (
                      quizzes.map((quiz) => (
                        <button
                          key={quiz._id}
                          onClick={() => fetchResults(quiz._id)}
                          className={`w-full p-3 rounded-lg text-left transition-all ${
                            selectedQuiz === quiz._id
                              ? 'bg-indigo-50 dark:bg-indigo-900/20 border-2 border-indigo-500'
                              : 'border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800'
                          }`}
                        >
                          <div className="font-medium text-sm line-clamp-2">
                            {quiz.question}
                          </div>
                          <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                            {new Date(quiz.createdAt).toLocaleDateString()}
                          </div>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              </div>

              {/* Results Panel */}
              <div className="lg:col-span-2">
                {!results ? (
                  <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-12 text-center">
                    <FaChartBar className="text-5xl text-gray-300 dark:text-gray-700 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">Select a Quiz</h3>
                    <p className="text-gray-500 dark:text-gray-400">
                      Choose a quiz from the list to view detailed analytics
                    </p>
                  </div>
                ) : (
                  <motion.div
                    key={selectedQuiz}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="space-y-6"
                  >
                    {/* Question */}
                    <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-6">
                      <h3 className="text-lg font-semibold mb-4">
                        {results.quiz.question}
                      </h3>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {results.quiz.options.map((option, index) => (
                          <div
                            key={index}
                            className={`p-3 rounded-lg border-2 ${
                              index === results.quiz.correctOption
                                ? 'border-green-500 bg-green-50 dark:bg-green-900/20'
                                : 'border-gray-200 dark:border-gray-700'
                            }`}
                          >
                            <div className="font-medium text-sm mb-1">
                              {getOptionLabel(index)}
                            </div>
                            <div className="text-xs text-gray-600 dark:text-gray-400">
                              {option}
                            </div>
                            {index === results.quiz.correctOption && (
                              <div className="text-xs text-green-600 font-medium mt-1">
                                ✓ Correct
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Stats */}
                    <div className="grid gap-4 sm:grid-cols-3">
                      <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4">
                        <div className="flex items-center gap-2 mb-2">
                          <FaUsers className="text-blue-500" />
                          <span className="text-sm text-gray-500 dark:text-gray-400">
                            Total Responses
                          </span>
                        </div>
                        <div className="text-2xl font-bold">{results.totalResponses}</div>
                      </div>
                      <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4">
                        <div className="flex items-center gap-2 mb-2">
                          <FaCheckCircle className="text-green-500" />
                          <span className="text-sm text-gray-500 dark:text-gray-400">
                            Correct
                          </span>
                        </div>
                        <div className="text-2xl font-bold text-green-600">
                          {results.correctResponses}
                        </div>
                      </div>
                      <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4">
                        <div className="flex items-center gap-2 mb-2">
                          <FaChartBar className="text-purple-500" />
                          <span className="text-sm text-gray-500 dark:text-gray-400">
                            Accuracy
                          </span>
                        </div>
                        <div className="text-2xl font-bold text-purple-600">
                          {results.accuracy}%
                        </div>
                      </div>
                    </div>

                    {/* Option Distribution */}
                    <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-6">
                      <h3 className="text-lg font-semibold mb-4">Response Distribution</h3>
                      <div className="space-y-3">
                        {results.optionDistribution.map((count, index) => {
                          const percentage = results.totalResponses > 0
                            ? ((count / results.totalResponses) * 100).toFixed(1)
                            : 0;
                          const isCorrect = index === results.quiz.correctOption;
                          
                          return (
                            <div key={index}>
                              <div className="flex items-center justify-between mb-1">
                                <span className="font-medium text-sm">
                                  {getOptionLabel(index)}: {results.quiz.options[index]}
                                </span>
                                <span className="text-sm text-gray-600 dark:text-gray-400">
                                  {count} ({percentage}%)
                                </span>
                              </div>
                              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5">
                                <div
                                  className={`h-2.5 rounded-full transition-all ${
                                    isCorrect
                                      ? 'bg-gradient-to-r from-green-500 to-emerald-500'
                                      : 'bg-gradient-to-r from-gray-400 to-gray-500'
                                  }`}
                                  style={{ width: `${percentage}%` }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Student Responses */}
                    <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-6">
                      <h3 className="text-lg font-semibold mb-4">Student Responses</h3>
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="border-b border-gray-200 dark:border-gray-800">
                              <th className="text-left p-3 font-medium">Student</th>
                              <th className="text-left p-3 font-medium">Answer</th>
                              <th className="text-left p-3 font-medium">Result</th>
                              <th className="text-left p-3 font-medium">Time</th>
                            </tr>
                          </thead>
                          <tbody>
                            {results.responses.map((response) => (
                              <tr key={response._id} className="border-b border-gray-200 dark:border-gray-800">
                                <td className="p-3">{response.studentName}</td>
                                <td className="p-3">
                                  {getOptionLabel(response.selectedOption)}
                                </td>
                                <td className="p-3">
                                  {response.isCorrect ? (
                                    <span className="flex items-center gap-1 text-green-600">
                                      <FaCheckCircle /> Correct
                                    </span>
                                  ) : (
                                    <span className="flex items-center gap-1 text-red-600">
                                      <FaTimesCircle /> Incorrect
                                    </span>
                                  )}
                                </td>
                                <td className="p-3 text-gray-500 dark:text-gray-400">
                                  {new Date(response.submittedAt).toLocaleTimeString()}
                                </td>
                              </tr>
                            ))}
                            {results.responses.length === 0 && (
                              <tr>
                                <td colSpan={4} className="p-6 text-center text-gray-500 dark:text-gray-400">
                                  No responses yet
                                </td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </motion.div>
                )}
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
