import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import api from '../services/api';

const LiveClassContext = createContext(null);

const CLASS_ID = 'class101';

export function LiveClassProvider({ children, userRole }) {
  const [isActive, setIsActive] = useState(false);
  const [startedAt, setStartedAt] = useState(null);
  const [startedBy, setStartedBy] = useState(null);
  const [role, setRole] = useState(() => {
    const base = userRole || localStorage.getItem('role') || 'student';
    return String(base).trim().toLowerCase();
  });
  const [teacherName, setTeacherName] = useState(localStorage.getItem('username') || 'Teacher');
  const [statusLoaded, setStatusLoaded] = useState(false);
  const [joined, setJoined] = useState(false);
  const [liveQuizSession, setLiveQuizSession] = useState(null);
  const socketRef = useRef(null);

  // keep role in sync with App / localStorage
  useEffect(() => {
    const fromApp = userRole ? String(userRole).trim().toLowerCase() : null;
    const fromStorage = localStorage.getItem('role');
    const normalizedStorage = fromStorage ? fromStorage.toString().trim().toLowerCase() : null;
    const next = fromApp || normalizedStorage || 'student';
    setRole(prev => (prev === next ? prev : next));
  }, [userRole]);

  // initialize socket
  useEffect(() => {
    const url = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
    const s = io(url);
    socketRef.current = s;
    s.emit('joinClass', CLASS_ID);
    s.on('classStatus', (payload) => {
      if (!payload || String(payload.classId) !== String(CLASS_ID)) return;
      const online = payload.status === 'online';
      setIsActive(online);
      if (!online) setStartedAt(null);
    });
    s.on('quizSessionStarted', (payload) => {
      // payload sanitized by backend
      setLiveQuizSession(payload);
    });
    s.on('quizSessionEnded', ({ sessionId }) => {
      setLiveQuizSession((cur) => (cur && cur.sessionId === sessionId ? null : cur));
    });
    return () => s.disconnect();
  }, []);

  // pull initial status
  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get(`/api/class/status/${CLASS_ID}`);
        setIsActive(!!data?.isActive);
        setStartedAt(data?.startedAt || null);
        setStartedBy(data?.startedBy || null);
      } catch {}
      setStatusLoaded(true);
    })();
  }, []);

  const startClass = useCallback(async () => {
    try {
      const { data } = await api.post('/api/class/start', { classId: CLASS_ID, teacherName });
      setIsActive(true);
      setStartedAt(data?.startedAt || new Date().toISOString());
      setStartedBy(data?.startedBy || teacherName);
      setJoined(true);
    } catch (e) {}
  }, [teacherName]);

  const endClass = useCallback(async () => {
    try {
      await api.post('/api/class/end', { classId: CLASS_ID });
    } catch (e) {}
    setIsActive(false);
    setStartedAt(null);
    setJoined(false);
    setLiveQuizSession(null);
  }, []);

  const join = useCallback(() => setJoined(true), []);
  const leave = useCallback(() => setJoined(false), []);

  const clearLiveQuiz = useCallback(() => setLiveQuizSession(null), []);

  const announce = useCallback((text) => {
    if (!text) return;
    try {
      socketRef.current?.emit('sendMessage', {
        classId: CLASS_ID,
        senderId: 'live-control',
        senderName: teacherName || 'Teacher',
        text,
      });
    } catch {}
  }, [teacherName]);

  const ctx = useMemo(() => ({
    classId: CLASS_ID,
    role,
    isActive,
    startedAt,
    startedBy,
    statusLoaded,
    joined,
    liveQuizSession,
    startClass,
    endClass,
    join,
    leave,
    clearLiveQuiz,
    announce,
  }), [isActive, startedAt, startedBy, role, statusLoaded, joined, liveQuizSession, startClass, endClass, join, leave, clearLiveQuiz, announce]);

  return (
    <LiveClassContext.Provider value={ctx}>{children}</LiveClassContext.Provider>
  );
}

export function useLiveClass() {
  return useContext(LiveClassContext);
}
