import React, { useState, useEffect, useContext } from 'react';
import api from '../services/api';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { 
  BrainCircuit, Download, Eye, Calendar, User, ArrowLeft, Trash2, 
  ThumbsUp, ThumbsDown, Send, MessageSquare, Bot, Sparkles, X, CheckCircle2, AlertCircle, Volume2, Square, Play, Pause, FastForward
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

const FileDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, updateUser } = useContext(AuthContext);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [ytVideos, setYtVideos] = useState([]);
  const [ytLoading, setYtLoading] = useState(false);
  const [activeSearchQuery, setActiveSearchQuery] = useState('');
  const [keywords, setKeywords] = useState([]);
  
  // AI Chat & Interaction State
  const [chatMessage, setChatMessage] = useState('');
  const [chatHistory, setChatHistory] = useState([]);
  const [chatLoading, setChatLoading] = useState(false);
  const [interactions, setInteractions] = useState([]);
  const [comment, setComment] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  
  // Knowledge Test State
  const [quiz, setQuiz] = useState(null);
  const [quizLoading, setQuizLoading] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState(null);
  const [showAnalysis, setShowAnalysis] = useState(false);
  const [score, setScore] = useState(0);
  const [userAnswers, setUserAnswers] = useState([]);
  const [isQuizComplete, setIsQuizComplete] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);

  // Audio Lecture State
  const [isAudioLoading, setIsAudioLoading] = useState(false);
  const [audioScript, setAudioScript] = useState('');
  
  const [audioState, setAudioState] = useState({
    status: 'idle', // idle, playing, paused
    progress: 0,
    rate: 1,
    volume: 1,
  });

  const sentencesRef = React.useRef([]);
  const currentIndexRef = React.useRef(0);
  const currentUtteranceRef = React.useRef(null);

  useEffect(() => {
    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  const handlePlayAudio = async () => {
    if (audioState.status === 'playing' || audioState.status === 'paused') {
      // Toggle play/pause if already active
      if (audioState.status === 'playing') {
        window.speechSynthesis.pause();
        setAudioState(prev => ({ ...prev, status: 'paused' }));
      } else {
        window.speechSynthesis.resume();
        setAudioState(prev => ({ ...prev, status: 'playing' }));
      }
      return;
    }

    if (audioScript) {
      startPlayback(audioScript);
      return;
    }

    setIsAudioLoading(true);
    try {
      const res = await api.post(`/ai/generate-lecture-script/${id}`);
      setAudioScript(res.data.script);
      startPlayback(res.data.script);
    } catch (err) {
      console.error(err);
      alert('Failed to generate audio lecture.');
    } finally {
      setIsAudioLoading(false);
    }
  };

  const startPlayback = (text) => {
    window.speechSynthesis.cancel();
    const sentences = text.match(/[^.!?]+[.!?]*/g) || [text];
    sentencesRef.current = sentences.filter(s => s.trim().length > 0);
    
    if (sentencesRef.current.length === 0) return;
    
    setAudioState(prev => ({ ...prev, status: 'playing', progress: 0 }));
    playChunk(0, audioState.rate, audioState.volume);
  };

  const playChunk = (index, rate, volume) => {
    window.speechSynthesis.cancel();
    if (index >= sentencesRef.current.length) {
      setAudioState(prev => ({ ...prev, status: 'idle', progress: 100 }));
      currentUtteranceRef.current = null;
      return;
    }

    currentIndexRef.current = index;
    const text = sentencesRef.current[index];

    const utterance = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();
    const englishVoices = voices.filter(v => v.lang.startsWith('en'));
    if (englishVoices.length > 0) {
      utterance.voice = englishVoices.find(v => v.name.includes('Google') || v.name.includes('Premium') || v.name.includes('Natural')) || englishVoices[0];
    }
    
    utterance.rate = rate;
    utterance.volume = volume;

    utterance.onend = () => {
      if (currentUtteranceRef.current === utterance) {
        const nextProgress = ((index + 1) / sentencesRef.current.length) * 100;
        setAudioState(prev => {
          if (prev.status === 'playing') {
            setTimeout(() => playChunk(index + 1, prev.rate, prev.volume), 10);
          }
          return { ...prev, progress: nextProgress };
        });
      }
    };

    utterance.onerror = (e) => {
      if (e.error === 'interrupted' || e.error === 'canceled') return;
      if (currentUtteranceRef.current === utterance) {
        setTimeout(() => playChunk(index + 1, rate, volume), 10);
      }
    };

    currentUtteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  };

  const handleStop = () => {
    window.speechSynthesis.cancel();
    currentUtteranceRef.current = null;
    setAudioState(prev => ({ ...prev, status: 'idle', progress: 0 }));
  };

  const handleSeek = (e) => {
    const newProgress = Number(e.target.value);
    const newIndex = Math.floor((newProgress / 100) * sentencesRef.current.length);
    setAudioState(prev => ({ ...prev, progress: newProgress }));
    
    if (audioState.status !== 'idle') {
      playChunk(newIndex, audioState.rate, audioState.volume);
      if (audioState.status === 'paused') {
        window.speechSynthesis.pause();
      }
    }
  };

  const handleRateChange = (e) => {
    const newRate = Number(e.target.value);
    setAudioState(prev => ({ ...prev, rate: newRate }));
    if (audioState.status === 'playing') {
      playChunk(currentIndexRef.current, newRate, audioState.volume);
    }
  };

  const handleVolumeChange = (e) => {
    const newVol = Number(e.target.value);
    setAudioState(prev => ({ ...prev, volume: newVol }));
    if (audioState.status === 'playing') {
      playChunk(currentIndexRef.current, audioState.rate, newVol);
    }
  };

  useEffect(() => {
    const fetchFile = async () => {
      try {
        const res = await api.get(`/files/${id}`);
        setFile(res.data);
      } catch (err) { console.error(err); } finally { setLoading(false); }
    };
    fetchFile();
  }, [id]);

  useEffect(() => {
    const fetchYoutubeVideos = async () => {
      if (!file) return;
      setYtLoading(true);
      try {
        const res = await api.post('/youtube/search', {
          q: `${file.title} tutorial`, summary: file.aiSummary
        });
        setYtVideos(res.data.videos);
        setActiveSearchQuery(res.data.query);
        setKeywords(res.data.keywords || []);
      } catch (err) { console.error('Failed to fetch real YT videos:', err); } 
      finally { setYtLoading(false); }
    };
    if (file) { fetchYoutubeVideos(); fetchInteractions(); }
  }, [file]);

  const fetchInteractions = async () => {
    try {
      const { data } = await api.get(`/interactions/${id}`);
      setInteractions(data);
    } catch (err) { console.error(err); }
  };

  const handleInteraction = async (type, payload) => {
    try {
      if (type === 'vote') {
        const { data } = await api.post(`/interactions/${id}`, { type: 'vote', value: payload });
        setFile(prev => ({ ...prev, upvotes: data.upvotes, downvotes: data.downvotes }));
      } else if (type === 'comment') {
        if (!comment.trim()) return;
        await api.post(`/interactions/${id}`, { type: 'comment', comment, isAnonymous });
        setComment(''); fetchInteractions();
      }
    } catch (err) { console.error(err); }
  };

   const generateQuiz = async () => {
    setQuizLoading(true); setQuiz(null); setCurrentIdx(0); setSelectedOpt(null); setScore(0); setUserAnswers([]); setIsQuizComplete(false); setShowReviewModal(false);
    try {
      const { data } = await api.post(`/ai/generate-quiz/${id}`, {});
      setQuiz(data.questions);
    } catch (err) { console.error(err); } 
    finally { setQuizLoading(false); }
  };

   const handleAnalysis = () => {
    if (!selectedOpt) return;
    const isCorrect = selectedOpt === quiz[currentIdx].correctAnswer;
    if (isCorrect) setScore(prev => prev + 1);
    setUserAnswers(prev => [...prev, { question: quiz[currentIdx].questionText, selected: selectedOpt, correct: quiz[currentIdx].correctAnswer, explanation: quiz[currentIdx].explanation, isCorrect }]);
    
    // Automatically move to next question or end quiz
    setSelectedOpt(null);
    if (currentIdx < quiz.length - 1) setCurrentIdx(currentIdx + 1);
    else setIsQuizComplete(true);
  };

  const handleAIChat = async (e) => {
    e.preventDefault(); if (!chatMessage.trim()) return;
    const userMsg = { role: 'user', content: chatMessage };
    setChatHistory(prev => [...prev, userMsg]); setChatMessage(''); setChatLoading(true);
    try {
      const { data } = await api.post(`/ai/chat/${id}`, { message: chatMessage, history: chatHistory });
      setChatHistory(prev => [...prev, { role: 'assistant', content: data.response }]);
    } catch (err) {
      setChatHistory(prev => [...prev, { role: 'assistant', content: "I'm having trouble connecting to AI. Please try again." }]);
    } finally { setChatLoading(false); }
  };

  const handleDownload = async () => {
    try {
      const { data } = await api.post(`/files/${id}/download`, {});
      const response = await fetch(file.fileUrl); const blob = await response.blob();
      const url = window.URL.createObjectURL(blob); const link = document.createElement('a');
      link.href = url; const ext = file.fileUrl.split('.').pop().split('?')[0]; 
      link.setAttribute('download', `${file.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.${ext}`);
      document.body.appendChild(link); link.click(); document.body.removeChild(link);
      setFile(prev => ({ ...prev, downloads: data.downloads || prev.downloads + 1 }));
      if (data.creditsRemaining !== undefined && updateUser) {
        updateUser({ credits: data.creditsRemaining });
      }
    } catch (err) { 
      if (err.response && err.response.status === 403) {
        alert(err.response.data.message);
      } else {
        window.open(file.fileUrl, '_blank'); 
      }
    }
  };

  const getViewerUrl = (url) => {
    if (!url) return '';
    const lowerUrl = url.toLowerCase().split('?')[0];
    if (lowerUrl.endsWith('.pdf')) return `${url}#toolbar=0&navpanes=0&scrollbar=0`; 
    return `https://docs.google.com/gview?url=${encodeURIComponent(url)}&embedded=true`;
  };

  const handleDelete = async () => {
    if (window.confirm("Delete this resource?")) {
      try { await api.delete(`/files/${id}`); navigate('/'); } 
      catch (err) { alert('Failed to delete file.'); }
    }
  };

  const canDelete = file && user && (['System Root', 'B2B Executive', 'Content Moderator'].includes(user.role) || file.contributor?._id === user._id);

  if (loading) return (<div style={{ textAlign: 'center', padding: '5rem' }}><div className="loading-spinner" /><style>{`@keyframes spin { 100% { transform: rotate(360deg); } } .loading-spinner { width: 40px; height: 40px; border: 3px solid var(--primary-light); border-top-color: var(--primary-color); borderRadius: 50%; animation: spin 1s linear infinite; margin: 0 auto; }`}</style></div>);

  return (
    <div className="container" style={{ paddingTop: '1.5rem', paddingBottom: '4rem', maxWidth: '1200px', width: '95%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <Link to="/" className="btn btn-secondary" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem' }}><ArrowLeft size={16} /> Dashboard</Link>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
          {canDelete && (<button onClick={handleDelete} className="btn-danger-outline" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', border: '1px solid var(--error)', color: 'var(--error)', background: 'none', padding: '0.6rem 1rem', borderRadius: '12px', cursor: 'pointer', fontSize: '0.85rem' }}><Trash2 size={18} /> Delete</button>)}
          
          {audioState.status !== 'idle' ? (
            <div style={{ 
              display: 'flex', alignItems: 'center', gap: '1rem', 
              background: 'var(--bg-main)', 
              border: '1px solid var(--border-color)', 
              borderRadius: '12px', 
              padding: '0.6rem 1.25rem', 
              boxShadow: '0 2px 10px rgba(0,0,0,0.1)', 
              transition: 'all 0.2s ease'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <button onClick={handlePlayAudio} style={{ 
                  background: audioState.status === 'playing' ? 'var(--primary-color)' : 'transparent', 
                  border: `1px solid ${audioState.status === 'playing' ? 'var(--primary-color)' : 'var(--text-muted)'}`, 
                  color: audioState.status === 'playing' ? '#fff' : 'var(--text-primary)', 
                  cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', 
                  width: '32px', height: '32px', borderRadius: '50%', transition: 'all 0.2s',
                }}>
                  {audioState.status === 'playing' ? <Pause size={14} fill="currentColor" /> : <Play size={14} fill="currentColor" style={{ marginLeft: '2px' }} />}
                </button>
                <button onClick={handleStop} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', transition: 'color 0.2s' }} onMouseEnter={(e) => e.currentTarget.style.color = 'var(--text-primary)'} onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-muted)'}>
                  <Square size={14} fill="currentColor" />
                </button>
              </div>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: '2px', height: '20px', margin: '0 8px' }}>
                {[...Array(6)].map((_, i) => (
                  <div 
                    key={i} 
                    style={{ 
                      width: '3px', height: '100%', background: audioState.status === 'playing' ? 'var(--primary-color)' : 'var(--text-muted)', borderRadius: '3px',
                      animation: audioState.status === 'playing' ? `sound-wave ${0.6 + (i % 3) * 0.15}s ease-in-out infinite alternate` : 'none',
                      animationDelay: `${i * 0.1}s`,
                      transformOrigin: 'center',
                      transform: audioState.status === 'playing' ? 'scaleY(0.4)' : 'scaleY(0.15)',
                      transition: 'all 0.2s',
                      opacity: audioState.status === 'playing' ? 1 : 0.3
                    }} 
                  />
                ))}
              </div>
              
              <div style={{ width: '150px', display: 'flex', alignItems: 'center' }}>
                <input type="range" min="0" max="100" value={audioState.progress} onChange={handleSeek} className="professional-slider" style={{ width: '100%', cursor: 'pointer' }} />
              </div>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', borderLeft: '1px solid var(--border-color)', paddingLeft: '1rem', marginLeft: '0.5rem' }}>
                <select value={audioState.rate} onChange={handleRateChange} style={{ background: 'transparent', border: 'none', color: 'var(--text-primary)', fontSize: '0.75rem', cursor: 'pointer', outline: 'none', fontWeight: 600 }}>
                  <option value="0.75" style={{color: '#000'}}>0.75x Speed</option>
                  <option value="1" style={{color: '#000'}}>Normal</option>
                  <option value="1.25" style={{color: '#000'}}>1.25x Speed</option>
                  <option value="1.5" style={{color: '#000'}}>1.5x Speed</option>
                  <option value="2" style={{color: '#000'}}>2.0x Speed</option>
                </select>

                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Volume2 size={14} color="var(--text-muted)" />
                  <input type="range" min="0" max="1" step="0.1" value={audioState.volume} onChange={handleVolumeChange} className="professional-slider" style={{ width: '40px', cursor: 'pointer' }} />
                </div>
              </div>
            </div>
          ) : (
            <button 
              onClick={handlePlayAudio} 
              disabled={isAudioLoading}
              className="btn btn-secondary" 
              style={{ fontSize: '0.85rem', display: 'inline-flex', alignItems: 'center', gap: '0.5rem', border: '1px solid var(--primary-color)', color: 'var(--primary-color)', background: 'none', padding: '0.6rem 1rem', borderRadius: '12px', cursor: isAudioLoading ? 'not-allowed' : 'pointer', opacity: isAudioLoading ? 0.7 : 1 }}
            >
              {isAudioLoading ? <Bot style={{ animation: 'spin 1s linear infinite' }} size={18} /> : <Volume2 size={18} />}
              {isAudioLoading ? 'Generating Audio...' : 
                file.fileType === 'Notes' ? 'Play Audio Lecture' :
                file.fileType === 'Lab Manual' || file.fileType === 'Practical' ? 'Play Lab Instructions' :
                file.fileType === 'PYQ' ? 'Play Exam Strategy' :
                file.fileType === 'Assignment' ? 'Play Assignment Guide' : 'Play Audio Guide'
              }
            </button>
          )}

          <button onClick={handleDownload} className="btn btn-primary" style={{ fontSize: '0.85rem' }}><Download size={18} /> Download</button>
        </div>
      </div>

      <div className="main-file-grid">
        <div className="card" style={{ padding: '0', overflow: 'hidden', display: 'flex', flexDirection: 'column', height: 'clamp(400px, 60vh, 80vh)' }}>
          <div style={{ padding: '0.75rem 1.25rem', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg-main)' }}>
            <h2 style={{ margin: 0, fontSize: '1rem' }}>Document View</h2>
            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
               <a href={file.fileUrl} target="_blank" rel="noreferrer" className="btn-secondary" style={{ padding: '4px 10px', fontSize: '0.7rem', display: 'flex', alignItems: 'center', gap: '4px', textDecoration: 'none', borderRadius: '8px' }}><Bot size={14} /> Full Screen</a>
               <div style={{ display: 'flex', gap: '0.75rem', color: 'var(--text-muted)' }}><span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.75rem' }}><Eye size={14}/> {file.views}</span><span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.75rem' }}><Download size={14}/> {file.downloads}</span></div>
            </div>
          </div>
          <iframe src={getViewerUrl(file.fileUrl)} style={{ width: '100%', flex: 1, border: 'none', background: '#222' }} title={file.title} />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="card" style={{ padding: '1.5rem' }}>
            <h1 style={{ fontSize: 'clamp(1.25rem, 3vw, 1.6rem)', marginBottom: '0.5rem', lineHeight: 1.3 }}>{file.title}</h1>
            <p className="text-secondary" style={{ fontSize: '0.9rem', marginBottom: '1.25rem' }}>{file.description}</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '1.5rem' }}><span className="tag-chip">{file.fileType}</span><span className="tag-chip">Sem {file.semester}</span><span className="tag-chip">{file.subjectCode}</span></div>
            <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1.25rem' }}>
              <Link to={`/profile/${file.contributor?._id}`} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', textDecoration: 'none' }}>
                <div style={{ background: 'var(--primary-light)', color: 'var(--primary-color)', padding: '0.5rem', borderRadius: '50%' }}><User size={16} /></div>
                <div><p style={{ margin: 0, fontSize: '0.7rem', color: 'var(--text-muted)' }}>Contributor</p><strong style={{ color: 'var(--primary-color)', fontSize: '0.9rem' }}>{file.contributor?.name}</strong></div>
              </Link>
            </div>
          </div>
          <div className="card" style={{ background: 'rgba(59, 130, 246, 0.02)', border: '1px dashed rgba(59, 130, 246, 0.3)' }}>
              <h3 style={{ fontSize: '0.9rem', marginBottom: '1rem', opacity: 0.8 }}>Key Topics Identified</h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>{keywords.map((kw, i) => <span key={i} className="tag-chip" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)' }}>{kw}</span>)}</div>
          </div>
        </div>
      </div>
      
      <div className="secondary-file-grid">
        {file.aiSummary && file.aiSummary !== 'AI Summary failed to generate.' ? (
          <div className="card" style={{ border: '1px solid rgba(59, 130, 246, 0.2)', height: 'clamp(400px, 50vh, 600px)', display: 'flex', flexDirection: 'column', background: 'rgba(59, 130, 246, 0.01)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: 'var(--primary-color)', marginBottom: '1.25rem', fontSize: '1.1rem', fontWeight: 'bold', flexShrink: 0 }}>
              <BrainCircuit size={22} /> AI Concept Map
            </div>
            <div className="markdown-content custom-scrollbar" style={{ flex: 1, overflowY: 'auto', fontSize: '0.95rem' }}>
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {file.aiSummary}
              </ReactMarkdown>
            </div>
          </div>
        ) : <div className="card" style={{ height: '400px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>AI Processing Insights...</div>}

        <div className="card" style={{ height: 'clamp(400px, 50vh, 500px)', display: 'flex', flexDirection: 'column' }}>
           <h3 style={{ marginBottom: '1.25rem', flexShrink: 0, fontSize: '1rem' }}>Optimized Tutorials</h3>
           <div className="custom-scrollbar" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', flex: 1, overflowY: 'auto' }}>
             {ytVideos.length > 0 ? ytVideos.map((video, idx) => (
                <a key={idx} href={video.url} target="_blank" rel="noreferrer" className="yt-video-card" style={{ display: 'flex', gap: '12px', textDecoration: 'none', color: 'inherit' }}>
                  <img src={video.thumb} style={{ width: 'clamp(80px, 20vw, 120px)', borderRadius: '8px' }} alt="" />
                  <div style={{ flex: 1 }}><h4 style={{ fontSize: '0.8rem', margin: 0, fontWeight: 700, lineHeight: 1.4 }}>{video.title}</h4></div>
                </a>
             )) : <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Searching relevant resources...</p>}
           </div>
        </div>
      </div>

      <div className="interaction-file-grid">
        <div className="card" style={{ height: 'auto' }}>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem', fontSize: '1.1rem' }}><MessageSquare size={20} color="var(--primary-color)" /> Community</h3>
          <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem' }}>
            <button onClick={() => handleInteraction('vote', 1)} className="btn-vote" style={{ fontSize: '0.85rem' }}><ThumbsUp size={16} /> {file.upvotes || 0}</button>
            <button onClick={() => handleInteraction('vote', -1)} className="btn-vote" style={{ color: 'var(--error)', fontSize: '0.85rem' }}><ThumbsDown size={16} /> {file.downvotes || 0}</button>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
            <input value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Share thoughts..." className="input-field" style={{ flex: '1 1 200px', fontSize: '0.85rem', height: '44px' }} />
            <button onClick={() => handleInteraction('comment')} className="btn btn-primary" style={{ padding: '0 1rem', height: '44px' }}><Send size={18} /></button>
          </div>
          <div className="custom-scrollbar" style={{ maxHeight: '300px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {interactions.filter(i => i.type === 'comment').length > 0 ? interactions.filter(i => i.type === 'comment').map((item, idx) => (
              <div key={idx} style={{ padding: '0.75rem 1rem', background: 'rgba(255,255,255,0.02)', borderRadius: '12px', borderLeft: '3px solid var(--primary-color)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', marginBottom: '0.3rem', opacity: 0.8 }}><span style={{ fontWeight: 800 }}>{item.isAnonymous ? 'Anonymous' : item.userId?.name}</span><span>{new Date(item.createdAt).toLocaleDateString()}</span></div>
                <p style={{ margin: 0, fontSize: '0.85rem', lineHeight: 1.5 }}>{item.comment}</p>
              </div>
            )) : <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textAlign: 'center', padding: '1rem' }}>No comments yet. Be the first!</p>}
          </div>
        </div>

        <div className="card quiz-card" style={{ border: '1px solid rgba(245, 158, 11, 0.3)', minHeight: '500px', display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
            <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.1rem' }}><Sparkles size={20} color="#f59e0b" /> Knowledge Test</h3>
            {(!quiz || isQuizComplete) && (<button onClick={generateQuiz} disabled={quizLoading} className="btn btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.75rem' }}>{quizLoading ? 'Generating...' : (isQuizComplete ? 'Retake' : 'Start Test')}</button>)}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', flex: 1 }}>
            {quizLoading ? (
               <div style={{ textAlign: 'center', padding: '2rem' }}><div className="loading-spinner" /><p style={{ marginTop: '1rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>Llama-3 is analyzing the document context...</p></div>
            ) : isQuizComplete ? (
               <div style={{ textAlign: 'center', padding: '1rem' }}>
                  <Award size={48} color="var(--primary-color)" style={{ marginBottom: '1rem', margin: '0 auto 1.5rem' }} />
                  <h2 style={{ fontSize: '1.5rem', margin: '0 0 0.5rem 0' }}>Evaluation Over</h2>
                  <p style={{ fontSize: '1.1rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>Score: <strong>{score} / {quiz.length}</strong></p>
                  <button onClick={() => setShowReviewModal(true)} className="btn btn-secondary" style={{ width: '100%', marginBottom: '0.75rem', fontSize: '0.85rem' }}>DETAILED ANALYSIS</button>
                  <button onClick={generateQuiz} className="btn btn-primary" style={{ width: '100%', fontSize: '0.85rem' }}>NEW ATTEMPT</button>
               </div>
            ) : quiz ? (
               <motion.div key={currentIdx} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
                  <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginBottom: '0.5rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '1px' }}>Progress: {currentIdx + 1} / {quiz.length}</div>
                  <p style={{ fontSize: 'clamp(0.95rem, 2.5vw, 1.1rem)', fontWeight: 700, marginBottom: '1.5rem', lineHeight: 1.5 }}>{quiz[currentIdx].questionText}</p>
                  <div style={{ display: 'grid', gap: '0.75rem', flex: 1 }}>
                     {quiz[currentIdx].options.map(opt => (
                       <button 
                         key={opt} 
                         onClick={() => setSelectedOpt(opt)} 
                         style={{ 
                            textAlign: 'left', 
                            padding: '0.9rem 1.1rem', 
                            borderRadius: '12px', 
                            border: `2px solid ${selectedOpt === opt ? 'var(--primary-color)' : 'rgba(255,255,255,0.05)'}`, 
                            background: selectedOpt === opt ? 'rgba(59, 130, 246, 0.1)' : 'rgba(255,255,255,0.02)', 
                            color: 'var(--text-primary)',
                            fontSize: '0.85rem',
                            fontWeight: '500',
                            cursor: 'pointer', 
                            transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                            boxShadow: selectedOpt === opt ? '0 0 15px rgba(59, 130, 246, 0.2)' : 'none'
                         }}
                       >
                         {opt}
                       </button>
                     ))}
                  </div>
                  <div style={{ marginTop: '1.5rem' }}>
                    <button 
                      onClick={handleAnalysis} 
                      disabled={!selectedOpt} 
                      className="btn btn-primary" 
                      style={{ 
                        width: '100%', 
                        height: '50px', 
                        opacity: !selectedOpt ? 0.4 : 1,
                        cursor: !selectedOpt ? 'not-allowed' : 'pointer',
                        fontWeight: '800',
                        fontSize: '0.9rem'
                      }}
                    >
                      LOCK ANSWER
                    </button>
                  </div>
               </motion.div>
            ) : (
               <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}><BrainCircuit size={40} style={{ opacity: 0.1, marginBottom: '1rem', margin: '0 auto' }} /><p style={{ fontSize: '0.85rem' }}>Challenge yourself with an AI-generated quiz tailored to this content.</p></div>
            )}
          </div>
        </div>
      </div>

      {/* AI Assistant Hub */}
      <div className="card" style={{ background: '#0a0a0f', border: '1px solid rgba(59, 130, 246, 0.15)', height: 'clamp(500px, 60vh, 600px)', display: 'flex', flexDirection: 'column', padding: '0', marginTop: '2rem', overflow: 'hidden' }}>
        <div style={{ padding: '0.85rem 1.25rem', background: 'rgba(255,255,255,0.01)', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
           <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}><Bot size={20} color="#60a5fa" /><h3 style={{ margin: 0, fontSize: '0.85rem', color: '#f1f5f9', fontWeight: 800 }}>Academic Mentor</h3></div>
           <div style={{ color: '#64748b', fontSize: '0.65rem', fontWeight: 600 }}>Real-time Context Engine</div>
        </div>
        <div className="custom-scrollbar" style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
           {chatHistory.length === 0 ? (
             <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: '1rem', opacity: 0.3, padding: '2rem' }}>
               <Sparkles size={40} />
               <p style={{ textAlign: 'center', fontSize: '0.9rem' }}>Ask complex questions about equations, concepts, or missing context in the document.</p>
             </div>
           ) : chatHistory.map((chat, i) => (
             <div key={i} style={{ 
                padding: '1.25rem 1.5rem', 
                background: chat.role === 'user' ? 'rgba(255,255,255,0.02)' : 'transparent',
                borderBottom: '1px solid rgba(255,255,255,0.04)',
                display: 'flex',
                gap: '1.25rem'
             }}>
                <div style={{ flexShrink: 0, width: '28px', height: '28px', borderRadius: '6px', background: chat.role === 'user' ? '#3b82f6' : '#10a37f', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                   {chat.role === 'user' ? <User size={16} color="#fff" /> : <Bot size={16} color="#fff" />}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                   <div style={{ fontSize: '0.65rem', fontWeight: 900, color: '#64748b', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{chat.role === 'user' ? 'Student' : 'Professor AI'}</div>
                   <div className="markdown-content" style={{ fontSize: '0.9rem', color: '#e2e8f0', lineHeight: '1.6' }}>
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>
                        {chat.content}
                      </ReactMarkdown>
                   </div>
                </div>
             </div>
           ))}
           {chatLoading && (
             <div style={{ padding: '1.25rem 1.5rem', display: 'flex', gap: '1.25rem' }}>
                <div style={{ flexShrink: 0, width: '28px', height: '28px', borderRadius: '6px', background: '#10a37f', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Bot size={16} color="#fff" /></div>
                <div style={{ flex: 1 }}><span style={{ color: '#64748b', fontSize: '0.85rem' }}>Synthesizing knowledge...</span></div>
             </div>
           )}
        </div>
        <form onSubmit={handleAIChat} style={{ padding: '0.85rem', background: 'rgba(0,0,0,0.3)', display: 'flex', gap: '0.6rem' }}>
           <input value={chatMessage} onChange={e => setChatMessage(e.target.value)} placeholder="Dive deeper into this document..." className="input-field" style={{ flex: 1, background: '#0f172a', fontSize: '0.85rem', height: '44px' }} />
           <button type="submit" disabled={chatLoading} className="btn btn-primary" style={{ padding: '0 1rem', height: '44px', width: 'auto' }}><Send size={18} /></button>
        </form>
      </div>

      {/* Review Modal */}
      <AnimatePresence>
        {showReviewModal && (
          <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.92)', backdropFilter: 'blur(15px)', zIndex: 6000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
            <motion.div initial={{ y: 50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 50, opacity: 0 }} style={{ width: '100%', maxWidth: '800px', height: '85vh', background: '#0c0c12', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.1)', display: 'flex', flexDirection: 'column', overflow: 'hidden', boxShadow: '0 40px 100px rgba(0,0,0,0.8)' }}>
               <div style={{ padding: '1.5rem 2rem', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.01)' }}>
                  <div>
                    <h2 style={{ margin: 0, fontSize: '1.25rem' }}>Performance Audit</h2>
                    <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-muted)' }}>Final Accuracy: {Math.round((score/quiz.length)*100)}%</p>
                  </div>
                  <button onClick={() => setShowReviewModal(false)} style={{ background: 'rgba(255,255,255,0.05)', border: 'none', color: '#fff', padding: '8px', borderRadius: '50%', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><X size={20} /></button>
               </div>
               <div className="custom-scrollbar" style={{ flex: 1, overflowY: 'auto', padding: '1.5rem 2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                  {userAnswers.map((ans, idx) => (
                    <div key={idx} style={{ background: 'rgba(255,255,255,0.02)', padding: '1.25rem', borderRadius: '18px', border: `1px solid ${ans.isCorrect ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)'}` }}>
                       <div style={{ fontSize: '0.6rem', fontWeight: 900, color: 'var(--text-muted)', marginBottom: '0.5rem', letterSpacing: '0.5px' }}>MODULE {idx + 1}</div>
                       <h4 style={{ margin: '0 0 1.25rem 0', lineHeight: 1.5, fontSize: '1rem' }}>{ans.question}</h4>
                       <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.75rem', marginBottom: '1.25rem' }}>
                          <div style={{ padding: '0.85rem', borderRadius: '12px', background: ans.isCorrect ? 'rgba(16, 185, 129, 0.05)' : 'rgba(239, 68, 68, 0.05)', border: `1px solid ${ans.isCorrect ? 'var(--status-success)' : 'var(--status-error)'}` }}>
                             <label style={{ fontSize: '0.6rem', fontWeight: 950, display: 'block', marginBottom: '4px', opacity: 0.6, textTransform: 'uppercase' }}>Selected Input</label>
                             <div style={{ fontSize: '0.85rem', fontWeight: 700 }}>{ans.selected}</div>
                          </div>
                          {!ans.isCorrect && (
                            <div style={{ padding: '0.85rem', borderRadius: '12px', background: 'rgba(16, 185, 129, 0.05)', border: '1px solid var(--status-success)' }}>
                               <label style={{ fontSize: '0.6rem', fontWeight: 950, display: 'block', marginBottom: '4px', opacity: 0.6, textTransform: 'uppercase' }}>Target Match</label>
                               <div style={{ fontSize: '0.85rem', fontWeight: 700 }}>{ans.correct}</div>
                            </div>
                          )}
                       </div>
                       <div style={{ background: 'rgba(255,255,255,0.02)', padding: '1rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.04)' }}>
                          <h5 style={{ margin: '0 0 0.5rem 0', color: 'var(--primary-color)', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', fontWeight: 900, textTransform: 'uppercase' }}>🔥 AI Remediation</h5>
                          <p style={{ margin: 0, fontSize: '0.8rem', lineHeight: 1.6, color: 'var(--text-secondary)' }}>{ans.explanation}</p>
                       </div>
                    </div>
                  ))}
               </div>
               <div style={{ padding: '1.25rem 2rem', background: 'rgba(0,0,0,0.4)', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                  <button onClick={() => setShowReviewModal(false)} className="btn btn-primary" style={{ width: '100%', height: '52px', fontWeight: 800 }}>DETERMINE FOCUS AREAS</button>
               </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <style>{`
        .main-file-grid { display: grid; grid-template-columns: 2fr 1fr; gap: 2rem; align-items: start; }
        .secondary-file-grid { display: grid; grid-template-columns: 5fr 3fr; gap: 2rem; margin-top: 2rem; }
        .interaction-file-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 2rem; margin-top: 2rem; }

        @media (max-width: 1024px) {
          .main-file-grid { grid-template-columns: 1fr; }
          .secondary-file-grid { grid-template-columns: 1fr; }
          .interaction-file-grid { grid-template-columns: 1fr; }
        }

        .container::before {
          content: ''; position: fixed; top: -10%; left: -5%; width: 40vw; height: 40vw;
          background: radial-gradient(circle, rgba(59,130,246,0.08) 0%, transparent 60%);
          z-index: -1; pointer-events: none; filter: blur(40px);
        }
        .container::after {
          content: ''; position: fixed; bottom: -10%; right: -5%; width: 40vw; height: 40vw;
          background: radial-gradient(circle, rgba(139,92,246,0.06) 0%, transparent 60%);
          z-index: -1; pointer-events: none; filter: blur(40px);
        }

        @keyframes sound-wave {
          0% { transform: scaleY(0.15); }
          50% { transform: scaleY(1); }
          100% { transform: scaleY(0.15); }
        }
        
        .professional-slider {
          -webkit-appearance: none;
          background: rgba(255, 255, 255, 0.2);
          height: 4px;
          border-radius: 2px;
          outline: none;
        }
        .professional-slider::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 10px;
          height: 10px;
          border-radius: 50%;
          background: #fff;
          cursor: pointer;
          transition: transform 0.1s;
        }
        .professional-slider::-webkit-slider-thumb:hover {
          transform: scale(1.2);
        }

        .markdown-content h1, .markdown-content h2, .markdown-content h3 { margin: 1.25rem 0 0.75rem 0; color: #fff; font-size: 1.1rem; }
        .markdown-content p { margin-bottom: 0.75rem; color: #cbd5e1; }
        .markdown-content ul, .markdown-content ol { margin-bottom: 0.75rem; padding-left: 1.25rem; color: #cbd5e1; }
        .markdown-content li { margin-bottom: 0.4rem; }
        .markdown-content strong { color: #fff; font-weight: 700; }
        .btn-vote { flex: 1; padding: 0.65rem; border-radius: 12px; border: 1px solid rgba(255,255,255,0.1); background: transparent; color: var(--success); cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 0.5rem; transition: 0.2s; } 
        .btn-vote:hover { background: rgba(255,255,255,0.05); }
        .input-field { padding: 0.75rem 1rem; border-radius: 12px; border: 1px solid rgba(255,255,255,0.1); background: var(--bg-main); color: var(--text-primary); transition: 0.3s; } 
        .input-field:focus { border-color: var(--primary-color); outline: none; background: #000; }
        .tag-chip { background: rgba(59, 130, 246, 0.1); color: #60a5fa; padding: 0.25rem 0.75rem; border-radius: 20px; font-size: 0.7rem; font-weight: 800; border: 1px solid rgba(59, 130, 246, 0.1); }
        .yt-video-card:hover { transform: translateY(-2px); transition: 0.2s; }
      `}</style>
    </div>
  );
};

const Award = ({ size, color, style }) => <motion.div style={style} animate={{ rotate: [0, 10, -10, 0] }} transition={{ repeat: Infinity, duration: 2 }}><Bot size={size} color={color} /></motion.div>;

export default FileDetails;