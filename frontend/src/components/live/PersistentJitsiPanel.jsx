import React, { useEffect, useRef, useState } from 'react';
import { useLiveClass } from '../../context/LiveClassContext.jsx';
import { toast } from 'react-toastify';

const JITSI_DOMAIN = 'meet.jit.si';

export default function PersistentJitsiPanel() {
  const { classId, role, isActive, joined, startClass, endClass, join, leave } = useLiveClass();
  const containerRef = useRef(null);
  const apiRef = useRef(null);
  const [loading, setLoading] = useState(false);
  const [scriptReady, setScriptReady] = useState(() => !!window.JitsiMeetExternalAPI);

  // load script once and track readiness
  useEffect(() => {
    if (window.JitsiMeetExternalAPI) {
      setScriptReady(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://meet.jit.si/external_api.js';
    script.async = true;
    script.onload = () => setScriptReady(true);
    script.onerror = () => {
      console.error('Failed to load Jitsi script');
      toast.error('Failed to load live class');
      setLoading(false);
    };
    document.body.appendChild(script);
    return () => {
      // keep script; do not remove to prevent unload
    };
  }, []);

  // init / teardown based on active + joined/role
  useEffect(() => {
    const shouldMount = isActive && (role === 'teacher' || joined);
    if (!shouldMount) {
      // Dispose local instance if exists
      if (apiRef.current) {
        try { apiRef.current.dispose(); } catch {}
        apiRef.current = null;
      }
      setLoading(false);
      return;
    }
    if (!scriptReady || !window.JitsiMeetExternalAPI || !containerRef.current || apiRef.current) return;

    setLoading(true);
    const options = {
      roomName: `FocusED_${classId}`,
      width: '100%',
      height: '100%',
      parentNode: containerRef.current,
      configOverwrite: {
        startWithAudioMuted: true,
        startWithVideoMuted: role !== 'teacher',
        enableWelcomePage: false,
        prejoinPageEnabled: false,
        disableDeepLinking: true,
      },
      interfaceConfigOverwrite: {
        TOOLBAR_BUTTONS: [
          'microphone','camera','desktop','fullscreen','fodeviceselection','hangup','chat','raisehand','videoquality','tileview','settings'
        ],
        SHOW_JITSI_WATERMARK: false,
        SHOW_WATERMARK_FOR_GUESTS: false,
        DEFAULT_BACKGROUND: '#111827',
      },
      userInfo: { displayName: localStorage.getItem('username') || (role === 'teacher' ? 'Teacher' : 'Student') },
    };

    try {
      apiRef.current = new window.JitsiMeetExternalAPI(JITSI_DOMAIN, options);

      let timeoutId = setTimeout(() => {
        setLoading(false);
        timeoutId = null;
      }, 15000);

      apiRef.current.addEventListener('videoConferenceJoined', () => {
        setLoading(false);
        if (timeoutId) {
          clearTimeout(timeoutId);
          timeoutId = null;
        }
      });
      apiRef.current.addEventListener('readyToClose', () => {
        // user hung up locally
        if (role === 'student') leave();
      });
    } catch (e) {
      console.error('Jitsi init failed', e);
      toast.error('Failed to load live class');
      setLoading(false);
    }
    // Do not dispose on route changes; cleanup of timeout handled above
  }, [isActive, joined, role, classId, leave, scriptReady]);

  const onEnd = () => {
    if (role === 'teacher') {
      try { apiRef.current?.executeCommand('hangup'); } catch {}
      endClass();
    } else {
      try { apiRef.current?.executeCommand('hangup'); } catch {}
      leave();
    }
  };

  return (
    <div className="relative h-full rounded-xl overflow-hidden border border-gray-200 dark:border-gray-800 bg-gray-900">
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-900 z-10">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-white text-sm">Joining live class...</p>
          </div>
        </div>
      )}
      {!isActive && role === 'teacher' && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-gray-900/70">
          <button onClick={startClass} className="px-5 py-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white shadow">Start Class</button>
        </div>
      )}
      {isActive && role === 'student' && !joined && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-gray-900/70">
          <button onClick={join} className="px-5 py-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white shadow">Join Live Class</button>
        </div>
      )}
      <div ref={containerRef} className="w-full h-[520px]" />
      {isActive && (
        <div className="absolute bottom-3 right-3 flex gap-2">
          <button onClick={onEnd} className="px-3 py-1.5 rounded-md bg-red-600 hover:bg-red-700 text-white text-sm">
            {role === 'teacher' ? 'End Class' : 'Leave'}
          </button>
        </div>
      )}
    </div>
  );
}
