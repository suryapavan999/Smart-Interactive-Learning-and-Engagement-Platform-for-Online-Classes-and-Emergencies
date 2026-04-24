import React, { useEffect, useMemo, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import api from '../../services/api';
import Loader from '../../components/Loader';

const CLASS_ID = 'class101';

export default function LiveChatPanel() {
  const role = localStorage.getItem('role') || 'student';
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [text, setText] = useState('');
  const socketRef = useRef(null);
  const endRef = useRef(null);

  const url = useMemo(() => import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000', []);

  const scrollToBottom = () => endRef.current?.scrollIntoView({ behavior: 'smooth' });

  useEffect(() => {
    const fetchHistory = async () => {
      setLoading(true);
      try {
        const { data } = await api.get(`/api/messages/${CLASS_ID}`);
        setMessages(Array.isArray(data) ? data : []);
      } catch (e) {
        setMessages([]);
      } finally {
        setLoading(false);
        setTimeout(scrollToBottom, 50);
      }
    };
    fetchHistory();

    const s = io(url);
    socketRef.current = s;
    s.emit('joinClass', CLASS_ID);
    s.on('receiveMessage', (msg) => {
      setMessages((prev) => [...prev, msg]);
      setTimeout(scrollToBottom, 30);
    });
    return () => s.disconnect();
  }, [url]);

  const sendMessage = async (e) => {
    e.preventDefault();
    const content = text.trim();
    if (!content) return;
    const msg = {
      _id: `${Date.now()}`,
      text: content,
      senderName: role === 'teacher' ? 'Teacher' : 'You',
      role,
      createdAt: new Date().toISOString(),
      classId: CLASS_ID,
    };
    setMessages((prev) => [...prev, msg]);
    setText('');
    setTimeout(scrollToBottom, 30);
    try {
      socketRef.current?.emit('sendMessage', {
        classId: CLASS_ID,
        senderId: 'live-panel',
        senderName: msg.senderName,
        text: msg.text,
      });
    } catch {}
  };

  return (
    <div className="h-full flex flex-col">
      <div className="pb-2 border-b border-gray-200 dark:border-gray-800"><div className="font-semibold text-sm">Live Chat</div></div>
      <div className="flex-1 overflow-y-auto py-3 space-y-3">
        {loading ? (
          <Loader label="Loading messages..." />
        ) : (
          messages.map((m) => {
            const mine = (role === 'teacher' && (m.role === 'teacher' || m.senderName === 'Teacher')) || (role === 'student' && (m.senderName === 'You'));
            return (
              <div key={m._id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] rounded-2xl px-3 py-2 shadow-sm text-sm ${mine ? 'bg-indigo-600 text-white' : 'bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800'}`}>
                  <div className="text-[10px] opacity-70">{m.senderName || (m.role === 'teacher' ? 'Teacher' : 'Student')}</div>
                  <div className="leading-relaxed">{m.text}</div>
                  <div className="text-[10px] opacity-60 mt-1">{m.createdAt ? new Date(m.createdAt).toLocaleTimeString() : ''}</div>
                </div>
              </div>
            );
          })
        )}
        <div ref={endRef} />
      </div>
      <form onSubmit={sendMessage} className="border-t border-gray-200 dark:border-gray-800 pt-2 flex gap-2">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type a message..."
          className="flex-1 rounded-full border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 px-4 py-2 text-sm"
        />
        <button className="btn-primary px-4 py-2 rounded-full text-sm">Send</button>
      </form>
    </div>
  );
}
