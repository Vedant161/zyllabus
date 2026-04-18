import React, { useState, useEffect, useContext, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, Play, Pause, MessageCircle, 
  Mic, MicOff, Video, VideoOff, 
  Music, BookOpen, Coffee, Send, MonitorUp,
  LayoutGrid, Maximize, PanelRightClose, PanelRightOpen,
  LogOut, Shield, Sparkles, Wind, MoreVertical, Info, 
  Hand, Settings, Smile, Volume2, VolumeX, X, User,
  Tv, Sliders, Cast, MessageSquare, AlertCircle, HelpCircle,
  Monitor, Headphones, Speaker, Cpu, MousePointer2, Eraser, Download, Square, Circle, Minus, Check, Camera, Image
} from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import io from 'socket.io-client';
import api from '../services/api';
import { SOCKET_URL } from '../config';

// Shared Components
const VideoFeed = ({ stream, isLocal, mirror = false, type = 'camera', blur = false }) => {
  const videoRef = useRef(null);
  useEffect(() => { if (videoRef.current && stream) videoRef.current.srcObject = stream; }, [stream]);
  return (<video ref={videoRef} autoPlay playsInline muted={isLocal} style={{ width: '100%', height: '100%', objectFit: type === 'screen' ? 'contain' : 'cover', background: '#010101', borderRadius: '16px', transform: mirror ? 'scaleX(-1)' : 'none', filter: blur ? 'blur(10px)' : 'none', transition: '0.3s filter' }} />);
};

const StudyRoom = () => {
  const { user, updateUser } = useContext(AuthContext);
  const { roomId } = useParams();
  const navigate = useNavigate();
  const [socket, setSocket] = useState(null);
  const containerRef = useRef(null);
  
  // Media & Device States
  const [localStream, setLocalStream] = useState(null);
  const [screenStream, setScreenStream] = useState(null);
  const [isMicOn, setIsMicOn] = useState(false);
  const [isVideoOn, setIsVideoOn] = useState(false);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [isHandRaised, setIsHandRaised] = useState(false);
  const [isBlurActive, setIsBlurActive] = useState(false);
  const [devices, setDevices] = useState({ audio: [], video: [] });
  const [selectedDevices, setSelectedDevices] = useState({ mic: '', cam: '' });
  
  // UI States
  const [activeSidePanel, setActiveSidePanel] = useState(null); 
  const [showVolumeSlider, setShowVolumeSlider] = useState(false);
  const [showReactions, setShowReactions] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [isWhiteboardActive, setIsWhiteboardActive] = useState(false);
  const [settingsTab, setSettingsTab] = useState('audio');
  const [reactions, setReactions] = useState([]); 
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [isBreak, setIsBreak] = useState(false);
  
  // Profile Logic
  const [avatarUrl, setAvatarUrl] = useState(user?.avatar || '');

  // Room Metadata
  const [roomTitle, setRoomTitle] = useState('Study Hall Session');
  const [roomCode, setRoomCode] = useState('');
  const [participants, setParticipants] = useState([]);
  const [messages, setMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [roomTime, setRoomTime] = useState(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
  const [lofiVolume, setLofiVolume] = useState(50);
  const [isLofiPlaying, setIsLofiPlaying] = useState(false);
  const ytPlayerRef = useRef(null);
  const localStreamRef = useRef(null);
  const screenStreamRef = useRef(null);

  useEffect(() => {
    const s = io(SOCKET_URL, { transports: ['websocket', 'polling'], withCredentials: true });
    setSocket(s);
    const loadRoomData = async () => {
      try {
        const { data } = await api.get(`/rooms/${roomId}`);
        setRoomTitle(data.name);
        setRoomCode(data.roomCode);
      } catch (e) { console.error("Room data fetch failed."); }
    };
    loadRoomData();
    getMediaDevices();

    s.on('connect', () => s.emit('join-room', { roomId, user: { _id: user._id, name: user.name, avatar: user.avatar || avatarUrl } }));
    s.on('chat-history', (history) => setMessages(history));
    s.on('room-update', (list) => setParticipants(list));
    s.on('new-message', (m) => setMessages(prev => [...prev, m]));
    s.on('reaction-broadcast', (data) => {
       const id = Date.now();
       setReactions(prev => [...prev.slice(-10), { id, ...data }]);
       setTimeout(() => setReactions(prev => prev.filter(r => r.id !== id)), 3000);
    });

    document.body.style.overflow = 'hidden';
    const tInt = setInterval(() => setRoomTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })), 10000);
    return () => { 
      s.close(); 
      localStreamRef.current?.getTracks().forEach(t => t.stop()); 
      screenStreamRef.current?.getTracks().forEach(t => t.stop()); 
      document.body.style.overflow = 'auto'; 
      clearInterval(tInt); 
    };
  }, [user, roomId]);

  const getMediaDevices = async () => {
    try {
      const all = await navigator.mediaDevices.enumerateDevices();
      setDevices({
        audio: all.filter(d => d.kind === 'audioinput'),
        video: all.filter(d => d.kind === 'videoinput')
      });
    } catch (e) { console.error(e); }
  };

  const updateAvatar = async () => {
     try {
       const { data } = await api.put('/auth/profile', { avatar: avatarUrl });
       if (updateUser) updateUser(data);
       socket.emit('update-avatar', { roomId, userId: user._id, avatar: avatarUrl });
       alert("Profile updated!");
     } catch (e) { alert("Update failed."); }
  };

  const toggleMedia = async (type, overrideId) => {
    try {
      if (type === 'video') {
        const next = overrideId !== undefined ? true : !isVideoOn;
        if (next) {
          const s = await navigator.mediaDevices.getUserMedia({ video: { deviceId: overrideId || selectedDevices.cam }, audio: isMicOn });
          setLocalStream(s);
          localStreamRef.current = s; 
          setIsVideoOn(true);
          if (overrideId) setSelectedDevices(p => ({ ...p, cam: overrideId }));
          socket.emit('toggle-media', { roomId, type: 'video', status: true });
        } else {
          localStreamRef.current?.getVideoTracks().forEach(t => t.stop());
          setIsVideoOn(false);
          socket.emit('toggle-media', { roomId, type: 'video', status: false });
        }
      } else if (type === 'mic') {
        const next = overrideId !== undefined ? true : !isMicOn;
        const s = await navigator.mediaDevices.getUserMedia({ 
            audio: { deviceId: overrideId || selectedDevices.mic }, 
            video: isVideoOn ? { deviceId: selectedDevices.cam } : false 
        });
        setLocalStream(s); 
        localStreamRef.current = s;
        setIsMicOn(next);
        if (overrideId) setSelectedDevices(p => ({ ...p, mic: overrideId }));
        socket.emit('toggle-media', { roomId, type: 'mic', status: next });
      }
    } catch (e) { alert("Media device failed."); }
  };

  const toggleScreenShare = async () => {
    try {
      if (!isScreenSharing) {
        const s = await navigator.mediaDevices.getDisplayMedia({ 
          video: {
            displaySurface: "monitor",
            cursor: "always",
            frameRate: { ideal: 30, max: 60 },
            width: { max: 1920 },
            height: { max: 1080 }
          },
          audio: {
            echoCancellation: true,
            noiseSuppression: true
          }
        });
        setScreenStream(s); 
        screenStreamRef.current = s;
        setIsScreenSharing(true);
        s.getVideoTracks()[0].onended = () => { setIsScreenSharing(false); setScreenStream(null); screenStreamRef.current = null; };
      } else { 
        screenStreamRef.current?.getTracks().forEach(t => t.stop()); 
        setIsScreenSharing(false); 
        setScreenStream(null);
        screenStreamRef.current = null;
      }
    } catch (e) { console.error("Screen share failed:", e); }
  };

  const handleSendMessage = (e) => {
    if (e) e.preventDefault();
    if (!chatInput.trim()) return;
    socket.emit('send-message', { roomId, message: { userId: user._id, user: user.name, text: chatInput, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) } });
    setChatInput('');
  };

  useEffect(() => {
    if (!window.YT) {
      const tag = document.createElement('script'); tag.src = "https://www.youtube.com/iframe_api";
      const first = document.getElementsByTagName('script')[0]; first.parentNode.insertBefore(tag, first);
      window.onYouTubeIframeAPIReady = () => initPlayer();
    } else initPlayer();
    function initPlayer() {
      if (!document.getElementById('lofi-player')) return;
      new window.YT.Player('lofi-player', { 
        height: '0', 
        width: '0', 
        videoId: 'jfKfPfyJRdk', 
        playerVars: { 
          'autoplay': 0, 
          'controls': 0, 
          'disablekb': 1, 
          'fs': 0, 
          'iv_load_policy': 3, 
          'rel': 0, 
          'origin': window.location.origin 
        },
        events: { 
          'onReady': (e) => { 
            ytPlayerRef.current = e.target; 
            e.target.setVolume(lofiVolume); 
            if (isLofiPlaying) e.target.playVideo();
          } 
        } 
      });
    }
  }, []);

  useEffect(() => {
    if (ytPlayerRef.current && typeof ytPlayerRef.current.playVideo === 'function') {
      if (isLofiPlaying) {
        ytPlayerRef.current.playVideo();
      } else {
        ytPlayerRef.current.pauseVideo();
      }
    }
  }, [isLofiPlaying]);

  useEffect(() => {
    if (ytPlayerRef.current && typeof ytPlayerRef.current.setVolume === 'function') {
      ytPlayerRef.current.setVolume(lofiVolume);
    }
  }, [lofiVolume]);

  return (
    <div ref={containerRef} style={{ height: (isFullScreen ? '100vh' : 'calc(100vh - 0px)'), background: 'var(--bg-main)', color: '#fff', display: 'flex', flexDirection: 'column', overflow: 'hidden', position: 'relative' }}>
      <div id="lofi-player"></div>
      
      {/* Dynamic Background Pattern */}
      <div style={{ position: 'absolute', inset: 0, opacity: 0.05, backgroundImage: 'radial-gradient(var(--primary-color) 0.5px, transparent 0.5px)', backgroundSize: '30px 30px', pointerEvents: 'none' }}></div>
      <div style={{ position: 'absolute', top: '-10%', left: '-10%', width: '40%', height: '40%', background: 'radial-gradient(circle, rgba(59, 130, 246, 0.08) 0%, transparent 70%)', filter: 'blur(100px)', zIndex: 0, pointerEvents: 'none' }}></div>

      <div style={{ flex: 1, display: 'flex', minHeight: 0, padding: '1rem', position: 'relative', zIndex: 1 }}>
         <div style={{ flex: 1, display: 'flex', gap: '1rem' }}>
            <div style={{ flex: 1, display: 'flex', flexDirection: (isScreenSharing || isWhiteboardActive) ? 'row' : 'column', gap: '1rem', minHeight: 0 }}>
               {isWhiteboardActive && (
                 <div style={{ flex: 1, background: 'var(--bg-glass-strong)', backdropFilter: 'var(--blur-lg)', borderRadius: '24px', border: '1px solid var(--glass-border)', position: 'relative', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <div style={{ textAlign: 'center' }}>
                      <Cast size={48} color="var(--primary-color)" style={{ marginBottom: '1rem' }} />
                      <h3 style={{ margin: 0, fontWeight: 900, letterSpacing: '1px' }}>ACADEMIC WHITEBOARD ACTIVE</h3>
                      <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Collaborative canvas for rapid knowledge visualization.</p>
                    </div>
                 </div>
               )}
               {isScreenSharing && <div style={{ flex: 1, background: '#000', borderRadius: '24px', border: '2px solid var(--primary-color)', position: 'relative', overflow: 'hidden', boxShadow: '0 0 30px var(--primary-glow)' }}><VideoFeed stream={screenStream} isLocal={true} type="screen" /></div>}
               
               <div style={{ 
                 flex: (isScreenSharing || isWhiteboardActive) ? '0 0 320px' : 1,
                 display: 'grid',
                 gridTemplateColumns: (participants.length > 1) ? (participants.length <= 4 ? 'repeat(2, 1fr)' : 'repeat(3, 1fr)') : '1fr',
                 alignItems: 'center', justifyContent: 'center', gap: '1rem', overflowY: 'auto' 
               }} className="custom-scrollbar">
                  {participants.map((p, i) => (
                    <motion.div 
                      key={p.socketId || i} 
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      style={{ 
                        background: 'var(--bg-glass-strong)', 
                        borderRadius: '24px', 
                        border: '1px solid var(--glass-border)', 
                        position: 'relative', 
                        overflow: 'hidden', 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center',
                        aspectRatio: '16/9',
                        boxShadow: 'var(--shadow-glass)'
                      }}
                    >
                       {(p._id === user._id && isVideoOn) ? (
                         <VideoFeed stream={localStream} isLocal={true} mirror blur={isBlurActive} />
                       ) : (
                         <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%', position: 'relative' }}>
                            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.4) 0%, rgba(2, 2, 5, 0.4) 100%)' }}></div>
                            {p.avatar ? (
                              <img src={p.avatar} alt={p.name} style={{ width: '100px', height: '100px', borderRadius: '50%', objectFit: 'cover', border: '4px solid var(--primary-color)', zIndex: 1, boxShadow: '0 0 20px var(--primary-glow)' }} />
                            ) : (
                              <div style={{ width: '100px', height: '100px', borderRadius: '50%', background: 'var(--primary-light)', color: 'var(--primary-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem', fontWeight: '950', zIndex: 1, border: '4px solid var(--primary-color)' }}>{p.name.charAt(0)}</div>
                            )}
                         </div>
                       )}
                       
                       {/* Identity Badge */}
                       <div style={{ position: 'absolute', bottom: '1rem', left: '1rem', background: 'var(--bg-glass-strong)', backdropFilter: 'var(--blur-md)', padding: '0.4rem 0.8rem', borderRadius: '12px', fontSize: '0.8rem', fontWeight: '700', border: '1px solid var(--glass-border)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <div style={{ width: '8px', height: '8px', background: p.isMicOn ? '#10b981' : '#ef4444', borderRadius: '50%' }}></div>
                          {p.name} {p._id === user._id && '(You)'}
                       </div>

                       {(p.isHandRaised || (p._id === user._id && isHandRaised)) && (
                         <motion.div initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'var(--status-warning)', padding: '10px', borderRadius: '14px', color: '#000', boxShadow: '0 4px 20px rgba(245, 158, 11, 0.4)', zIndex: 5 }}><Hand size={22} fill="currentColor" /></motion.div>
                       )}
                    </motion.div>
                  ))}
               </div>
            </div>

            <SidePanel active={activeSidePanel} onClose={() => setActiveSidePanel(null)} participants={participants} messages={messages} user={user} roomTitle={roomTitle} roomCode={roomCode} onSend={handleSendMessage} chatInput={chatInput} setChatInput={setChatInput} isHandRaised={isHandRaised} />
         </div>
      </div>

      {/* Meet Style Floating Dock */}
      <div style={{ height: '100px', display: 'flex', justifyContent: 'center', alignItems: 'center', paddingBottom: '1.5rem', position: 'relative', zIndex: 10 }}>
         <motion.div 
           initial={{ y: 50, opacity: 0 }}
           animate={{ y: 0, opacity: 1 }}
           style={{ 
             background: 'var(--bg-glass-strong)', 
             backdropFilter: 'var(--blur-lg)', 
             padding: '0.75rem 2rem', 
             borderRadius: '28px', 
             display: 'flex', 
             alignItems: 'center', 
             gap: '1rem', 
             border: '1px solid var(--glass-border)',
             boxShadow: '0 20px 50px rgba(0,0,0,0.3)'
           }}
         >
            <div style={{ display: 'flex', gap: '0.75rem', paddingRight: '1rem', borderRight: '1px solid var(--glass-border)' }}>
               <span style={{ fontWeight: 800, fontSize: '0.9rem', color: 'var(--primary-color)' }}>{roomTime}</span>
               <div style={{ width: '1px', height: '16px', background: 'var(--glass-border)' }} />
               <span style={{ fontWeight: 700, fontSize: '0.9rem', opacity: 0.8, maxWidth: '150px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{roomTitle}</span>
            </div>

            <div style={{ display: 'flex', gap: '12px' }}>
               <ControlCircle active={isMicOn} icon={isMicOn ? <Mic /> : <MicOff />} onClick={() => toggleMedia('mic')} danger={!isMicOn} />
               <ControlCircle active={isVideoOn} icon={isVideoOn ? <Video /> : <VideoOff />} onClick={() => toggleMedia('video')} danger={!isVideoOn} />
               <ControlCircle active={showReactions} icon={<Smile />} onClick={() => setShowReactions(!showReactions)} />
               <ControlCircle active={isScreenSharing} icon={<MonitorUp />} onClick={toggleScreenShare} accent />
               <ControlCircle active={isHandRaised} icon={<Hand />} onClick={() => { const next = !isHandRaised; setIsHandRaised(next); socket.emit('toggle-hand', { roomId, status: next }); }} warning />
               <ControlCircle active={showMoreMenu} icon={<MoreVertical />} onClick={() => setShowMoreMenu(!showMoreMenu)} />
               
               <button 
                 onClick={() => {
                   localStreamRef.current?.getTracks().forEach(t => t.stop());
                   screenStreamRef.current?.getTracks().forEach(t => t.stop());
                   navigate('/study-hall');
                 }} 
                 style={{ width: '48px', height: '48px', borderRadius: '24px', background: 'var(--status-error)', color: '#fff', border: 'none', cursor: 'pointer', boxShadow: '0 8px 16px rgba(239, 68, 68, 0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'var(--transition)' }}
                 className="exit-btn"
               >
                 <LogOut size={22} />
               </button>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem', paddingLeft: '1rem', borderLeft: '1px solid var(--glass-border)' }}>
               <PanelTrigger active={activeSidePanel === 'info'} icon={<Info size={20} />} onClick={() => setActiveSidePanel(activeSidePanel === 'info' ? null : 'info')} />
               <PanelTrigger active={activeSidePanel === 'participants'} icon={<Users size={20} />} onClick={() => setActiveSidePanel(activeSidePanel === 'participants' ? null : 'participants')} />
               <PanelTrigger active={activeSidePanel === 'chat'} icon={<MessageCircle size={20} />} onClick={() => setActiveSidePanel(activeSidePanel === 'chat' ? null : 'chat')} />
            </div>
         </motion.div>
      </div>

      <AnimatePresence>
         {showMoreMenu && (
           <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }} style={{ position: 'absolute', bottom: '110px', left: '50%', transform: 'translateX(-50%)', background: 'var(--bg-glass-strong)', backdropFilter: 'var(--blur-lg)', padding: '0.75rem', borderRadius: '20px', minWidth: '220px', border: '1px solid var(--glass-border)', boxShadow: '0 20px 60px rgba(0,0,0,0.5)', zIndex: 1000 }}>
              <MoreOption icon={<Cast size={18} />} text="Interactive Whiteboard" onClick={() => { setIsWhiteboardActive(!isWhiteboardActive); setShowMoreMenu(false); }} active={isWhiteboardActive} />
              <MoreOption icon={<Sparkles size={18} />} text="AI Background Blur" onClick={() => { setIsBlurActive(!isBlurActive); setShowMoreMenu(false); }} active={isBlurActive} />
              <MoreOption icon={<Maximize size={18} />} text="Theatre Mode" onClick={() => { if (!document.fullscreenElement) containerRef.current.requestFullscreen(); else document.exitFullscreen(); setShowMoreMenu(false); }} />
              <div style={{ height: '1px', background: 'var(--glass-border)', margin: '0.5rem 0' }}></div>
              <MoreOption icon={<Music size={18} />} text="Study Lo-Fi Stream" onClick={() => { setIsLofiPlaying(!isLofiPlaying); setShowMoreMenu(false); }} active={isLofiPlaying} />
              <MoreOption icon={<Coffee size={18} />} text="Wellness Break" onClick={() => { setIsBreak(true); setShowMoreMenu(false); }} />
              <MoreOption icon={<Settings size={18} />} text="System Settings" onClick={() => { setShowSettingsModal(true); setShowMoreMenu(false); }} />
           </motion.div>
         )}
      </AnimatePresence>
      
      {/* REACTION BROADCAST LAYER */}
      <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 1000, overflow: 'hidden' }}>
        {reactions.map(r => (
          <motion.div
            key={r.id}
            initial={{ y: '100vh', x: `${40 + Math.random() * 20}%`, opacity: 0, scale: 0.5 }}
            animate={{ y: '-10vh', opacity: [0, 1, 1, 0], scale: [0.5, 1.2, 1.2, 0.8] }}
            transition={{ duration: 4, ease: "easeOut" }}
            style={{ position: 'absolute', fontSize: '3rem', filter: 'drop-shadow(0 0 10px rgba(255,255,255,0.3))' }}
          >
            {r.emoji}
          </motion.div>
        ))}
      </div>

      {/* WELLNESS BREAK OVERLAY */}
      <AnimatePresence>
        {isBreak && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }} 
            style={{ position: 'fixed', inset: 0, background: 'rgba(2, 2, 5, 0.9)', backdropFilter: 'blur(30px)', zIndex: 9000, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}
          >
            <div style={{ maxWidth: '400px', padding: '3rem' }}>
              <motion.div animate={{ rotate: [0, 10, -10, 0] }} transition={{ duration: 4, repeat: Infinity }} style={{ fontSize: '5rem', marginBottom: '2rem' }}>☕</motion.div>
              <h2 style={{ fontSize: '2.5rem', fontWeight: 950, letterSpacing: '-2px', marginBottom: '1rem' }}>Restoring Focus</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', lineHeight: '1.6', marginBottom: '3rem' }}>You are currently on a wellness break. Your scholarly presence is paused to maintain mental integrity.</p>
              <button onClick={() => setIsBreak(false)} className="btn btn-primary" style={{ width: '100%', height: '64px', borderRadius: '24px', fontSize: '1rem' }}>RESUME SESSION</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* REACTION HUB */}
      <AnimatePresence>
        {showReactions && (
          <motion.div 
            initial={{ scale: 0.8, opacity: 0, y: 20 }} 
            animate={{ scale: 1, opacity: 1, y: 0 }} 
            exit={{ scale: 0.8, opacity: 0, y: 20 }}
            style={{ position: 'absolute', bottom: '110px', left: '50%', transform: 'translateX(-50%)', background: 'var(--bg-glass-strong)', backdropFilter: 'var(--blur-lg)', padding: '0.75rem', borderRadius: '24px', border: '1px solid var(--glass-border)', boxShadow: '0 20px 60px rgba(0,0,0,0.5)', zIndex: 1000, display: 'flex', gap: '8px' }}
          >
            {['🔥', '👏', '❤️', '🎓', '🚀', '🧠'].map(emoji => (
              <motion.button 
                key={emoji}
                whileHover={{ scale: 1.3, y: -5 }}
                whileTap={{ scale: 0.8 }}
                onClick={() => {
                  socket.emit('send-reaction', { roomId, emoji });
                  setShowReactions(false);
                }}
                style={{ background: 'none', border: 'none', fontSize: '1.8rem', cursor: 'pointer', padding: '8px' }}
              >
                {emoji}
              </motion.button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
         {showSettingsModal && (
           <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(10px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 5000 }}>
              <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }} style={{ width: '700px', height: '560px', background: 'var(--bg-glass-strong)', backdropFilter: 'var(--blur-lg)', borderRadius: '32px', display: 'flex', color: '#fff', overflow: 'hidden', border: '1px solid var(--glass-border)', boxShadow: 'var(--shadow-lg)' }}>
                 <div style={{ width: '220px', borderRight: '1px solid var(--glass-border)', padding: '2rem 0', background: 'rgba(255,255,255,0.02)' }}>
                    <div style={{ padding: '0 2rem 2rem', fontWeight: 950, fontSize: '1.4rem', letterSpacing: '-0.02em', color: 'var(--primary-color)' }}>INTELLIGENCE</div>
                    <SettingsTab active={settingsTab === 'audio'} icon={<Mic size={20} />} text="Audio Core" onClick={() => setSettingsTab('audio')} />
                    <SettingsTab active={settingsTab === 'video'} icon={<Monitor size={20} />} text="Visual Sync" onClick={() => setSettingsTab('video')} />
                    <SettingsTab active={settingsTab === 'profile'} icon={<User size={20} />} text="Identity Card" onClick={() => setSettingsTab('profile')} />
                 </div> 
                 <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                    <div style={{ padding: '1.5rem', display: 'flex', justifyContent: 'flex-end' }}>
                       <button onClick={() => setShowSettingsModal(false)} style={{ background: 'var(--bg-glass)', border: 'none', color: '#fff', padding: '10px', borderRadius: '14px', cursor: 'pointer' }}><X size={20} /></button>
                    </div>
                    <div style={{ flex: 1, padding: '0 2.5rem 2.5rem', overflowY: 'auto' }} className="custom-scrollbar">
                       {settingsTab === 'audio' && (
                         <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                            <h4 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800 }}>Audio Input Nodes</h4>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                               {devices.audio.map(d => (<DeviceOption key={d.deviceId} label={d.label || 'Default Mic'} selected={selectedDevices.mic === d.deviceId} onClick={() => toggleMedia('mic', d.deviceId)} />))}
                            </div>
                         </div>
                       )}
                       {settingsTab === 'video' && (
                         <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                            <h4 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800 }}>Visual Feed Config</h4>
                            <div style={{ width: '100%', aspectRatio: '16/9', background: '#000', borderRadius: '20px', overflow: 'hidden', border: '1px solid var(--glass-border)' }}>
                               <VideoFeed stream={localStream} isLocal mirror />
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                               {devices.video.map(d => (<DeviceOption key={d.deviceId} label={d.label || 'Default Camera'} selected={selectedDevices.cam === d.deviceId} onClick={() => toggleMedia('video', d.deviceId)} />))}
                            </div>
                         </div>
                       )}
                       {settingsTab === 'profile' && (
                         <div style={{ display: 'flex', flexDirection: 'column', gap: '1.8rem' }}>
                            <h4 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800 }}>Scholar Profile</h4>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', padding: '1.5rem', background: 'var(--bg-glass)', borderRadius: '24px', border: '1px solid var(--glass-border)' }}>
                               {avatarUrl ? <img src={avatarUrl} style={{ width: '80px', height: '80px', borderRadius: '50%', objectFit: 'cover', border: '3px solid var(--primary-color)' }} /> : <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'var(--primary-light)', color: 'var(--primary-color)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><User size={32} /></div>}
                               <div><div style={{ fontWeight: 900, fontSize: '1.1rem' }}>{user.name}</div><div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{user.email}</div></div>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                               <div className="input-group">
                                  <label className="input-label" style={{ fontSize: '0.7rem', color: 'var(--primary-color)', fontWeight: 900 }}>IDENTITY MATRIX (AVATAR URL)</label>
                                  <input value={avatarUrl} onChange={(e) => setAvatarUrl(e.target.value)} placeholder="https://..." className="input-field" style={{ borderRadius: '16px' }} />
                               </div>
                               <button onClick={updateAvatar} className="btn btn-primary" style={{ height: '52px', fontSize: '1rem', fontWeight: 800 }}>Update Identity Profile</button>
                            </div>
                         </div>
                       )}
                    </div>
                 </div>
              </motion.div>
           </div>
         )}
      </AnimatePresence>
    </div>
  );
};

const ControlCircle = ({ icon, onClick, active, danger, warning, accent }) => {
  let bg = 'var(--bg-glass-strong)';
  let color = 'var(--text-primary)';
  let border = 'var(--glass-border)';
  
  if (danger) { bg = 'var(--status-error)'; color = '#fff'; border = 'transparent'; }
  else if (warning) { bg = active ? 'var(--status-warning)' : 'var(--bg-glass-strong)'; border = active ? 'transparent' : 'var(--glass-border)'; }
  else if (accent) { bg = active ? 'var(--primary-color)' : 'var(--bg-glass-strong)'; border = active ? 'transparent' : 'var(--glass-border)'; }
  else if (active) { bg = 'var(--primary-light)'; color = 'var(--primary-color)'; border = 'transparent'; }

  return (
    <motion.button 
      whileHover={{ scale: 1.1, y: -2 }}
      whileTap={{ scale: 0.9 }}
      onClick={onClick} 
      style={{ 
        width: '48px', height: '48px', borderRadius: '24px', 
        background: bg, color: color, border: `1px solid ${border}`, 
        cursor: 'pointer', display: 'flex', alignItems: 'center', 
        justifyContent: 'center', transition: 'all 0.2s ease',
        boxShadow: active ? '0 8px 20px rgba(0,0,0,0.2)' : 'none'
      }}
    >
      {React.cloneElement(icon, { size: 20 })}
    </motion.button>
  );
};

const PanelTrigger = ({ icon, onClick, active }) => (
  <button 
    onClick={onClick} 
    style={{ 
      background: active ? 'var(--primary-light)' : 'transparent', 
      border: 'none', color: active ? 'var(--primary-color)' : 'var(--text-secondary)', 
      padding: '12px', borderRadius: '16px', cursor: 'pointer', 
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      transition: 'var(--transition)'
    }}
  >
    {icon}
  </button>
);

const MoreOption = ({ icon, text, onClick, active }) => (
  <button 
    onClick={onClick} 
    style={{ 
      width: '100%', display: 'flex', alignItems: 'center', gap: '12px', 
      padding: '0.9rem 1rem', background: active ? 'var(--primary-light)' : 'transparent', 
      color: active ? 'var(--primary-color)' : 'var(--text-primary)', border: 'none', 
      borderRadius: '12px', cursor: 'pointer', fontSize: '0.9rem', 
      fontWeight: active ? '700' : '500', textAlign: 'left',
      transition: 'all 0.2s ease'
    }}
  >
    {icon} <span>{text}</span>
  </button>
);

const SidePanel = ({ active, onClose, participants, messages, user, roomCode, onSend, chatInput, setChatInput, isHandRaised }) => {
  if (!active) return null;
  return (
    <motion.aside 
      initial={{ x: 300, opacity: 0 }} 
      animate={{ x: 0, opacity: 1 }} 
      style={{ 
        width: '360px', background: 'var(--bg-glass-strong)', 
        backdropFilter: 'var(--blur-lg)', borderRadius: '28px', 
        border: '1px solid var(--glass-border)', display: 'flex', 
        flexDirection: 'column', overflow: 'hidden', boxShadow: 'var(--shadow-lg)',
        marginLeft: '1rem'
      }}
    >
      <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--glass-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h3 style={{ textTransform: 'uppercase', letterSpacing: '1px', fontSize: '0.8rem', fontWeight: '900', color: 'var(--primary-color)', margin: 0 }}>
          {active === 'chat' ? 'Session Chat' : active === 'participants' ? 'Scholars Present' : 'Session Intelligence'}
        </h3>
        <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}><X size={20} /></button>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem' }} className="custom-scrollbar">
         {active === 'chat' && (
           <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {messages.map((m, i) => (
                <div key={i} style={{ alignSelf: m.senderId === user._id ? 'flex-end' : 'flex-start', maxWidth: '85%' }}>
                   <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: '4px', marginLeft: '4px', fontWeight: 600 }}>{m.senderName} • {m.time}</div>
                   <div style={{ 
                     background: m.senderId === user._id ? 'var(--primary-color)' : 'var(--bg-main)', 
                     color: m.senderId === user._id ? '#fff' : 'var(--text-primary)', 
                     padding: '0.8rem 1.1rem', borderRadius: m.senderId === user._id ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                     fontSize: '0.9rem', boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                     border: m.senderId === user._id ? 'none' : '1px solid var(--glass-border)'
                   }}>
                      {m.text}
                   </div>
                </div>
              ))}
           </div>
         )}

         {active === 'participants' && (
           <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {participants.map((p, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '1rem', background: 'rgba(255,255,255,0.03)', borderRadius: '20px', border: '1px solid var(--glass-border)' }}>
                   {p.avatar ? <img src={p.avatar} style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover' }} /> : <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'var(--primary-light)', color: 'var(--primary-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '900', fontSize: '0.9rem' }}>{p.name.charAt(0)}</div>}
                   <div style={{ flex: 1, fontSize: '0.95rem', fontWeight: '700' }}>{p.name} {p._id === user._id && '(You)'}</div>
                   {(p.isHandRaised || (p._id === user._id && isHandRaised)) && <Hand size={16} color="var(--status-warning)" fill="var(--status-warning)" />}
                   {(p.role === 'Admin' || p.role === 'Chancellor') && <div style={{ background: 'var(--primary-light)', color: 'var(--primary-color)', padding: '4px 10px', borderRadius: '8px', fontSize: '0.65rem', fontWeight: '800' }}>GOVERNANCE</div>}
                </div>
              ))}
           </div>
         )}

         {active === 'info' && (
           <div style={{ display: 'flex', flexDirection: 'column', gap: '1.8rem' }}>
              <div style={{ background: 'var(--bg-main)', padding: '1.5rem', borderRadius: '24px', border: '1px solid var(--glass-border)' }}>
                 <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 900, marginBottom: '0.5rem', letterSpacing: '1px' }}>Department Logic Key</p>
                 <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <code style={{ fontSize: '1.5rem', fontWeight: 950, color: 'var(--primary-color)', letterSpacing: '2px' }}>{roomCode}</code>
                    <button onClick={() => { navigator.clipboard.writeText(roomCode); }} style={{ background: 'var(--primary-light)', border: 'none', color: 'var(--primary-color)', padding: '10px', borderRadius: '14px', cursor: 'pointer' }}><MonitorUp size={18} /></button>
                 </div>
              </div>
              <div>
                 <h4 style={{ fontSize: '1rem', fontWeight: 800, marginBottom: '1rem' }}>Collaboration Protocol</h4>
                 <ul style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', paddingLeft: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    <li>All research sessions are auto-saved to your profile.</li>
                    <li>Interactive whiteboard data persists for 24 hours.</li>
                    <li>AI noise suppression is active by default.</li>
                 </ul>
              </div>
           </div>
         )}
      </div>

      {active === 'chat' && (
        <div style={{ padding: '1.5rem', borderTop: '1px solid var(--glass-border)', background: 'rgba(255,255,255,0.02)' }}>
           <form onSubmit={onSend} style={{ display: 'flex', gap: '0.75rem' }}>
              <input 
                type="text" placeholder="Share knowledge..." 
                style={{ flex: 1, background: 'var(--bg-main)', border: '1px solid var(--glass-border)', borderRadius: '18px', padding: '0.8rem 1.25rem', color: '#fff', fontSize: '0.9rem' }} 
                value={chatInput} onChange={(e) => setChatInput(e.target.value)}
              />
              <button style={{ background: 'var(--primary-color)', color: '#fff', border: 'none', padding: '12px', borderRadius: '14px', cursor: 'pointer', boxShadow: '0 8px 16px rgba(59, 130, 246, 0.2)' }}><MessageCircle size={20} /></button>
           </form>
        </div>
      )}
    </motion.aside>
  );
};

const SettingsTab = ({ active, icon, text, onClick }) => (
  <div 
    onClick={onClick} 
    style={{ 
      display: 'flex', alignItems: 'center', gap: '1rem', padding: '0.9rem 1.5rem', 
      fontSize: '0.95rem', cursor: 'pointer', background: active ? 'rgba(59, 130, 246, 0.1)' : 'transparent', 
      color: active ? 'var(--primary-color)' : 'var(--text-secondary)', borderLeft: active ? '4px solid var(--primary-color)' : '4px solid transparent',
      transition: 'all 0.2s ease', fontWeight: active ? '800' : '500'
    }}
  >
    {icon} <span>{text}</span>
  </div>
);

const DeviceOption = ({ label, selected, onClick }) => (
  <div 
    onClick={onClick} 
    style={{ 
      padding: '1rem', borderRadius: '16px', border: selected ? '2px solid var(--primary-color)' : '1px solid var(--glass-border)', 
      cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center', 
      background: selected ? 'rgba(59, 130, 246, 0.05)' : 'var(--bg-glass)',
      transition: 'all 0.2s ease'
    }}
  >
    <span style={{ fontSize: '0.9rem', fontWeight: selected ? '700' : '500' }}>{label}</span>
    {selected && <Check size={18} color="var(--primary-color)" />}
  </div>
);

export default StudyRoom;
