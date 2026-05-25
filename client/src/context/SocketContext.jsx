import React, { createContext, useContext, useEffect, useState } from 'react';
import io from 'socket.io-client';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const SocketContext = createContext(null);

// Premium Synthetic Chime generator using Web Audio API
const playChime = () => {
  try {
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    
    // Smooth chime chime note sequence
    const notes = [523.25, 659.25, 783.99]; // C5, E5, G5
    const startTime = audioCtx.currentTime;
    
    notes.forEach((freq, index) => {
      const osc = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime + index * 0.08);
      
      gainNode.gain.setValueAtTime(0.08, startTime + index * 0.08);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, startTime + index * 0.08 + 0.3);
      
      osc.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      
      osc.start(startTime + index * 0.08);
      osc.stop(startTime + index * 0.08 + 0.35);
    });
  } catch (err) {
    console.warn('[AUDIO CONTEXT] Sound chime failed:', err);
  }
};

export const SocketProvider = ({ children }) => {
  const { user } = useAuth();
  const [socket, setSocket] = useState(null);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [liveEmails, setLiveEmails] = useState([]);

  useEffect(() => {
    if (!user) {
      if (socket) {
        socket.disconnect();
        setSocket(null);
      }
      return;
    }

    const socketUrl = 'http://localhost:5000';
    console.log(`[SOCKET CONTEXT] Connecting to server at: ${socketUrl}`);
    const newSocket = io(socketUrl, {
      withCredentials: true,
      transports: ['websocket']
    });

    newSocket.on('connect', () => {
      console.log(`[SOCKET CONTEXT] Connected with ID: ${newSocket.id}`);
      newSocket.emit('join_room', user._id);
    });

    newSocket.on('new_email', (email) => {
      console.log('[SOCKET CONTEXT] New live email received:', email);
      
      // Prepend to live emails state
      setLiveEmails(prev => [email, ...prev].slice(0, 50));
      
      // Play premium chime
      playChime();

      // Get appropriate icon for notification toast
      const getCategoryEmoji = (cat) => {
        switch (cat) {
          case 'Offer Letters': return '🎉';
          case 'Assessments': return '💻';
          case 'Deadline': return '⏰';
          case 'Registration Links': return '🔗';
          case 'Login/Activate Account': return '🔐';
          case 'Social': return '💬';
          case 'Spam': return '🚫';
          default: return '✉️';
        }
      };

      // Push custom React Hot Toast notification
      toast.custom((t) => (
        <div
          className={`${
            t.visible ? 'animate-enter' : 'animate-leave'
          } max-w-md w-full bg-white shadow-xl rounded-xl pointer-events-auto flex ring-1 ring-black ring-opacity-5 border-l-4 border-indigo-500 overflow-hidden`}
        >
          <div className="flex-1 w-0 p-4">
            <div className="flex items-start">
              <div className="flex-shrink-0 pt-0.5 text-2xl">
                {getCategoryEmoji(email.category)}
              </div>
              <div className="ml-3 flex-1">
                <p className="text-xs font-semibold text-indigo-500 tracking-wide uppercase">
                  {email.category}
                </p>
                <p className="text-sm font-bold text-slate-900 mt-0.5 truncate">
                  {email.subject}
                </p>
                <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">
                  From: {email.from}
                </p>
              </div>
            </div>
          </div>
          <div className="flex border-l border-slate-100">
            <button
              onClick={() => toast.dismiss(t.id)}
              className="w-full border border-transparent rounded-none rounded-r-lg p-4 flex items-center justify-center text-sm font-medium text-slate-400 hover:text-slate-500 focus:outline-none"
            >
              Close
            </button>
          </div>
        </div>
      ), { duration: 5000 });
    });

    newSocket.on('new_notification', (notification) => {
      console.log('[SOCKET CONTEXT] New notification item:', notification);
      setUnreadNotifications(prev => prev + 1);
    });

    setSocket(newSocket);

    return () => {
      newSocket.disconnect();
    };

  }, [user]);

  return (
    <SocketContext.Provider value={{ socket, unreadNotifications, setUnreadNotifications, liveEmails, setLiveEmails }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used inside a SocketProvider');
  }
  return context;
};
