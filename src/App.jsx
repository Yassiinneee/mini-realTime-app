import React, { useState, useEffect, useRef } from 'react';
import { HashRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import axios from 'axios';
import { 
  Send, 
  User, 
  Lock, 
  LogOut, 
  Users, 
  MessageSquare, 
  Plus, 
  LogIn, 
  AlertCircle, 
  CheckCircle, 
  Wifi, 
  WifiOff, 
  Loader2,
  Terminal,
  Activity,
  Cpu,
  ShieldAlert,
  Server,
  Columns,
  Trash2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Axios Instance
const api = axios.create();
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Helper for formatting message times in a techy format [HH:MM:SS]
const formatTime = (isoString) => {
  try {
    const date = new Date(isoString);
    const h = String(date.getHours()).padStart(2, '0');
    const m = String(date.getMinutes()).padStart(2, '0');
    const s = String(date.getSeconds()).padStart(2, '0');
    return `${h}:${m}:${s}`;
  } catch {
    return '00:00:00';
  }
};

// --- Authentication View (Login / Register) ---
function AuthPage({ onAuthSuccess }) {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    
    const trimmedUsername = username.trim();
    if (!trimmedUsername || !password) {
      setError('Veuillez remplir tous les champs.');
      return;
    }

    if (trimmedUsername.length < 3) {
      setError("Le nom d'utilisateur doit contenir au moins 3 caractères.");
      return;
    }

    if (password.length < 6) {
      setError('Le mot de passe doit contenir au moins 6 caractères.');
      return;
    }

    setLoading(true);
    try {
      const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
      const response = await api.post(endpoint, { username: trimmedUsername, password });
      
      const { token, user, message } = response.data;
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      
      if (!isLogin) {
        setSuccess(message || 'Compte créé avec succès ! Séquence de démarrage lancée...');
        setTimeout(() => {
          onAuthSuccess(token, user);
          navigate('/chat');
        }, 1500);
      } else {
        onAuthSuccess(token, user);
        navigate('/chat');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Une erreur système est survenue.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center p-4 cyber-grid">
      <motion.div 
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
        className="w-full max-w-md bg-[#0e1117] border border-slate-800 shadow-[0_0_30px_rgba(6,182,212,0.08)] overflow-hidden rounded-none"
        id="auth-card"
      >
        {/* Toggle tabs styled like terminal panels */}
        <div className="flex border-b border-slate-800 bg-[#0d0e12]">
          <button
            id="tab-login"
            onClick={() => { setIsLogin(true); setError(null); }}
            className={`flex-1 py-3 text-center font-mono font-bold text-xs uppercase tracking-[0.15em] transition-all flex items-center justify-center gap-2 ${
              isLogin 
                ? 'bg-[#0e1117] text-cyan-400 border-t-2 border-cyan-500' 
                : 'text-slate-500 hover:text-slate-300 hover:bg-slate-900/30'
            }`}
          >
            <LogIn className="w-3.5 h-3.5" />
            01. LOGIN
          </button>
          <button
            id="tab-register"
            onClick={() => { setIsLogin(false); setError(null); }}
            className={`flex-1 py-3 text-center font-mono font-bold text-xs uppercase tracking-[0.15em] transition-all flex items-center justify-center gap-2 ${
              !isLogin 
                ? 'bg-[#0e1117] text-cyan-400 border-t-2 border-cyan-500' 
                : 'text-slate-500 hover:text-slate-300 hover:bg-slate-900/30'
            }`}
          >
            <Plus className="w-3.5 h-3.5" />
            02. REGISTER
          </button>
        </div>

        <div className="p-6 md:p-8">
          <div className="mb-6 border-b border-dashed border-slate-800 pb-4">
            <div className="flex items-center gap-2 text-cyan-400 text-xs font-bold uppercase tracking-wider mb-1">
              <Terminal className="w-4 h-4 animate-pulse" />
              <span>SYSTEM AUTHENTICATION</span>
            </div>
            <p className="text-slate-400 text-xs font-mono leading-relaxed mt-1">
              {isLogin ? 'Veuillez saisir vos identifiants pour autoriser la connexion au réseau.' : 'Enregistrez un nouveau profil utilisateur crypté sur le serveur principal.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4" id="auth-form">
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-[10px] font-bold uppercase tracking-widest text-slate-500">NOM D'UTILISATEUR</label>
                <span className="text-[9px] text-slate-600 font-mono">[REQ_FIELD]</span>
              </div>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                  <User className="w-4 h-4" />
                </span>
                <input
                  id="input-username"
                  type="text"
                  placeholder="ex: ALICE"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 bg-[#07080b] border border-slate-800 rounded-none focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/35 text-slate-200 placeholder-slate-600 text-xs font-mono transition-all uppercase"
                  required
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-[10px] font-bold uppercase tracking-widest text-slate-500">MOT DE PASSE (BCRYPT)</label>
                <span className="text-[9px] text-slate-600 font-mono">[MIN_6_CHARS]</span>
              </div>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                  <Lock className="w-4 h-4" />
                </span>
                <input
                  id="input-password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 bg-[#07080b] border border-slate-800 rounded-none focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/35 text-slate-200 placeholder-slate-600 text-xs font-mono transition-all"
                  required
                />
              </div>
            </div>

            <AnimatePresence mode="wait">
              {error && (
                <motion.div 
                  id="auth-error"
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  className="flex items-start gap-2 bg-rose-950/20 border-l-2 border-rose-500 text-rose-400 text-xs font-mono p-3"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
                  <span>{error}</span>
                </motion.div>
              )}

              {success && (
                <motion.div 
                  id="auth-success"
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  className="flex items-start gap-2 bg-emerald-950/20 border-l-2 border-emerald-500 text-emerald-400 text-xs font-mono p-3"
                >
                  <CheckCircle className="w-4 h-4 shrink-0 text-emerald-500" />
                  <span>{success}</span>
                </motion.div>
              )}
            </AnimatePresence>

            <button
              id="btn-auth-submit"
              type="submit"
              disabled={loading}
              className="w-full mt-4 bg-cyan-950/60 hover:bg-cyan-900 border border-cyan-500 text-cyan-400 hover:text-cyan-200 font-bold py-3 text-xs tracking-widest uppercase transition-all duration-150 disabled:opacity-40 disabled:pointer-events-none flex items-center justify-center gap-2 shadow-[0_0_10px_rgba(6,182,212,0.1)] active:scale-[0.99]"
            >
              {loading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  INITIALISATION EN COURS...
                </>
              ) : (
                isLogin ? 'AUTORISER LA CONNEXION' : 'CREER LE PROFIL'
              )}
            </button>
          </form>
        </div>
      </motion.div>
    </div>
  );
}

// --- Protected Discussion View ---
function ChatPage({ user, onLogout }) {
  const [messages, setMessages] = useState([]);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [isConnected, setIsConnected] = useState(false);
  const [typingUsers, setTypingUsers] = useState([]);
  
  // Layout views: 'split' (both streams visible), 'stream_a' (only A focused), 'stream_b' (only B focused)
  const [viewLayout, setViewLayout] = useState('split');
  
  // Track individual stream input contents and targets
  const [inputs, setInputs] = useState({
    stream_a: { text: '', target: 'current' }, // target: 'current' (A), 'other' (B), 'both'
    stream_b: { text: '', target: 'current' }, // target: 'current' (B), 'other' (A), 'both'
  });

  const [unreadStreams, setUnreadStreams] = useState({
    stream_a: false,
    stream_b: false,
  });

  const socketRef = useRef(null);
  const scrollRefA = useRef(null);
  const scrollRefB = useRef(null);
  const typingTimeoutsRef = useRef({ stream_a: null, stream_b: null });
  const isTypingEmitRef = useRef({ stream_a: false, stream_b: false });
  const viewLayoutRef = useRef('split');

  const navigate = useNavigate();

  useEffect(() => {
    viewLayoutRef.current = viewLayout;
    if (viewLayout === 'stream_a') setUnreadStreams(p => ({ ...p, stream_a: false }));
    if (viewLayout === 'stream_b') setUnreadStreams(p => ({ ...p, stream_b: false }));
  }, [viewLayout]);

  const scrollToBottom = (stream) => {
    if (stream === 'stream_a' && scrollRefA.current) {
      scrollRefA.current.scrollIntoView({ behavior: 'smooth' });
    }
    if (stream === 'stream_b' && scrollRefB.current) {
      scrollRefB.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  useEffect(() => {
    scrollToBottom('stream_a');
  }, [messages, typingUsers, viewLayout, inputs.stream_a.target]);

  useEffect(() => {
    scrollToBottom('stream_b');
  }, [messages, typingUsers, viewLayout, inputs.stream_b.target]);

  // Load message history and setup sockets
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }

    // 1. Fetch historical messages
    api.get('/api/messages')
      .then((res) => {
        setMessages(res.data);
      })
      .catch((err) => {
        console.error('Error fetching message history:', err);
        if (err.response?.status === 401) {
          onLogout();
        }
      });

    // 2. Initialize Socket.IO connection
    const socketUrl = window.location.origin;
    const socket = io(socketUrl, {
      auth: { token },
      transports: ['websocket', 'polling']
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      setIsConnected(true);
      console.log('Socket connected successfully');
    });

    socket.on('disconnect', () => {
      setIsConnected(false);
      console.log('Socket disconnected');
    });

    socket.on('online_users', (users) => {
      setOnlineUsers(users);
    });

    socket.on('new_message', (message) => {
      setMessages((prev) => {
        if (prev.some(m => m.id === message.id)) return prev;
        return [...prev, message];
      });

      const msgStream = message.stream || 'stream_a';
      if (msgStream === 'both') {
        setUnreadStreams((prev) => ({
          stream_a: viewLayoutRef.current !== 'stream_a' && viewLayoutRef.current !== 'split' ? true : prev.stream_a,
          stream_b: viewLayoutRef.current !== 'stream_b' && viewLayoutRef.current !== 'split' ? true : prev.stream_b,
        }));
      } else {
        setUnreadStreams((prev) => ({
          ...prev,
          [msgStream]: viewLayoutRef.current !== msgStream && viewLayoutRef.current !== 'split' ? true : prev[msgStream],
        }));
      }
    });

    socket.on('user_typing', ({ username, isTyping, stream }) => {
      const msgStream = stream || 'stream_a';
      setTypingUsers((prev) => {
        if (isTyping) {
          if (prev.some(u => u.username === username && u.stream === msgStream)) return prev;
          return [...prev, { username, stream: msgStream }];
        } else {
          return prev.filter(u => !(u.username === username && u.stream === msgStream));
        }
      });
    });

    socket.on('message_deleted', (messageId) => {
      setMessages((prev) => prev.filter(m => m.id !== messageId));
    });

    socket.on('connect_error', (err) => {
      console.error('Socket connection error:', err.message);
      setIsConnected(false);
    });

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, [navigate, onLogout]);

  // Handle typing state for a specific stream
  const handleInputChange = (stream, e) => {
    const text = e.target.value;
    setInputs(prev => ({
      ...prev,
      [stream]: { ...prev[stream], text }
    }));

    if (!socketRef.current || !isConnected) return;

    // Determine destination target based on input settings
    const targetSet = inputs[stream].target;
    let actualTarget = stream;
    if (targetSet === 'other') actualTarget = stream === 'stream_a' ? 'stream_b' : 'stream_a';
    if (targetSet === 'both') actualTarget = 'both';

    if (!isTypingEmitRef.current[stream]) {
      isTypingEmitRef.current[stream] = true;
      socketRef.current.emit('typing', { isTyping: true, stream: actualTarget });
    }

    if (typingTimeoutsRef.current[stream]) clearTimeout(typingTimeoutsRef.current[stream]);

    typingTimeoutsRef.current[stream] = setTimeout(() => {
      if (socketRef.current && isConnected) {
        socketRef.current.emit('typing', { isTyping: false, stream: actualTarget });
        isTypingEmitRef.current[stream] = false;
      }
    }, 1500);
  };

  // Change target destination settings
  const handleTargetChange = (stream, newTarget) => {
    setInputs(prev => ({
      ...prev,
      [stream]: { ...prev[stream], target: newTarget }
    }));
    
    // Reset typing status on old target
    if (socketRef.current && isConnected && isTypingEmitRef.current[stream]) {
      socketRef.current.emit('typing', { isTyping: false, stream: 'stream_a' });
      socketRef.current.emit('typing', { isTyping: false, stream: 'stream_b' });
      socketRef.current.emit('typing', { isTyping: false, stream: 'both' });
      isTypingEmitRef.current[stream] = false;
    }
  };

  // Send message from a specific stream column
  const handleSendMessage = (stream, e) => {
    e.preventDefault();
    const text = inputs[stream].text;
    if (!text.trim() || !socketRef.current || !isConnected) return;

    if (typingTimeoutsRef.current[stream]) clearTimeout(typingTimeoutsRef.current[stream]);
    
    // Determine target
    const targetSet = inputs[stream].target;
    let actualTarget = stream;
    if (targetSet === 'other') actualTarget = stream === 'stream_a' ? 'stream_b' : 'stream_a';
    if (targetSet === 'both') actualTarget = 'both';

    socketRef.current.emit('typing', { isTyping: false, stream: actualTarget });
    isTypingEmitRef.current[stream] = false;

    socketRef.current.emit('send_message', { content: text.trim(), stream: actualTarget });
    
    setInputs(prev => ({
      ...prev,
      [stream]: { ...prev[stream], text: '' }
    }));
  };

  const handleDeleteMessage = (messageId) => {
    if (socketRef.current && socketRef.current.connected) {
      socketRef.current.emit('delete_message', messageId);
    } else {
      api.delete(`/api/messages/${messageId}`)
        .then(() => {
          setMessages(prev => prev.filter(m => m.id !== messageId));
        })
        .catch(err => {
          console.error('Failed to delete message:', err);
        });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-2 py-4 font-mono">
      {/* Discussion Header */}
      <div className="bg-[#0e1117] border border-slate-800 p-3 md:p-4 mb-4 flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-[0_0_15px_rgba(0,0,0,0.2)]">
        <div className="flex items-start md:items-center gap-3">
          <div className="p-2 bg-cyan-950/40 border border-cyan-800/40 text-cyan-400">
            <Server className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 bg-cyan-500 shadow-[0_0_10px_#06b6d4]"></span>
              <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-cyan-400">
                SALON DE DISCUSSION CENTRAL - DOUBLE FLUX
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-1.5 text-[10px] text-slate-500 font-mono">
              <div className="flex items-center gap-1.5">
                <span className="opacity-40 uppercase">STATUS:</span>
                {isConnected ? (
                  <span className="text-emerald-400 bg-emerald-950/20 px-1 border border-emerald-900/40 font-bold uppercase" id="connection-status-online">
                    ONLINE [STABLE]
                  </span>
                ) : (
                  <span className="text-rose-500 bg-rose-950/20 px-1 border border-rose-900/40 font-bold uppercase animate-pulse" id="connection-status-offline">
                    RECONNECTING
                  </span>
                )}
              </div>
              <span className="opacity-20 hidden sm:inline">|</span>
              <div className="flex items-center gap-1.5">
                <span className="opacity-40 uppercase">OPERATOR:</span>
                <span className="text-cyan-400 bg-cyan-950/10 px-1.5 py-0.2 border border-cyan-900/30" id="current-user-welcome">
                  {user.username.toUpperCase()}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Action Controls for Logging out */}
        <button
          id="btn-logout"
          onClick={onLogout}
          className="flex items-center justify-center gap-2 px-3 py-1.5 border border-slate-800 text-slate-400 hover:text-rose-400 hover:border-rose-900 hover:bg-rose-950/10 text-[10px] font-bold uppercase tracking-widest transition-all self-start md:self-auto"
        >
          <LogOut className="w-3.5 h-3.5" />
          DISCONNECT
        </button>
      </div>

      {/* Main Grid: Left Panel (Active Nodes) + Right Panel (Dual Feeds) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        
        {/* Left Panel: Online Users Sidebar */}
        <div className="lg:col-span-3 flex flex-col bg-[#0e1117] border border-slate-800 overflow-hidden h-[30vh] lg:h-[68vh]">
          <div className="p-3 border-b border-slate-800 bg-[#0d0e12] flex items-center justify-between">
            <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
              <Users className="w-3.5 h-3.5 text-slate-500" />
              <span>ACTIVE_NODES</span>
            </div>
            <span className="text-[10px] font-bold px-1.5 py-0.2 bg-cyan-950 text-cyan-400 border border-cyan-800/60" id="online-users-count">
              ({String(onlineUsers.length).padStart(2, '0')})
            </span>
          </div>

          <div className="p-2.5 border-b border-slate-800/40 bg-slate-950/30 text-[9px] text-slate-500 space-y-1 select-none">
            <div className="flex justify-between">
              <span>SYSTEM LANGUAGE</span>
              <span className="text-amber-400 font-semibold uppercase">[JAVASCRIPT/ES6]</span>
            </div>
            <div className="flex justify-between">
              <span>ROUTING ARCH</span>
              <span className="text-cyan-400 font-semibold">[CONTROLLERS/MODELS]</span>
            </div>
            <div className="h-1 bg-slate-900 w-full mt-1.5">
              <div className="h-full bg-cyan-500 w-[100%] shadow-[0_0_5px_#06b6d4]"></div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-2.5 space-y-1 bg-slate-950/20" id="online-users-list">
            {onlineUsers.length === 0 ? (
              <div className="text-center py-6 text-slate-600 text-xs font-mono">
                [NO_ACTIVE_CONN]
              </div>
            ) : (
              onlineUsers.map((onlineUser) => {
                const isMe = onlineUser.username.toLowerCase() === user.username.toLowerCase();
                return (
                  <div 
                    key={onlineUser.userId}
                    className={`flex items-center justify-between p-2 border transition-all ${
                      isMe
                        ? 'bg-cyan-950/15 border-cyan-900 text-cyan-300'
                        : 'border-slate-900 bg-slate-900/30 text-slate-400 hover:border-slate-800 hover:text-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="w-5 h-5 bg-slate-800 border border-slate-700 text-slate-300 flex items-center justify-center font-bold text-[9px] shrink-0">
                        {onlineUser.username.slice(0, 2).toUpperCase()}
                      </div>
                      <span className="font-bold text-xs truncate uppercase tracking-wide">
                        {onlineUser.username}
                        {isMe && ' [YOU]'}
                      </span>
                    </div>
                    
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="text-[8px] bg-slate-800 text-slate-500 px-1 py-0.2 font-mono">
                        ID: {onlineUser.userId.slice(0, 4).toUpperCase()}
                      </span>
                      <span className="relative flex h-1.5 w-1.5">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Panel: Feeds Wrapper (Split or Focused Layout) */}
        <div className="lg:col-span-9 flex flex-col h-[75vh] lg:h-[68vh] gap-3">
          
          {/* Controls for switching Layout Views */}
          <div className="bg-[#0e1117] border border-slate-800 p-2.5 flex items-center justify-between text-[10px] text-slate-500 select-none">
            <div className="flex items-center gap-2 font-bold uppercase tracking-wider text-slate-400">
              <Columns className="w-4 h-4 text-cyan-500" />
              <span>GRID LAYOUT CONTROLLER</span>
            </div>
            
            <div className="flex items-center gap-1.5 bg-slate-950 p-1 border border-slate-800">
              <button
                id="btn-layout-split"
                onClick={() => setViewLayout('split')}
                className={`px-3 py-1 text-[9px] font-bold uppercase tracking-wider font-mono transition-all ${
                  viewLayout === 'split'
                    ? 'bg-cyan-950 text-cyan-400 border border-cyan-800/60'
                    : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                SPLIT SCREEN [A + B]
              </button>
              <button
                id="btn-layout-a"
                onClick={() => setViewLayout('stream_a')}
                className={`px-3 py-1 text-[9px] font-bold uppercase tracking-wider font-mono transition-all flex items-center gap-1.5 ${
                  viewLayout === 'stream_a'
                    ? 'bg-cyan-950 text-cyan-400 border border-cyan-800/60'
                    : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                <div className={`w-1 h-1 ${unreadStreams.stream_a ? 'bg-rose-500 animate-pulse shadow-[0_0_4px_#f43f5e]' : 'bg-transparent'}`}></div>
                FEED STREAM A ONLY
              </button>
              <button
                id="btn-layout-b"
                onClick={() => setViewLayout('stream_b')}
                className={`px-3 py-1 text-[9px] font-bold uppercase tracking-wider font-mono transition-all flex items-center gap-1.5 ${
                  viewLayout === 'stream_b'
                    ? 'bg-cyan-950 text-cyan-400 border border-cyan-800/60'
                    : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                <div className={`w-1 h-1 ${unreadStreams.stream_b ? 'bg-rose-500 animate-pulse shadow-[0_0_4px_#f43f5e]' : 'bg-transparent'}`}></div>
                FEED STREAM B ONLY
              </button>
            </div>
          </div>

          {/* Active Feeds View Area */}
          <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-3 min-h-0 items-stretch">
            
            {/* COLUMN 1: STREAM A FEED */}
            {(viewLayout === 'split' || viewLayout === 'stream_a') && (
              <div className="flex flex-col bg-[#0e1117] border border-slate-800 overflow-hidden rounded-none min-h-0">
                {/* Header */}
                <div className="p-3 border-b border-slate-800 bg-[#0d0e12] flex items-center justify-between text-[10px]">
                  <div className="flex items-center gap-2 font-bold text-cyan-400 uppercase tracking-widest">
                    <span className="w-1.5 h-1.5 bg-cyan-400 shadow-[0_0_4px_#22d3ee]"></span>
                    <span>FEED STREAM A (USER A)</span>
                  </div>
                  <div className="flex items-center gap-1 text-[9px] text-slate-500 font-mono">
                    <Activity className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
                    <span>SYS_FEED_01</span>
                  </div>
                </div>

                {/* Messages Panel */}
                <div className="flex-grow overflow-y-auto p-3 space-y-3 bg-[#0a0b0e]/70 relative cyber-grid-dense min-h-0" id="messages-container-a">
                  {messages.filter(m => {
                    const msgStream = m.stream || 'stream_a';
                    return msgStream === 'stream_a' || msgStream === 'both';
                  }).length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-slate-600 text-center p-4">
                      <Terminal className="w-5 h-5 text-cyan-500/50 mb-1" />
                      <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        [FEED STREAM A IS EMPTY]
                      </h4>
                      <p className="text-[9px] text-slate-600 mt-1 max-w-xs leading-normal">
                        Use the chat bar below to broadcast or target messages directly into Feed A.
                      </p>
                    </div>
                  ) : (
                    messages
                      .filter(m => {
                        const msgStream = m.stream || 'stream_a';
                        return msgStream === 'stream_a' || msgStream === 'both';
                      })
                      .map((msg) => {
                        const isMe = msg.username.toLowerCase() === user.username.toLowerCase();
                        const msgStream = msg.stream || 'stream_a';
                        return (
                          <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                            {/* Metadata */}
                            <div className="flex items-center justify-between gap-2 mb-0.5 text-[9px] font-mono text-slate-500 w-full max-w-[85%]">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="text-slate-400 font-bold uppercase">
                                  {isMe ? '[YOU]' : msg.username}
                                </span>
                                <span className="opacity-30">•</span>
                                <span>[{formatTime(msg.timestamp)}]</span>
                                {msgStream === 'both' && (
                                  <span className="text-[8px] px-1 py-0.2 bg-cyan-950/80 text-cyan-400 border border-cyan-800/60 font-bold uppercase tracking-wider scale-90">
                                    [BROADCAST A+B]
                                  </span>
                                )}
                              </div>
                              <button
                                onClick={() => handleDeleteMessage(msg.id)}
                                title="Delete message"
                                className="opacity-40 hover:opacity-100 text-slate-500 hover:text-rose-400 p-0.5 transition-all"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                            {/* Content */}
                            <div className={`max-w-[85%] px-2.5 py-1.5 text-[11px] break-words font-mono ${
                              isMe 
                                ? 'bg-cyan-950/40 border border-cyan-800 text-cyan-200 border-r-2 border-r-cyan-400' 
                                : 'bg-slate-900/60 border border-slate-800 text-slate-300 border-l-2 border-l-slate-400'
                            }`}>
                              {msg.content}
                            </div>
                          </div>
                        );
                      })
                  )}

                  {/* Typing indicators */}
                  {typingUsers.filter(u => u.stream === 'stream_a' || u.stream === 'both').length > 0 && (
                    <div className="flex items-center gap-1.5 text-[9px] text-cyan-500 font-mono italic p-1 bg-cyan-950/10 border border-cyan-900/30 animate-pulse">
                      <span className="flex gap-0.5 shrink-0">
                        <span className="w-0.5 h-0.5 bg-cyan-400 rounded-full animate-bounce"></span>
                        <span className="w-0.5 h-0.5 bg-cyan-400 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                      </span>
                      <span>
                        TYPING: {typingUsers.filter(u => u.stream === 'stream_a' || u.stream === 'both').map(u => u.username).join(', ').toUpperCase()}
                      </span>
                    </div>
                  )}
                  <div ref={scrollRefA} />
                </div>

                {/* Input form */}
                <form onSubmit={(e) => handleSendMessage('stream_a', e)} className="p-2 border-t border-slate-800 bg-[#0d0e12] flex flex-col gap-1.5 shrink-0">
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="text-[8px] font-bold text-slate-500 uppercase tracking-widest font-mono">TARGET DESTINATION FOR FEED A:</span>
                    <select
                      value={inputs.stream_a.target}
                      onChange={(e) => handleTargetChange('stream_a', e.target.value)}
                      className="bg-[#07080b] border border-slate-800 text-[9px] text-cyan-400 font-bold px-1.5 py-0.5 focus:outline-none focus:border-cyan-500 uppercase font-mono cursor-pointer"
                    >
                      <option value="current">DIRECT STREAM A</option>
                      <option value="other">OPPOSITE FEED (B)</option>
                      <option value="both">BROADCAST (A + B)</option>
                    </select>
                  </div>
                  
                  <div className="flex items-center gap-1.5">
                    <div className="relative flex-1">
                      <span className="absolute inset-y-0 left-0 pl-2.5 flex items-center text-slate-600 text-[10px]">
                        &gt;&gt;
                      </span>
                      <input
                        type="text"
                        placeholder={
                          !isConnected 
                            ? "RECONNECTING TO PORT 3000..." 
                            : inputs.stream_a.target === 'current'
                            ? "SEND DIRECTLY TO FEED STREAM A..."
                            : inputs.stream_a.target === 'other'
                            ? "ROUTE DIRECTLY TO FEED STREAM B..."
                            : "BROADCAST TO BOTH STREAMS..."
                        }
                        disabled={!isConnected}
                        value={inputs.stream_a.text}
                        onChange={(e) => handleInputChange('stream_a', e)}
                        className="w-full pl-7 pr-3 py-1.5 bg-[#07080b] border border-slate-800 rounded-none focus:outline-none focus:border-cyan-500 text-slate-200 placeholder-slate-600 text-xs font-mono transition-all uppercase h-8"
                        autoComplete="off"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={!inputs.stream_a.text.trim() || !isConnected}
                      className="bg-cyan-950/60 hover:bg-cyan-900 text-cyan-400 hover:text-cyan-200 border border-cyan-800/80 disabled:opacity-30 disabled:pointer-events-none px-2.5 transition-all shadow-[0_0_10px_rgba(6,182,212,0.1)] shrink-0 h-8 flex items-center justify-center"
                    >
                      <Send className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* COLUMN 2: STREAM B FEED */}
            {(viewLayout === 'split' || viewLayout === 'stream_b') && (
              <div className="flex flex-col bg-[#0e1117] border border-slate-800 overflow-hidden rounded-none min-h-0">
                {/* Header */}
                <div className="p-3 border-b border-slate-800 bg-[#0d0e12] flex items-center justify-between text-[10px]">
                  <div className="flex items-center gap-2 font-bold text-amber-500 uppercase tracking-widest">
                    <span className="w-1.5 h-1.5 bg-amber-500 shadow-[0_0_4px_#f59e0b]"></span>
                    <span>FEED STREAM B (USER B)</span>
                  </div>
                  <div className="flex items-center gap-1 text-[9px] text-slate-500 font-mono">
                    <Activity className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
                    <span>SYS_FEED_02</span>
                  </div>
                </div>

                {/* Messages Panel */}
                <div className="flex-grow overflow-y-auto p-3 space-y-3 bg-[#0a0b0e]/70 relative cyber-grid-dense min-h-0" id="messages-container-b">
                  {messages.filter(m => {
                    const msgStream = m.stream || 'stream_a';
                    return msgStream === 'stream_b' || msgStream === 'both';
                  }).length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-slate-600 text-center p-4">
                      <Terminal className="w-5 h-5 text-amber-500/50 mb-1" />
                      <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        [FEED STREAM B IS EMPTY]
                      </h4>
                      <p className="text-[9px] text-slate-600 mt-1 max-w-xs leading-normal">
                        Use the chat bar below to broadcast or target messages directly into Feed B.
                      </p>
                    </div>
                  ) : (
                    messages
                      .filter(m => {
                        const msgStream = m.stream || 'stream_a';
                        return msgStream === 'stream_b' || msgStream === 'both';
                      })
                      .map((msg) => {
                        const isMe = msg.username.toLowerCase() === user.username.toLowerCase();
                        const msgStream = msg.stream || 'stream_a';
                        return (
                          <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                            {/* Metadata */}
                            <div className="flex items-center justify-between gap-2 mb-0.5 text-[9px] font-mono text-slate-500 w-full max-w-[85%]">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="text-slate-400 font-bold uppercase">
                                  {isMe ? '[YOU]' : msg.username}
                                </span>
                                <span className="opacity-30">•</span>
                                <span>[{formatTime(msg.timestamp)}]</span>
                                {msgStream === 'both' && (
                                  <span className="text-[8px] px-1 py-0.2 bg-cyan-950/80 text-cyan-400 border border-cyan-800/60 font-bold uppercase tracking-wider scale-90">
                                    [BROADCAST A+B]
                                  </span>
                                )}
                              </div>
                              <button
                                onClick={() => handleDeleteMessage(msg.id)}
                                title="Delete message"
                                className="opacity-40 hover:opacity-100 text-slate-500 hover:text-rose-400 p-0.5 transition-all"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                            {/* Content */}
                            <div className={`max-w-[85%] px-2.5 py-1.5 text-[11px] break-words font-mono ${
                              isMe 
                                ? 'bg-amber-950/30 border border-amber-800 text-amber-200 border-r-2 border-r-amber-500' 
                                : 'bg-slate-900/60 border border-slate-800 text-slate-300 border-l-2 border-l-slate-400'
                            }`}>
                              {msg.content}
                            </div>
                          </div>
                        );
                      })
                  )}

                  {/* Typing indicators */}
                  {typingUsers.filter(u => u.stream === 'stream_b' || u.stream === 'both').length > 0 && (
                    <div className="flex items-center gap-1.5 text-[9px] text-amber-500 font-mono italic p-1 bg-amber-950/10 border border-amber-900/30 animate-pulse">
                      <span className="flex gap-0.5 shrink-0">
                        <span className="w-0.5 h-0.5 bg-amber-400 rounded-full animate-bounce"></span>
                        <span className="w-0.5 h-0.5 bg-amber-400 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                      </span>
                      <span>
                        TYPING: {typingUsers.filter(u => u.stream === 'stream_b' || u.stream === 'both').map(u => u.username).join(', ').toUpperCase()}
                      </span>
                    </div>
                  )}
                  <div ref={scrollRefB} />
                </div>

                {/* Input form */}
                <form onSubmit={(e) => handleSendMessage('stream_b', e)} className="p-2 border-t border-slate-800 bg-[#0d0e12] flex flex-col gap-1.5 shrink-0">
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="text-[8px] font-bold text-slate-500 uppercase tracking-widest font-mono">TARGET DESTINATION FOR FEED B:</span>
                    <select
                      value={inputs.stream_b.target}
                      onChange={(e) => handleTargetChange('stream_b', e.target.value)}
                      className="bg-[#07080b] border border-slate-800 text-[9px] text-amber-400 font-bold px-1.5 py-0.5 focus:outline-none focus:border-amber-500 uppercase font-mono cursor-pointer"
                    >
                      <option value="current">DIRECT STREAM B</option>
                      <option value="other">OPPOSITE FEED (A)</option>
                      <option value="both">BROADCAST (A + B)</option>
                    </select>
                  </div>
                  
                  <div className="flex items-center gap-1.5">
                    <div className="relative flex-1">
                      <span className="absolute inset-y-0 left-0 pl-2.5 flex items-center text-slate-600 text-[10px]">
                        &gt;&gt;
                      </span>
                      <input
                        type="text"
                        placeholder={
                          !isConnected 
                            ? "RECONNECTING TO PORT 3000..." 
                            : inputs.stream_b.target === 'current'
                            ? "SEND DIRECTLY TO FEED STREAM B..."
                            : inputs.stream_b.target === 'other'
                            ? "ROUTE DIRECTLY TO FEED STREAM A..."
                            : "BROADCAST TO BOTH STREAMS..."
                        }
                        disabled={!isConnected}
                        value={inputs.stream_b.text}
                        onChange={(e) => handleInputChange('stream_b', e)}
                        className="w-full pl-7 pr-3 py-1.5 bg-[#07080b] border border-slate-800 rounded-none focus:outline-none focus:border-amber-500 text-slate-200 placeholder-slate-600 text-xs font-mono transition-all uppercase h-8"
                        autoComplete="off"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={!inputs.stream_b.text.trim() || !isConnected}
                      className="bg-amber-950/40 hover:bg-amber-900 text-amber-400 hover:text-amber-200 border border-amber-800/80 disabled:opacity-30 disabled:pointer-events-none px-2.5 transition-all shadow-[0_0_10px_rgba(245,158,11,0.1)] shrink-0 h-8 flex items-center justify-center"
                    >
                      <Send className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </form>
              </div>
            )}

          </div>

        </div>

      </div>
    </div>
  );
}

// --- Main App Entry Point ---
export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dbStatus, setDbStatus] = useState('checking');

  useEffect(() => {
    const checkDb = () => {
      api.get('/api/health')
        .then((res) => {
          setDbStatus(res.data.mongodb || 'offline_fallback');
        })
        .catch(() => {
          setDbStatus('offline_fallback');
        });
    };

    checkDb();
    const interval = setInterval(checkDb, 10000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    // Check for existing authenticated session
    const token = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    
    if (token && storedUser) {
      setUser(JSON.parse(storedUser));
      
      // Verify token with the backend
      api.get('/api/auth/me')
        .then((res) => {
          setUser(res.data.user);
          localStorage.setItem('user', JSON.stringify(res.data.user));
        })
        .catch(() => {
          // If token invalid, purge
          handleLogout();
        })
        .finally(() => {
          setLoading(false);
        });
    } else {
      setLoading(false);
    }
  }, []);

  const handleAuthSuccess = (token, authenticatedUser) => {
    setUser(authenticatedUser);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0A0B0E] flex flex-col items-center justify-center p-4 font-mono border-[6px] border-[#1A1C21]">
        <Loader2 className="w-8 h-8 text-cyan-500 animate-spin" />
        <p className="text-slate-500 text-xs mt-3 uppercase tracking-widest">INITIALISATION_EN_COURS...</p>
      </div>
    );
  }

  return (
    <Router>
      <div className="min-h-screen bg-[#0A0B0E] text-slate-300 flex flex-col justify-between border-[8px] border-[#1A1C21] relative overflow-hidden scanline-effect">
        
        {/* Decorative Glowing Top Accent */}
        <div className="w-full bg-cyan-500 h-[2px] shadow-[0_0_10px_#06b6d4]"></div>

        {/* Global Nav / Header */}
        <header className="w-full bg-[#0a0b0e] border-b border-slate-800 py-3.5 px-4 flex flex-col sm:flex-row items-center justify-between gap-3 select-none">
          <div className="flex items-center gap-2.5">
            <div className="w-2.5 h-2.5 bg-cyan-500 shadow-[0_0_8px_#06b6d4]"></div>
            <div>
              <h1 className="text-xs font-bold tracking-[0.2em] uppercase text-cyan-400 font-mono flex items-center gap-1.5">
                AEGIS-7 ORBITAL COMLINK
              </h1>
              <p className="text-[9px] font-bold text-slate-600 uppercase tracking-widest mt-0.5 font-mono">
                MINI-REALTIME DISCUSSION APPLET // PORT: 3000
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-4 text-[9px] font-mono font-bold text-slate-500 bg-[#0e1117] px-3 py-1.5 border border-slate-800">
            <div className="flex items-center gap-1.5">
              <span className={`w-1.5 h-1.5 rounded-none shadow-sm ${dbStatus === 'connected' ? 'bg-emerald-500 shadow-emerald-400' : 'bg-amber-500 shadow-amber-400'}`}></span>
              <span className="opacity-60 uppercase">DATABASE:</span>
              <span className={`${dbStatus === 'connected' ? 'text-emerald-400' : 'text-amber-400 animate-pulse'} font-bold`}>
                {dbStatus === 'connected' ? 'MONGODB' : 'LOCAL FALLBACK'}
              </span>
            </div>
            <span className="opacity-20">|</span>
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 bg-cyan-500 rounded-none shadow-[0_0_4px_#06b6d4]"></span>
              <span className="opacity-60 uppercase">SECURE AUTH</span>
              <span className="text-cyan-400 font-bold">JWT-BCRYPT</span>
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-grow py-4 bg-slate-950/20 px-2 sm:px-4">
          <Routes>
            <Route 
              path="/login" 
              element={user ? <Navigate to="/chat" replace /> : <AuthPage onAuthSuccess={handleAuthSuccess} />} 
            />
            <Route 
              path="/chat" 
              element={user ? <ChatPage user={user} onLogout={handleLogout} /> : <Navigate to="/login" replace />} 
            />
            <Route 
              path="*" 
              element={<Navigate to={user ? "/chat" : "/login"} replace />} 
            />
          </Routes>
        </main>

        {/* Footer */}
        <footer className="bg-[#0a0b0e] border-t border-slate-800 py-3 px-4 flex flex-col sm:flex-row items-center justify-between text-[9px] text-slate-600 font-mono tracking-wider select-none">
          <div>CORE_ENGINE_V9.0.0 // LANGUAGE: ES6 JAVASCRIPT</div>
          <div className="mt-1 sm:mt-0 uppercase">SECURITY LEVEL 4 // AUTHORIZED DOUBLE-FLUX CHAT CHANNEL</div>
        </footer>

      </div>
    </Router>
  );
}
