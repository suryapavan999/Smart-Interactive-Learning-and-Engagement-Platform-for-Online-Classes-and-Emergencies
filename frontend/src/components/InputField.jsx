import React from 'react';

export default function InputField({
  label,
  type = 'text',
  name,
  value,
  onChange,
  placeholder,
  icon: Icon,
  error,
  autoComplete,
}) {
  return (
    <div className="space-y-1">
      {label && (
        <label htmlFor={name} className="text-xs font-medium text-gray-600 dark:text-gray-300">
          {label}
        </label>
      )}
      <div
        className={`flex items-center gap-2 rounded-xl border px-3 py-2 bg-white/80 dark:bg-gray-950/80 backdrop-blur transition-all text-sm
        ${error
          ? 'border-red-400 ring-1 ring-red-400/40'
          : 'border-gray-200 dark:border-gray-700 focus-within:border-indigo-500 focus-within:ring-1 focus-within:ring-indigo-500/70'}
        `}
      >
        {Icon && <Icon className="w-4 h-4 text-gray-400" />}
        <input
          id={name}
          name={name}
          type={type}
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          className="flex-1 bg-transparent outline-none text-gray-900 dark:text-gray-50 placeholder:text-gray-400 dark:placeholder:text-gray-500"
        />
      </div>
      {error && <p className="text-xs text-red-500 mt-0.5">{error}</p>}
    </div>
  );
}
