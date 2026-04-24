import React from 'react';

export default function QueryCard({ item, onClick, highlighted }) {
  return (
    <div
      onClick={onClick}
      className={`rounded-xl border border-gray-200 dark:border-gray-800 p-4 bg-white dark:bg-gray-900 shadow-sm hover:shadow-md transition ${highlighted ? 'ring-2 ring-indigo-500' : ''}`}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-gray-500 dark:text-gray-400">{item.senderName || 'You'}</p>
          <h3 className="mt-1 font-medium">{item.text}</h3>
        </div>
        <span className={`badge ${item.status === 'resolved' ? 'badge-green' : 'badge-red'}`}>{item.status}</span>
      </div>
      <div className="mt-2 text-xs text-gray-400">
        {item.createdAt ? new Date(item.createdAt).toLocaleString() : ''}
      </div>
    </div>
  );
}
