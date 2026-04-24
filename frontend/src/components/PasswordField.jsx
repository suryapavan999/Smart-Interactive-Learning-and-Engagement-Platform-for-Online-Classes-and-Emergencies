import React, { useState, useMemo } from 'react';
import { Eye, EyeOff, Lock } from 'lucide-react';

function computeStrength(pwd) {
  if (!pwd) return null;
  let score = 0;
  if (pwd.length >= 6) score++;
  if (/[A-Z]/.test(pwd) && /[a-z]/.test(pwd)) score++;
  if (/\d/.test(pwd) || /[^A-Za-z0-9]/.test(pwd)) score++;
  if (pwd.length >= 10) score++;
  if (score <= 1) return 'weak';
  if (score === 2 || score === 3) return 'medium';
  return 'strong';
}

export default function PasswordField({
  label,
  name,
  value,
  onChange,
  placeholder,
  error,
  showStrength = false,
}) {
  const [visible, setVisible] = useState(false);
  const strength = useMemo(() => (showStrength ? computeStrength(value) : null), [showStrength, value]);

  const strengthLabel =
    strength === 'weak' ? 'Weak' : strength === 'medium' ? 'Good' : strength === 'strong' ? 'Strong' : '';
  const strengthColor =
    strength === 'weak'
      ? 'bg-red-400'
      : strength === 'medium'
      ? 'bg-amber-400'
      : strength === 'strong'
      ? 'bg-emerald-500'
      : 'bg-gray-300';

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
        <Lock className="w-4 h-4 text-gray-400" />
        <input
          id={name}
          name={name}
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          placeholder={placeholder}
          className="flex-1 bg-transparent outline-none text-gray-900 dark:text-gray-50 placeholder:text-gray-400 dark:placeholder:text-gray-500"
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          className="p-1 rounded-full text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
        >
          {visible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>
      {showStrength && strength && (
        <div className="flex items-center gap-2 mt-0.5">
          <div className="flex-1 h-1.5 rounded-full bg-gray-200 dark:bg-gray-800 overflow-hidden">
            <div
              className={`h-full ${strengthColor} transition-all`}
              style={{ width: strength === 'weak' ? '33%' : strength === 'medium' ? '66%' : '100%' }}
            />
          </div>
          <span className="text-[10px] font-medium text-gray-500 dark:text-gray-400">{strengthLabel}</span>
        </div>
      )}
      {error && <p className="text-xs text-red-500 mt-0.5">{error}</p>}
    </div>
  );
}
