import React, { useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import api from '../../services/api';
import Loader from '../../components/Loader';
import ResolveQueryModal from '../../components/ResolveQueryModal';

const CLASS_ID = 'class101';

export default function LiveQueriesPanel() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const socketRef = useRef(null);
  const role = localStorage.getItem('role') || 'teacher';

  const load = async () => {
    setLoading(true);
    try {
      // show reappeared / urgent queries first
      const { data } = await api.get(`/api/dashboard/reappeared/${CLASS_ID}`);
      setItems(Array.isArray(data) ? data.slice(0, 8) : []);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    const url = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
    const s = io(url);
    socketRef.current = s;
    s.emit('joinClass', CLASS_ID);
    s.on('queryReappeared', () => load());
    s.on('queryResolved', () => load());
    return () => s.disconnect();
  }, []);

  return (
    <div className="h-full flex flex-col">
      <div className="pb-2 border-b border-gray-200 dark:border-gray-800"><div className="font-semibold text-sm">Reappeared Queries</div></div>
      <div className="flex-1 overflow-y-auto py-3 space-y-3">
        {loading ? (
          <Loader label="Loading queries..." />
        ) : items.length === 0 ? (
          <div className="text-sm text-gray-500 dark:text-gray-400">No reappeared queries.</div>
        ) : (
          items.map((q) => (
            <div key={q._id} className="rounded-xl border border-gray-200 dark:border-gray-800 p-3">
              <div className="text-sm font-medium">{q.senderName}</div>
              <div className="text-xs text-gray-500 dark:text-gray-400">{(q.text || '').slice(0, 60)}{q.text && q.text.length > 60 ? '…' : ''}</div>
              {role === 'teacher' && (
                <div className="mt-2 flex gap-2">
                  <button className="px-3 py-1.5 rounded-md text-xs bg-indigo-600 hover:bg-indigo-700 text-white" onClick={() => { setSelected(q); setOpen(true); }}>Resolve</button>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {selected && (
        <ResolveQueryModal isOpen={open} onClose={() => setOpen(false)} queryId={selected._id} onResolved={() => { setOpen(false); setSelected(null); load(); }} />
      )}
    </div>
  );
}
