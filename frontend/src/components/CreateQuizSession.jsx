import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaTimes, FaPlus, FaTrash } from 'react-icons/fa';
import { toast } from 'react-toastify';
import api from '../services/api';

const CLASS_ID = 'class101';

export default function CreateQuizSession({ onClose, onSessionCreated }) {
  const [questions, setQuestions] = useState([
    { question: '', options: ['', '', '', ''], correctOption: 0, explanation: '', duration: 30 }
  ]);
  const [mode, setMode] = useState('all');
  const [creating, setCreating] = useState(false);

  const addQuestion = () => {
    if (questions.length >= 10) return toast.warn('You can add up to 10 questions');
    setQuestions(q => [...q, { question: '', options: ['', '', '', ''], correctOption: 0, explanation: '', duration: 30 }]);
  };

  const removeQuestion = (idx) => {
    if (questions.length === 1) return;
    setQuestions(q => q.filter((_, i) => i !== idx));
  };

  const updateQuestionField = (idx, field, value) => {
    setQuestions(q => q.map((item, i) => i === idx ? { ...item, [field]: value } : item));
  };

  const updateOption = (qIdx, optIdx, value) => {
    setQuestions(q => q.map((item, i) => {
      if (i !== qIdx) return item;
      const options = [...item.options];
      options[optIdx] = value;
      return { ...item, options };
    }));
  };

  const validate = () => {
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      if (!q.question.trim()) return `Question ${i + 1} is empty`;
      if (q.options.some(o => !o.trim())) return `Fill all options for question ${i + 1}`;
      if (q.correctOption < 0 || q.correctOption > 3) return `Select correct option for question ${i + 1}`;
      if (q.duration < 10 || q.duration > 180) return `Duration 10-180s for question ${i + 1}`;
    }
    return null;
  };

  const handleCreate = async () => {
    const err = validate();
    if (err) return toast.error(err);
    setCreating(true);
    try {
      const createdBy = localStorage.getItem('userId') || 'demo-teacher';
      const payload = { classId: CLASS_ID, createdBy, questions, mode };
      const { data } = await api.post('/api/quizzes/session/create', payload);
      toast.success('Quiz session started');
      onSessionCreated?.(data);
      onClose();
    } catch (e) {
      toast.error(e.response?.data?.error || 'Failed to create session');
    } finally {
      setCreating(false);
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
        onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      >
        <motion.div
          initial={{ scale: 0.95, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.95, y: 20 }}
          className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
        >
          <div className="sticky top-0 z-10 p-6 border-b border-gray-200 dark:border-gray-800 bg-gradient-to-r from-indigo-600 to-purple-600 text-white flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold">Create Quiz Session</h2>
              <p className="text-sm opacity-90">Add up to 10 questions and start a live session</p>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-white/20 rounded-lg transition-colors"><FaTimes className="text-xl"/></button>
          </div>

          <div className="p-6 space-y-6">
            <div className="flex flex-wrap items-center gap-4">
              <div className="text-sm">Mode:</div>
              <div className="flex gap-3">
                <button onClick={() => setMode('all')} className={`px-3 py-1.5 rounded-full text-sm ${mode==='all'?'bg-indigo-600 text-white':'bg-gray-200 dark:bg-gray-800'}`}>All at once</button>
                <button onClick={() => setMode('sequential')} className={`px-3 py-1.5 rounded-full text-sm ${mode==='sequential'?'bg-indigo-600 text-white':'bg-gray-200 dark:bg-gray-800'}`}>Sequential</button>
              </div>
            </div>

            {questions.map((q, idx) => (
              <div key={idx} className="rounded-xl border border-gray-200 dark:border-gray-800 p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="font-semibold">Question {idx + 1}</div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-500">Duration</span>
                    <input type="number" value={q.duration} min={10} max={180} onChange={(e)=>updateQuestionField(idx,'duration', Number(e.target.value))} className="w-20 px-2 py-1 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950"/>
                    <button onClick={()=>removeQuestion(idx)} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"><FaTrash/></button>
                  </div>
                </div>
                <textarea value={q.question} onChange={(e)=>updateQuestionField(idx,'question', e.target.value)} rows={2} className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 mb-3" placeholder="Enter question"/>
                <div className="space-y-2">
                  {q.options.map((opt, i) => (
                    <label key={i} className="flex items-center gap-3">
                      <input type="radio" name={`correct-${idx}`} checked={q.correctOption===i} onChange={()=>updateQuestionField(idx,'correctOption', i)} className="w-5 h-5 text-indigo-600"/>
                      <input type="text" value={opt} onChange={(e)=>updateOption(idx,i,e.target.value)} className="flex-1 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950" placeholder={`Option ${i+1}`}/>
                    </label>
                  ))}
                </div>
                <input type="text" value={q.explanation} onChange={(e)=>updateQuestionField(idx,'explanation', e.target.value)} className="mt-3 w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950" placeholder="Explanation (optional)"/>
              </div>
            ))}

            <div className="flex items-center gap-3">
              <button onClick={addQuestion} className="px-4 py-2 rounded-xl font-semibold border border-gray-300 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 flex items-center gap-2"><FaPlus/> Add Question</button>
              <div className="text-sm text-gray-500">{questions.length} / 10</div>
            </div>

            <div className="flex gap-3 pt-2">
              <button onClick={onClose} className="flex-1 px-6 py-3 rounded-xl font-semibold border border-gray-300 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800" disabled={creating}>Cancel</button>
              <button onClick={handleCreate} className="flex-1 px-6 py-3 rounded-xl font-semibold bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white shadow-lg disabled:opacity-50" disabled={creating}>{creating? 'Starting...' : 'Start Quiz Session'}</button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
