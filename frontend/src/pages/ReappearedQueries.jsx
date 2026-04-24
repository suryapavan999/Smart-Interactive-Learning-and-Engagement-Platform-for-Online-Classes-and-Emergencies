import React, { useEffect, useState, useRef } from 'react';
import { io } from 'socket.io-client';
import { toast } from 'react-toastify';
import { motion, AnimatePresence } from 'framer-motion';
import { FaCheckCircle, FaClock, FaComments, FaFilter, FaFileAlt, FaCheck, FaTimes } from 'react-icons/fa';
import api from '../services/api';
import Sidebar from '../components/Sidebar';
import Loader from '../components/Loader';
import ResolveQueryModal from '../components/ResolveQueryModal';

const CLASS_ID = 'class101';

export default function ReappearedQueries() {
  const [queries, setQueries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newQueries, setNewQueries] = useState(new Set());
  const [filter, setFilter] = useState('all'); // all, unresolved, pending, resolved
  const [resolveModalOpen, setResolveModalOpen] = useState(false);
  const [selectedQuery, setSelectedQuery] = useState(null);
  const socketRef = useRef(null);
  const userRole = localStorage.getItem('role');
  const userName = localStorage.getItem('name');

  const fetchReappearedQueries = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/api/dashboard/reappeared/${CLASS_ID}`);
      setQueries(Array.isArray(res.data) ? res.data : []);
    } catch (error) {
      console.error('Failed to fetch reappeared queries:', error);
      toast.error('Failed to load reappeared queries');
      setQueries([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReappearedQueries();

    const url = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
    const s = io(url);
    socketRef.current = s;
    s.emit('joinClass', CLASS_ID);

    // Listen for new reappeared queries
    s.on('queryReappeared', (query) => {
      toast.info(`🔁 Query reappeared: "${query.text.substring(0, 50)}..."`);
      setNewQueries(prev => new Set([...prev, query._id]));
      
      // Remove highlight after 5 seconds
      setTimeout(() => {
        setNewQueries(prev => {
          const updated = new Set(prev);
          updated.delete(query._id);
          return updated;
        });
      }, 5000);

      fetchReappearedQueries();
    });

    return () => s.disconnect();
  }, []);

  const handleResolved = async (resolutionData) => {
    try {
      setQueries(prevQueries => 
        prevQueries.map(q => 
          q._id === selectedQuery._id 
            ? { 
                ...q, 
                status: 'resolved',
                resolutionText: resolutionData.resolutionText,
                resolutionFile: resolutionData.resolutionFile || '',
                resolvedBy: userName,
                resolvedAt: new Date().toISOString()
              } 
            : q
        )
      );
      setSelectedQuery(null);
      setResolveModalOpen(false);
    } catch (error) {
      console.error('Error handling resolution:', error);
    }
  };

  const markPending = async (id) => {
    try {
      await api.put(`/api/dashboard/pending/${id}`);
      setQueries(prevQueries => 
        prevQueries.map(q => 
          q._id === id 
            ? { ...q, status: 'pending' } 
            : q
        )
      );
      toast.success('🔄 Query marked as pending review!');
    } catch (error) {
      console.error('Error marking as pending:', error);
      toast.error('Failed to update status');
    }
  };

  const getStatusBadge = (status) => {
    const styles = {
      unresolved: {
        bg: 'bg-yellow-100 dark:bg-yellow-900/30',
        text: 'text-yellow-800 dark:text-yellow-400',
        icon: <FaClock className="w-3 h-3 mr-1" />
      },
      pending: {
        bg: 'bg-blue-100 dark:bg-blue-900/30',
        text: 'text-blue-800 dark:text-blue-400',
        icon: <FaClock className="w-3 h-3 mr-1 animate-pulse" />
      },
      resolved: {
        bg: 'bg-green-100 dark:bg-green-900/30',
        text: 'text-green-800 dark:text-green-400',
        icon: <FaCheck className="w-3 h-3 mr-1" />
      }
    };
    
    const statusText = status.charAt(0).toUpperCase() + status.slice(1);
    
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
        styles[status]?.bg || styles.unresolved.bg
      } ${styles[status]?.text || styles.unresolved.text}`}>
        {styles[status]?.icon}
        {statusText}
      </span>
    );
  };

  const timeAgo = (date) => {
    const seconds = Math.floor((new Date() - new Date(date)) / 1000);
    const intervals = {
      year: 31536000,
      month: 2592000,
      week: 604800,
      day: 86400,
      hour: 3600,
      minute: 60
    };

    for (const [name, value] of Object.entries(intervals)) {
      const interval = Math.floor(seconds / value);
      if (interval >= 1) {
        return `${interval} ${name}${interval > 1 ? 's' : ''} ago`;
      }
    }
    return 'just now';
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
              <div className="p-2 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600">
                <FaClock className="text-white text-xl" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">Reappeared Queries</h1>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Queries that need your attention after 20 minutes
                </p>
              </div>
            </div>
          </div>

          {/* Stats and Filter */}
          <div className="grid gap-4 sm:grid-cols-4 mb-6">
            <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4 shadow-sm">
              <div className="text-sm text-gray-500 dark:text-gray-400">Total Reappeared</div>
              <div className="mt-1 text-2xl font-semibold">{queries.length}</div>
            </div>
            <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4 shadow-sm">
              <div className="text-sm text-gray-500 dark:text-gray-400">Unresolved</div>
              <div className="mt-1 text-2xl font-semibold text-yellow-600">
                {queries.filter(q => q.status === 'unresolved').length}
              </div>
            </div>
            <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4 shadow-sm">
              <div className="text-sm text-gray-500 dark:text-gray-400">Pending Review</div>
              <div className="mt-1 text-2xl font-semibold text-blue-600">
                {queries.filter(q => q.status === 'pending').length}
              </div>
            </div>
            <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4 shadow-sm">
              <div className="text-sm text-gray-500 dark:text-gray-400 mb-2">Filter</div>
              <select 
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                <option value="all">All Queries</option>
                <option value="unresolved">Unresolved</option>
                <option value="pending">Pending Review</option>
                <option value="resolved">Resolved</option>
              </select>
            </div>
          </div>

          {/* Queries List */}
          {loading ? (
            <Loader label="Loading reappeared queries..." />
          ) : queries.length === 0 ? (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-12 text-center"
            >
              <FaCheckCircle className="text-5xl text-green-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">All caught up!</h3>
              <p className="text-gray-500 dark:text-gray-400">
                No queries have reappeared yet. Great job!
              </p>
            </motion.div>
          ) : (
            <div className="grid gap-4">
              <AnimatePresence mode="popLayout">
                {queries
                  .filter(query => filter === 'all' || query.status === filter)
                  .map((query) => (
                  <motion.div
                    key={query._id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ 
                      opacity: 1, 
                      y: 0,
                      scale: newQueries.has(query._id) ? [1, 1.02, 1] : 1
                    }}
                    exit={{ opacity: 0, x: -100 }}
                    transition={{ duration: 0.3 }}
                    className={`rounded-xl border bg-white dark:bg-gray-900 p-5 shadow-sm hover:shadow-md transition-all ${
                      newQueries.has(query._id) 
                        ? 'border-indigo-500 ring-2 ring-indigo-200 dark:ring-indigo-900' 
                        : 'border-gray-200 dark:border-gray-800'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                      {/* Query Icon */}
                      <div className="flex-shrink-0">
                        <div className="p-3 rounded-lg bg-gradient-to-br from-purple-500 to-pink-600">
                          <FaComments className="text-white text-xl" />
                        </div>
                      </div>

                      {/* Query Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-3 mb-2">
                          <div>
                            <h3 className="font-semibold text-lg mb-1">{query.senderName}</h3>
                            <p className="text-gray-700 dark:text-gray-300">{query.text}</p>
                          </div>
                          {getStatusBadge(query.status)}
                        </div>

                        {/* Timestamps */}
                        <div className="flex flex-wrap gap-4 text-xs text-gray-500 dark:text-gray-400 mb-3">
                          <div>
                            <span className="font-medium">Created:</span> {timeAgo(query.createdAt)}
                          </div>
                          <div>
                            <span className="font-medium">Reappeared:</span> {timeAgo(query.reappearAt)}
                          </div>
                        </div>

                        {/* Resolution Details - Show for resolved queries */}
                        {query.status === 'resolved' && (
                          <div className="mt-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                            <div className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                              <FaCheck className="text-green-500" />
                              <span>Resolved by {query.resolvedBy || 'Teacher'}</span>
                              <span className="text-gray-400">•</span>
                              <span className="text-xs text-gray-500 dark:text-gray-400">
                                {timeAgo(query.resolvedAt || query.updatedAt)}
                              </span>
                            </div>
                            
                            {query.resolutionText && (
                              <p className="text-sm text-gray-700 dark:text-gray-300 mb-2">
                                {query.resolutionText}
                              </p>
                            )}
                            
                            {query.resolutionFile && (
                              <a 
                                href={query.resolutionFile}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center text-sm text-indigo-600 hover:text-indigo-800 dark:text-indigo-400 dark:hover:text-indigo-300 mt-1"
                              >
                                <FaFileAlt className="mr-1.5 h-3.5 w-3.5 flex-shrink-0" />
                                View attached file
                              </a>
                            )}
                          </div>
                        )}

                        {/* Actions - Only for teachers */}
                        {userRole === 'teacher' && query.status !== 'resolved' && (
                          <div className="flex flex-wrap gap-2 mt-3">
                            <button
                              onClick={() => {
                                setSelectedQuery(query);
                                setResolveModalOpen(true);
                              }}
                              className="px-4 py-2 rounded-lg text-sm font-medium text-white bg-gradient-to-r from-green-600 to-teal-600 hover:from-green-700 hover:to-teal-700 transition-all shadow-sm hover:shadow-md flex items-center"
                            >
                              <FaCheck className="mr-1.5 h-3.5 w-3.5" />
                              Resolve Query
                            </button>
                            
                            <button
                              onClick={() => markPending(query._id)}
                              className="px-4 py-2 rounded-lg text-sm font-medium text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 transition-all shadow-sm hover:shadow-md flex items-center"
                              disabled={query.status === 'pending'}
                            >
                              <FaClock className="mr-1.5 h-3.5 w-3.5" />
                              {query.status === 'pending' ? 'Pending Review' : 'Mark Pending'}
                            </button>
                            
                            <button
                              onClick={() => window.location.href = `/classroom?query=${query._id}`}
                              className="px-4 py-2 rounded-lg text-sm font-medium border border-gray-300 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 transition-all flex items-center"
                            >
                              <FaComments className="mr-1.5 h-3.5 w-3.5" />
                              View Discussion
                            </button>
                          </div>
                        )}

                        {/* For students, show read-only status */}
                        {userRole !== 'teacher' && query.status !== 'resolved' && (
                          <div className="text-sm text-gray-600 dark:text-gray-400 mt-2 flex items-center">
                            <FaClock className="mr-2 text-yellow-500 animate-pulse" />
                            <span>This query is being reviewed</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
          
          {/* Resolve Query Modal */}
          {selectedQuery && (
            <ResolveQueryModal
              isOpen={resolveModalOpen}
              onClose={() => setResolveModalOpen(false)}
              queryId={selectedQuery?._id}
              onResolved={handleResolved}
            />
          )}
        </motion.div>
      </div>
    </div>
  );
}
