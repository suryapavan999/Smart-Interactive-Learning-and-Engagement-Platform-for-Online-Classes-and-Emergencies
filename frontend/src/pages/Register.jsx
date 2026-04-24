import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { toast } from 'react-toastify';
import AuthCard from '../components/AuthCard.jsx';
import InputField from '../components/InputField.jsx';
import PasswordField from '../components/PasswordField.jsx';
import RoleSelector from '../components/RoleSelector.jsx';
import { User, Mail } from 'lucide-react';

export default function Register({ setAuth, setRole }) {
  const [form, setForm] = useState({ username: '', email: '', password: '', confirmPassword: '', role: 'student' });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      setAuth(true);
      const role = localStorage.getItem('role');
      setRole(role);
    }
  }, []); // Empty dependency array since setAuth and setRole are now stable with useCallback

  const onSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');

    const nextErrors = {};
    if (!form.username.trim()) nextErrors.username = 'Full name is required.';
    if (!form.email.trim()) nextErrors.email = 'Email is required.';
    else if (!/^\S+@\S+\.\S+$/.test(form.email)) nextErrors.email = 'Enter a valid email address.';
    if (!form.password) nextErrors.password = 'Password is required.';
    if (!form.confirmPassword) nextErrors.confirmPassword = 'Please confirm your password.';
    else if (form.password !== form.confirmPassword) nextErrors.confirmPassword = 'Passwords do not match.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      toast.error('Please fix the highlighted fields.');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        name: (form.username || '').trim(),
        email: (form.email || '').toLowerCase().trim(),
        password: form.password,
        role: form.role,
      };
      if (!payload.name || !payload.email || !payload.password) {
        throw { response: { status: 400, data: { message: 'Please fill all fields correctly.' } } };
      }
      const response = await api.post('/api/auth/register', payload);

      // Handle successful response (including demo mode)
      localStorage.setItem('username', form.username);
      localStorage.setItem('email', form.email);

      if (response.data?.demo) {
        toast.success(response.data.message || 'Registered in demo mode! You can now log in.');
      } else {
        toast.success('Registered! You can now log in.');
      }

      navigate('/login');
    } catch (err) {
      if (err?.response?.status === 400) {
        const msg = err?.response?.data?.message || 'Registration failed.';
        setSubmitError(msg);
        toast.error(msg);
      } else {
        // Network error or other issues - fallback to demo
        toast.warn('Backend not reachable. Using demo registration. You can now log in.');
        localStorage.setItem('username', form.username);
        localStorage.setItem('email', form.email);
        navigate('/login');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard mode="register">
      <div className="mb-5 flex items-center justify-between gap-2">
        <div>
          <div className="text-xs font-semibold tracking-[0.16em] text-indigo-500 uppercase">FocusED+</div>
          <div className="text-sm font-semibold text-gray-900 dark:text-gray-100">Create your account</div>
          <p className="text-xs text-gray-500 dark:text-gray-400">Join live classes, quizzes, and AI-powered assistance.</p>
        </div>
        <div className="hidden sm:flex flex-col items-end text-[10px] text-gray-400 dark:text-gray-500">
          <span>AI-powered learning & preparedness</span>
        </div>
      </div>

      <form onSubmit={onSubmit} className="space-y-4">
        <InputField
          label="Full Name"
          name="username"
          value={form.username}
          onChange={(v) => setForm({ ...form, username: v })}
          placeholder="Enter your full name"
          icon={User}
          error={errors.username}
        />

        <InputField
          label="Email"
          name="email"
          type="email"
          value={form.email}
          onChange={(v) => setForm({ ...form, email: v })}
          placeholder="you@school.edu"
          icon={Mail}
          error={errors.email}
          autoComplete="email"
        />

        <PasswordField
          label="Password"
          name="password"
          value={form.password}
          onChange={(v) => setForm({ ...form, password: v })}
          placeholder="Create a strong password"
          showStrength
          error={errors.password}
        />

        <PasswordField
          label="Confirm Password"
          name="confirmPassword"
          value={form.confirmPassword}
          onChange={(v) => setForm({ ...form, confirmPassword: v })}
          placeholder="Re-enter your password"
          error={errors.confirmPassword}
        />

        <RoleSelector value={form.role} onChange={(val) => setForm({ ...form, role: val })} />

        {submitError && (
          <p className="text-xs text-red-500">{submitError}</p>
        )}

        <button
          disabled={loading}
          className="w-full inline-flex justify-center items-center rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-medium py-2.5 shadow-lg shadow-indigo-500/30 hover:from-indigo-500 hover:to-violet-500 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {loading ? 'Registering...' : 'Create account'}
        </button>
      </form>

      <div className="mt-4 text-center text-xs">
        <span className="text-gray-500 dark:text-gray-400">Already have an account?</span>{' '}
        <Link to="/login" className="text-indigo-600 hover:text-indigo-500 font-medium">
          Login
        </Link>
      </div>
    </AuthCard>
  );
}
