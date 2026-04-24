import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { toast } from 'react-toastify';
import AuthCard from '../components/AuthCard.jsx';
import InputField from '../components/InputField.jsx';
import PasswordField from '../components/PasswordField.jsx';
import RoleSelector from '../components/RoleSelector.jsx';
import { Mail } from 'lucide-react';

export default function Login({ setAuth, setRole }) {
  const [form, setForm] = useState({ identifier: '', password: '', role: 'student' });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [remember, setRemember] = useState(true);
  const [submitError, setSubmitError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      setAuth(true);
      const storedRole = localStorage.getItem('role');
      const normalizedRole = storedRole ? storedRole.toString().trim().toLowerCase() : null;
      setRole(normalizedRole);
      navigate('/dashboard');
    }
  }, [setAuth, setRole, navigate]); // dependencies are stable via useCallback / react-router

  const onSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');

    // basic client-side validation
    const nextErrors = {};
    if (!form.identifier.trim()) nextErrors.identifier = 'Email or username is required.';
    if (!form.password) nextErrors.password = 'Password is required.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      toast.error('Please fill in the required fields.');
      return;
    }

    setLoading(true);
    try {
      const isEmail = form.identifier.includes('@');
      const payload = isEmail
        ? { email: form.identifier, password: form.password }
        : { username: form.identifier, password: form.password };
      const response = await api.post('/api/auth/login', payload);

      // Handle successful response (including demo mode)
      const token = response.data?.token || 'demo-token';
      const demoMode = !!response.data?.demo;
      const rawRole = demoMode
        ? (form.role || 'student')
        : (response.data?.user?.role || form.role || 'student');
      const normalizedRole = (rawRole || '').toString().trim().toLowerCase();

      localStorage.setItem('token', token);
      localStorage.setItem('role', normalizedRole);
      localStorage.setItem('username', response.data?.user?.name || (isEmail ? form.identifier.split('@')[0] : form.identifier));
      localStorage.setItem('email', response.data?.user?.email || (isEmail ? form.identifier : ''));
      setAuth(true);
      setRole(normalizedRole);

      if (response.data?.demo) {
        toast.success(response.data.message || 'Logged in (demo mode)');
      } else {
        toast.success('Logged in');
      }

      navigate('/dashboard');
    } catch (err) {
      const msg = err?.response?.data?.message || 'Login failed. Please check your credentials.';
      setSubmitError(msg);
      toast.error(msg);
      // Ensure no stale auth remains
      localStorage.removeItem('token');
      localStorage.removeItem('role');
      setAuth(false);
      setRole(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard mode="login">
      <div className="mb-5 flex items-center justify-between gap-2">
        <div>
          <div className="text-xs font-semibold tracking-[0.16em] text-indigo-500 uppercase">FocusED+</div>
          <div className="text-sm font-semibold text-gray-900 dark:text-gray-100">Welcome back</div>
          <p className="text-xs text-gray-500 dark:text-gray-400">Sign in to continue learning and teaching.</p>
        </div>
        <div className="hidden sm:flex flex-col items-end text-[10px] text-gray-400 dark:text-gray-500">
          <span>AI-powered learning & preparedness</span>
        </div>
      </div>

      <form onSubmit={onSubmit} className="space-y-4">
        <InputField
          label="Email or Username"
          name="identifier"
          value={form.identifier}
          onChange={(v) => setForm({ ...form, identifier: v })}
          placeholder="you@school.edu or username"
          icon={Mail}
          error={errors.identifier}
          autoComplete="email"
        />

        <PasswordField
          label="Password"
          name="password"
          value={form.password}
          onChange={(v) => setForm({ ...form, password: v })}
          placeholder="Enter your password"
          error={errors.password}
        />

        <RoleSelector value={form.role} onChange={(val) => setForm({ ...form, role: val })} />

        <div className="flex items-center justify-between text-xs">
          <label className="inline-flex items-center gap-2 cursor-pointer select-none text-gray-600 dark:text-gray-300">
            <input
              type="checkbox"
              className="h-3.5 w-3.5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
            />
            <span>Remember me</span>
          </label>
          <Link to="/help" className="text-indigo-600 hover:text-indigo-500 font-medium">
            Forgot password?
          </Link>
        </div>

        {submitError && (
          <p className="text-xs text-red-500">{submitError}</p>
        )}

        <button
          disabled={loading}
          className="w-full inline-flex justify-center items-center rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-medium py-2.5 shadow-lg shadow-indigo-500/30 hover:from-indigo-500 hover:to-violet-500 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {loading ? 'Signing in...' : 'Login'}
        </button>
      </form>

      <div className="mt-4 text-center text-xs">
        <span className="text-gray-500 dark:text-gray-400">No account?</span>{' '}
        <Link to="/register" className="text-indigo-600 hover:text-indigo-500 font-medium">
          Create one
        </Link>
      </div>
    </AuthCard>
  );
}
