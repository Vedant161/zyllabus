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
import axios from 'axios';
import { API_BASE_URL, SOCKET_URL } from '../config';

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
        const { data } = await axios.get(`${API_BASE_URL}/rooms/${roomId}`, {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        });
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
       const { data } = await axios.put(`${API_BASE_URL}/auth/profile`, { avatar: avatarUrl }, {
         headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
       });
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
    <div ref={containerRef} style={{ height: (isFullScreen ? '100vh' : 'calc(100vh - 80px)'), background: '#0a0a0a', color: '#fff', display: 'flex', flexDirection: 'column', overflow: 'hidden', position: 'relative' }}>
      <div id="lofi-player"></div>
      
      {/* Reaction Hub */}
      <div style={{ position: 'absolute', bottom: '100px', left: '2rem', zIndex: 100, pointerEvents: 'none' }}>
         <AnimatePresence>
            {reactions.map((r) => (
              <motion.div key={r.id} initial={{ y: 0, opacity: 0 }} animate={{ y: -150, opacity: 1 }} exit={{ opacity: 0 }} style={{ fontSize: '2.5rem', marginBottom: '10px' }}>
                 {r.emoji} <span style={{ fontSize: '0.8rem', background: 'rgba(0,0,0,0.5)', padding: '2px 8px', borderRadius: '10px' }}>{r.sender}</span>
              </motion.div>
            ))}
         </AnimatePresence>
      </div>

      <div style={{ flex: 1, display: 'flex', minHeight: 0, padding: '0.75rem' }}>
         <div style={{ flex: 1, display: 'flex', gap: '0.75rem' }}>
            <div style={{ flex: 1, display: 'flex', flexDirection: (isScreenSharing || isWhiteboardActive) ? 'row' : 'column', gap: '0.75rem', minHeight: 0 }}>
               {isWhiteboardActive && (
                 <div style={{ flex: 1, background: '#fff', borderRadius: '16px', position: 'relative', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <span style={{ color: '#000', fontWeight: 900 }}>ACADEMIC COLLABORATION ACTIVE</span>
                 </div>
               )}
               {isScreenSharing && <div style={{ flex: 1, background: '#000', borderRadius: '16px', border: '2px solid #3b82f6', position: 'relative' }}><VideoFeed stream={screenStream} isLocal={true} type="screen" /></div>}
               <div style={{ 
                 flex: (isScreenSharing || isWhiteboardActive) ? '0 0 280px' : 1,
                 display: (participants.length <= 1 && !isScreenSharing && !isWhiteboardActive) ? 'flex' : 'grid',
                 gridTemplateColumns: (participants.length > 1) ? (participants.length <= 4 ? 'repeat(2, 1fr)' : 'repeat(3, 1fr)') : '1fr',
                 alignItems: 'center', justifyContent: 'center', gap: '0.75rem', overflowY: 'auto' 
               }} className="custom-scrollbar">
                  {participants.map((p, i) => (
                    <div key={p.socketId || i} style={{ background: '#202124', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.05)', position: 'relative', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', width: (participants.length === 1 && !isScreenSharing && !isWhiteboardActive) ? '100%' : 'auto', height: (participants.length === 1 && !isScreenSharing && !isWhiteboardActive) ? '100%' : 'auto', minHeight: '160px', aspectRatio: (participants.length === 1 && !isScreenSharing && !isWhiteboardActive) ? 'auto' : '16/9' }}>
                       {(p._id === user._id && isVideoOn) ? (
                         <VideoFeed stream={localStream} isLocal={true} mirror blur={isBlurActive} />
                       ) : (
                         <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%' }}>
                            {p.avatar ? (
                              <img src={p.avatar} alt={p.name} style={{ width: participants.length === 1 ? '180px' : '88px', height: participants.length === 1 ? '180px' : '88px', borderRadius: '50%', objectFit: 'cover', border: '5px solid rgba(138, 180, 248, 0.4)' }} />
                            ) : (
                              <div style={{ width: participants.length === 1 ? '180px' : '72px', height: participants.length === 1 ? '180px' : '72px', borderRadius: '50%', background: `linear-gradient(135deg, ${['#3b82f6', '#8b5cf6', '#10b981'][i % 3]}, #000)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: participants.length === 1 ? '5rem' : '1.5rem', fontWeight: '950' }}>{p.name.charAt(0)}</div>
                            )}
                         </div>
                       )}
                       <div style={{ position: 'absolute', bottom: '0.75rem', left: '0.75rem', background: 'rgba(0,0,0,0.5)', padding: '0.3rem 0.6rem', borderRadius: '8px', fontSize: '0.8rem', fontWeight: '700' }}>{p.name}</div>
                       {(p.isHandRaised || (p._id === user._id && isHandRaised)) && (
                         <div style={{ position: 'absolute', top: '0.75rem', right: '0.75rem', background: '#f59e0b', padding: '8px', borderRadius: '12px', color: '#000', boxShadow: '0 0 20px rgba(245, 158, 11, 0.4)' }}><Hand size={20} fill="currentColor" /></div>
                       )}
                    </div>
                  ))}
               </div>
            </div>

            <AnimatePresence>
               {isBreak && (
                 <motion.div 
                   initial={{ opacity: 0, scale: 1.1 }} 
                   animate={{ opacity: 1, scale: 1 }} 
                   exit={{ opacity: 0, scale: 1.1 }}
                   style={{ 
                     position: 'absolute', inset: '0.75rem', 
                     background: 'rgba(15, 23, 42, 0.8)', 
                     backdropFilter: 'blur(40px)', 
                     borderRadius: '24px', 
                     zIndex: 200, 
                     display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                     border: '1px solid rgba(255,255,255,0.1)',
                     boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
                   }}
                 >
                    <motion.div 
                      animate={{ y: [0, -20, 0], rotate: [0, 5, -5, 0] }} 
                      transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                      style={{ background: 'rgba(59, 130, 246, 0.2)', padding: '3rem', borderRadius: '50%', marginBottom: '2rem' }}
                    >
                      <Coffee size={80} color="#60a5fa" />
                    </motion.div>
                    <h2 style={{ fontSize: '3rem', fontWeight: 900, marginBottom: '1rem', background: 'linear-gradient(to bottom, #fff, #94a3b8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Self-Care Break</h2>
                    <p style={{ color: '#94a3b8', fontSize: '1.2rem', marginBottom: '3rem', textAlign: 'center', maxWidth: '400px' }}>Stretch your legs, hydrate, and breathe. Your focus will be even sharper when you return.</p>
                    <button 
                      onClick={() => setIsBreak(false)}
                      style={{ background: '#fff', color: '#0f172a', border: 'none', padding: '1rem 2.5rem', borderRadius: '15px', fontWeight: '900', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '10px' }}
                    >
                       Resume Study <Play size={18} fill="currentColor" />
                    </button>
                 </motion.div>
               )}
            </AnimatePresence>

            <SidePanel active={activeSidePanel} onClose={() => setActiveSidePanel(null)} participants={participants} messages={messages} user={user} roomTitle={roomTitle} roomCode={roomCode} onSend={handleSendMessage} chatInput={chatInput} setChatInput={setChatInput} isHandRaised={isHandRaised} />
         </div>
      </div>

      {/* Meet Style Toolbar */}
      <div style={{ height: '80px', background: '#202124', padding: '0 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
         <div style={{ display: 'flex', gap: '1rem', minWidth: '220px' }}><span style={{ fontWeight: 500 }}>{roomTime}</span><div style={{ width: '1px', height: '16px', background: 'rgba(255,255,255,0.2)' }} /><span style={{ fontWeight: 500, opacity: 0.8 }}>{roomTitle}</span></div>

         <div style={{ display: 'flex', gap: '12px', position: 'relative' }}>
            <ControlCircle active={isMicOn} icon={isMicOn ? <Mic /> : <MicOff />} onClick={() => toggleMedia('mic')} />
            <ControlCircle active={isVideoOn} icon={isVideoOn ? <Video /> : <VideoOff />} onClick={() => toggleMedia('video')} />
            <ControlCircle active={showReactions} icon={<Smile />} onClick={() => setShowReactions(!showReactions)} />
            <ControlCircle active={isScreenSharing} icon={<MonitorUp />} onClick={toggleScreenShare} />
            <ControlCircle active={isHandRaised} icon={<Hand />} onClick={() => { const next = !isHandRaised; setIsHandRaised(next); socket.emit('toggle-hand', { roomId, status: next }); }} />
            <ControlCircle active={showMoreMenu} icon={<MoreVertical />} onClick={() => setShowMoreMenu(!showMoreMenu)} />
            <button 
              onClick={() => {
                localStreamRef.current?.getTracks().forEach(t => t.stop());
                screenStreamRef.current?.getTracks().forEach(t => t.stop());
                navigate('/study-hall');
              }} 
              style={{ width: '48px', height: '48px', borderRadius: '24px', background: '#ea4335', color: '#fff', border: 'none', cursor: 'pointer' }}
            >
              <LogOut size={24} />
            </button>
            <AnimatePresence>
               {showMoreMenu && (
                 <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} style={{ position: 'absolute', bottom: '110%', left: '50%', transform: 'translateX(-50%)', background: '#fff', padding: '0.5rem 0', borderRadius: '8px', minWidth: '240px', color: '#333', boxShadow: '0 10px 40px rgba(0,0,0,0.5)', zIndex: 1000 }}>
                    <MoreOption icon={<Cast />} text="Whiteboard" onClick={() => setIsWhiteboardActive(!isWhiteboardActive)} />
                    <MoreOption icon={<Maximize />} text="Full screen" onClick={() => { if (!document.fullscreenElement) containerRef.current.requestFullscreen(); else document.exitFullscreen(); setShowMoreMenu(false); }} />
                    <MoreOption icon={<Sparkles />} text="Background Blur" onClick={() => setIsBlurActive(!isBlurActive)} />
                    <MoreOption icon={<Settings />} text="Settings" onClick={() => { setShowSettingsModal(true); setShowMoreMenu(false); }} />
                 </motion.div>
               )}
            </AnimatePresence>
         </div>

         <div style={{ display: 'flex', gap: '16px', minWidth: '220px', justifyContent: 'flex-end', alignItems: 'center' }}>
            <div style={{ display: 'flex', gap: '8px' }}>
               <button onClick={() => setActiveSidePanel(activeSidePanel === 'info' ? null : 'info')} style={{ background: 'none', border: 'none', color: '#fff', padding: '10px', cursor: 'pointer' }}><Info size={22} /></button>
               <button onClick={() => setActiveSidePanel(activeSidePanel === 'participants' ? null : 'participants')} style={{ background: 'none', border: 'none', color: '#fff', padding: '10px', cursor: 'pointer' }}><Users size={22} /></button>
               <button onClick={() => setActiveSidePanel(activeSidePanel === 'chat' ? null : 'chat')} style={{ background: 'none', border: 'none', color: '#fff', padding: '10px', cursor: 'pointer' }}><MessageCircle size={22} /></button>
            </div>
            <div style={{ width: '1px', height: '24px', background: 'rgba(255,255,255,0.2)' }} />
            <div 
              style={{ position: 'relative', display: 'flex', alignItems: 'center' }}
              onMouseEnter={() => setShowVolumeSlider(true)}
              onMouseLeave={() => setShowVolumeSlider(false)}
            >
              <AnimatePresence>
                {showVolumeSlider && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    style={{ position: 'absolute', bottom: '100%', left: '50%', transform: 'translateX(-50%)', background: '#202124', padding: '15px 10px', borderRadius: '12px', marginBottom: '10px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', zIndex: 1000, boxShadow: '0 4px 12px rgba(0,0,0,0.5)' }}
                  >
                    <input 
                      type="range" min="0" max="100" value={lofiVolume} 
                      onChange={(e) => setLofiVolume(parseInt(e.target.value))}
                      style={{ 
                        writingMode: 'vertical-lr', 
                        direction: 'rtl',
                        appearance: 'none', 
                        width: '6px', 
                        height: '100px', 
                        cursor: 'pointer',
                        background: 'rgba(255,255,255,0.1)',
                        borderRadius: '3px',
                        outline: 'none'
                      }}
                    />
                    <div style={{ fontSize: '0.7rem', fontWeight: 'bold' }}>{lofiVolume}%</div>
                  </motion.div>
                )}
              </AnimatePresence>
              <button 
                onClick={() => setIsLofiPlaying(!isLofiPlaying)} 
                style={{ background: 'none', border: 'none', color: isLofiPlaying ? '#8ab4f8' : '#fff', padding: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <Music size={22} />
              </button>
            </div>
            <button onClick={() => setIsBreak(!isBreak)} style={{ background: 'none', border: 'none', color: isBreak ? '#8ab4f8' : '#fff', padding: '12px', cursor: 'pointer' }}><Coffee size={22} /></button>
         </div>
      </div>

      <AnimatePresence>
         {showSettingsModal && (
           <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 5000 }}>
              <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} style={{ width: '640px', height: '520px', background: '#fff', borderRadius: '12px', display: 'flex', color: '#000', overflow: 'hidden' }}>
                 <div style={{ width: '180px', borderRight: '1px solid #eee', padding: '1.5rem 0' }}>
                    <div style={{ padding: '0 1.5rem 1.5rem', fontWeight: 700, fontSize: '1.2rem' }}>Settings</div>
                    <SettingsTab active={settingsTab === 'audio'} icon={<Headphones size={20} />} text="Audio" onClick={() => setSettingsTab('audio')} />
                    <SettingsTab active={settingsTab === 'video'} icon={<Monitor size={20} />} text="Video" onClick={() => setSettingsTab('video')} />
                    <SettingsTab active={settingsTab === 'profile'} icon={<User size={20} />} text="Profile" onClick={() => setSettingsTab('profile')} />
                 </div> 
                 <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                    <div style={{ padding: '1rem', display: 'flex', justifyContent: 'flex-end' }}><X style={{ cursor: 'pointer' }} onClick={() => setShowSettingsModal(false)} /></div>
                    <div style={{ flex: 1, padding: '0 2rem 2rem', overflowY: 'auto' }}>
                       {settingsTab === 'audio' && (
                         <div>
                            <h4 style={{ margin: '0 0 1rem 0' }}>Microphone</h4>
                            {devices.audio.map(d => (<DeviceOption key={d.deviceId} label={d.label || 'Default Mic'} selected={selectedDevices.mic === d.deviceId} onClick={() => toggleMedia('mic', d.deviceId)} />))}
                         </div>
                       )}
                       {settingsTab === 'video' && (
                         <div>
                            <h4 style={{ margin: '0 0 1rem 0' }}>Camera</h4>
                            <div style={{ width: '100%', aspectRatio: '16/9', background: '#000', borderRadius: '8px', marginBottom: '1.5rem', overflow: 'hidden' }}>
                               <VideoFeed stream={localStream} isLocal mirror />
                            </div>
                            {devices.video.map(d => (<DeviceOption key={d.deviceId} label={d.label || 'Default Camera'} selected={selectedDevices.cam === d.deviceId} onClick={() => toggleMedia('video', d.deviceId)} />))}
                         </div>
                       )}
                       {settingsTab === 'profile' && (
                         <div>
                            <h4 style={{ margin: '0 0 1rem 0' }}>Identity</h4>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginBottom: '1.5rem' }}>
                               {avatarUrl ? <img src={avatarUrl} style={{ width: '80px', height: '80px', borderRadius: '50%', objectFit: 'cover' }} /> : <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: '#eee', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><User size={32} /></div>}
                               <div><div style={{ fontWeight: 700 }}>{user.name}</div><div style={{ fontSize: '0.85rem', color: '#666' }}>{user.email}</div></div>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                               <label style={{ fontSize: '0.75rem', fontWeight: 900, textTransform: 'uppercase' }}>Avatar URL</label>
                               <input value={avatarUrl} onChange={(e) => setAvatarUrl(e.target.value)} placeholder="https://..." style={{ padding: '0.75rem', borderRadius: '8px', border: '1px solid #ddd' }} />
                               <button onClick={updateAvatar} style={{ marginTop: '1rem', background: '#1a73e8', color: '#fff', border: 'none', padding: '0.75rem', borderRadius: '8px', cursor: 'pointer', fontWeight: 600 }}>Save Changes</button>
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

const SidePanel = ({ active, onClose, participants, messages, user, roomTitle, roomCode, onSend, chatInput, setChatInput, isHandRaised }) => (
   <AnimatePresence>
      {active && (
        <motion.div initial={{ x: 320, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 320, opacity: 0 }} style={{ width: '320px', background: '#fff', borderRadius: '16px', marginLeft: '0.5rem', display: 'flex', flexDirection: 'column', color: '#333' }}>
           <div style={{ padding: '1.2rem', borderBottom: '1px solid #eee', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontWeight: 700 }}>{active.toUpperCase()}</span><X onClick={onClose} style={{ cursor: 'pointer' }} size={20} />
           </div>
            <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem' }}>
              {active === 'chat' && messages.map((m, idx) => (<div key={idx} style={{ marginBottom: '1.2rem' }}><div style={{ fontSize: '0.75rem', fontWeight: 700 }}>{m.user}</div><div style={{ fontSize: '0.85rem' }}>{m.text}</div></div>))}
              {active === 'participants' && participants.map((p, idx) => (<div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '1rem' }}><User size={16} /><span>{p.name}</span>{(p.isHandRaised || (p._id === user._id && isHandRaised)) && <Hand size={14} color="#f59e0b" />}</div>))}
              {active === 'info' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                   <div>
                      <label style={{ fontSize: '0.7rem', fontWeight: 900, color: '#64748b', textTransform: 'uppercase', display: 'block', marginBottom: '8px' }}>Joining Code</label>
                      <div style={{ background: '#f8f9fa', padding: '1rem', borderRadius: '12px', border: '1px solid #eee', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                         <span style={{ fontSize: '1.2rem', fontWeight: '900', letterSpacing: '2px', color: '#1e293b' }}>{roomCode}</span>
                         <button 
                           onClick={() => { navigator.clipboard.writeText(roomCode); alert("Code copied!"); }}
                           style={{ background: '#1a73e8', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '8px', fontSize: '0.75rem', fontWeight: '700', cursor: 'pointer' }}
                         >Copy</button>
                      </div>
                   </div>
                   <div>
                      <label style={{ fontSize: '0.7rem', fontWeight: 900, color: '#64748b', textTransform: 'uppercase', display: 'block', marginBottom: '8px' }}>Invite Link</label>
                      <button 
                         onClick={() => { 
                           const url = window.location.href;
                           navigator.clipboard.writeText(url);
                         }}
                         style={{ width: '100%', background: '#fff', border: '1px solid #1a73e8', color: '#1a73e8', padding: '0.75rem', borderRadius: '12px', fontWeight: '700', fontSize: '0.85rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                      >
                         <Users size={16} /> Copy Link
                      </button>
                   </div>
                   <p style={{ fontSize: '0.8rem', color: '#64748b', lineHeight: '1.5' }}>Share this code or link with your friends to let them join your study session.</p>
                </div>
              )}
            </div>
           {active === 'chat' && (<form onSubmit={onSend} style={{ padding: '1rem', background: '#f8f9fa', display: 'flex', gap: '8px' }}><input value={chatInput} onChange={e => setChatInput(e.target.value)} placeholder="Send message" style={{ flex: 1, padding: '8px 16px', borderRadius: '20px', border: '1px solid #ddd' }} /><button style={{ background: 'none', border: 'none' }}><Send /></button></form>)}
        </motion.div>
      )}
   </AnimatePresence>
);

const ControlCircle = ({ active, icon, onClick }) => (<button onClick={onClick} style={{ width: '44px', height: '44px', borderRadius: '22px', background: active ? '#8ab4f8' : '#3c4043', border: 'none', color: active ? '#202124' : '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{React.cloneElement(icon, { size: 20 })}</button>);
const MoreOption = ({ icon, text, onClick }) => (<div onClick={onClick} style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '0.75rem 1.5rem', fontSize: '0.85rem', cursor: 'pointer' }} onMouseEnter={(e) => e.currentTarget.style.background = '#f5f5f5'} onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}>{icon} <span>{text}</span></div>);
const SettingsTab = ({ active, icon, text, onClick }) => (<div onClick={onClick} style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '0.75rem 1.5rem', fontSize: '0.9rem', cursor: 'pointer', background: active ? '#e8f0fe' : 'transparent', color: active ? '#1a73e8' : '#3c4043', borderTopRightRadius: '24px', borderBottomRightRadius: '24px' }}>{icon} <span>{text}</span></div>);
const DeviceOption = ({ label, selected, onClick }) => (<div onClick={onClick} style={{ padding: '0.75rem 1rem', borderRadius: '8px', border: selected ? '2px solid #1a73e8' : '1px solid #eee', marginBottom: '0.5rem', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: selected ? '#f8faff' : 'transparent' }}><span>{label}</span>{selected && <Check size={16} color="#1a73e8" />}</div>);

export default StudyRoom;
