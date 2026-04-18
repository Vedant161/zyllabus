import React, { useState, useEffect, useContext } from 'react';
import api from '../services/api';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { 
  BrainCircuit, Download, Eye, Calendar, User, ArrowLeft, Trash2, 
  ThumbsUp, ThumbsDown, Send, MessageSquare, Bot, Sparkles, X, CheckCircle2, AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

import useWindowSize from '../hooks/useWindowSize';

const FileDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const { width } = useWindowSize();
  const isMobile = width < 768;
  const isTablet = width < 1024;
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
  const [score, setScore] = useState(0);
  const [userAnswers, setUserAnswers] = useState([]);
  const [isQuizComplete, setIsQuizComplete] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);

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
        const res = await api.get('/youtube/search', {
          params: { q: `${file.title} tutorial`, summary: file.aiSummary }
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
      setChatHistory(prev => [...prev, { role: 'assistant', content: "Protocol Failure: AI Hub disconnected." }]);
    } finally { setChatLoading(false); }
  };

  const handleDownload = async () => {
    try {
      await api.post(`/files/${id}/download`, {});
      const response = await fetch(file.fileUrl); const blob = await response.blob();
      const url = window.URL.createObjectURL(blob); const link = document.createElement('a');
      link.href = url; const ext = file.fileUrl.split('.').pop().split('?')[0]; 
      link.setAttribute('download', `${file.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.${ext}`);
      document.body.appendChild(link); link.click(); document.body.removeChild(link);
      setFile(prev => ({ ...prev, downloads: prev.downloads + 1 }));
    } catch (err) { window.open(file.fileUrl, '_blank'); }
  };

  const getViewerUrl = (url) => {
    if (!url) return '';
    const lowerUrl = url.toLowerCase().split('?')[0];
    if (lowerUrl.endsWith('.pdf')) return `${url}#toolbar=0&navpanes=0&scrollbar=0`; 
    return `https://docs.google.com/gview?url=${encodeURIComponent(url)}&embedded=true`;
  };

  const handleDelete = async () => {
    if (window.confirm("Purge this academic resource? This action is irreversible.")) {
      try { await api.delete(`/files/${id}`); navigate('/'); } 
      catch (err) { alert('Failure: Access level insufficient for deletion.'); }
    }
  };

  const canDelete = file && user && (user.role === 'Admin' || user.role === 'Chancellor' || file.contributor?._id === user._id);

  if (loading) return (<div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '80vh', gap: '1.5rem' }}><div className="loading-spinner" /><p style={{ fontWeight: 900, letterSpacing: '2px', color: 'var(--text-muted)' }}>SYNCHRONIZING REPOSITORY...</p></div>);

  return (
    <div className="page-content" style={{ paddingBottom: '5rem' }}>
      <div className="container">
        
        {/* Navigation Bar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem', flexWrap: 'wrap', gap: '1rem' }}>
          <Link to="/" className="btn btn-secondary" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.75rem', borderRadius: '14px', padding: '0.75rem 1.5rem', background: 'var(--bg-glass)', border: '1px solid var(--glass-border)' }}>
            <ArrowLeft size={18} /> Back to Repository
          </Link>
          <div style={{ display: 'flex', gap: '1rem' }}>
            {canDelete && (
              <button 
                onClick={handleDelete} 
                className="btn btn-secondary" 
                style={{ color: 'var(--status-error)', border: '1px solid var(--status-error-light)', background: 'rgba(239, 68, 68, 0.05)' }}
              >
                <Trash2 size={18} /> Purge
              </button>
            )}
            <button onClick={handleDownload} className="btn btn-primary" style={{ padding: '0.75rem 2rem', borderRadius: '16px', boxShadow: '0 10px 30px rgba(59, 130, 246, 0.2)' }}>
              <Download size={18} /> Download Asset
            </button>
          </div>
        </div>

        {/* Hero Section - Resource Identity */}
        <section style={{ marginBottom: '3rem' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'var(--primary-light)', color: 'var(--primary-color)', padding: '6px 14px', borderRadius: '30px', fontSize: '0.7rem', fontWeight: '900', marginBottom: '1.25rem', letterSpacing: '1px' }}>
            DOC ID: {id.slice(-8).toUpperCase()}
          </div>
          <h1 style={{ fontSize: '3rem', fontWeight: '950', margin: 0, letterSpacing: '-2px', lineHeight: 1.1, color: 'var(--text-primary)' }}>{file.title}</h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginTop: '1.5rem', flexWrap: 'wrap' }}>
             <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                <Calendar size={16} /> Modified: {new Date(file.updatedAt).toLocaleDateString()}
             </div>
             <div style={{ display: 'flex', alignItems: 'center', gap: '12px', background: 'var(--bg-glass)', padding: '6px 12px', borderRadius: '12px', border: '1px solid var(--glass-border)' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 700 }}>VERIFICATION SCORE:</span>
                <span style={{ fontWeight: 950, color: 'var(--status-success)' }}>{100 - (file.downvotes || 0) * 5}%</span>
             </div>
          </div>
        </section>

        {/* Primary Workspace Grid */}
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: isTablet ? '1fr' : 'minmax(0, 2fr) minmax(0, 1fr)', 
          gap: '2.5rem', 
          alignItems: 'start',
          marginBottom: '3rem'
        }}>
          {/* Document Viewer Frame */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="card" 
            style={{ padding: '0', overflow: 'hidden', display: 'flex', flexDirection: 'column', height: isMobile ? '60vh' : '85vh', borderRadius: '32px', border: '1px solid var(--glass-border)', boxShadow: 'var(--shadow-lg)', background: 'var(--bg-glass-strong)', backdropFilter: 'var(--blur-lg)' }}
          >
            <div style={{ padding: '1.25rem 2rem', borderBottom: '1px solid var(--glass-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.02)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '8px', height: '8px', background: 'var(--status-success)', borderRadius: '50%' }} />
                <h2 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 900, letterSpacing: '1px', textTransform: 'uppercase' }}>Visualizer Hub</h2>
              </div>
              <div style={{ display: 'flex', gap: '1.5rem', color: 'var(--text-primary)', fontWeight: 900 }}>
                 <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem' }}><Eye size={18} color="var(--primary-color)"/> {file.views}</span>
                 <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem' }}><Download size={18} color="var(--primary-color)"/> {file.downloads}</span>
              </div>
            </div>
            <iframe src={getViewerUrl(file.fileUrl)} style={{ width: '100%', flex: 1, border: 'none', background: '#e2e8f0' }} title={file.title} />
          </motion.div>

          {/* Contextual Intelligence Sidebar */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="card" style={{ borderRadius: '28px', border: '1px solid var(--glass-border)', padding: '2rem' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 900, marginBottom: '1.25rem', color: 'var(--text-primary)' }}>Resource Specification</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', lineHeight: '1.6', marginBottom: '2rem' }}>{file.description || "Experimental resource with no specific description criteria."}</p>
              
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '2rem' }}>
                <span className="tag-chip" style={{ fontSize: '0.7rem' }}>FORMAT: {file.fileType}</span>
                <span className="tag-chip" style={{ fontSize: '0.7rem' }}>SEMESTER {file.semester}</span>
                <span className="tag-chip" style={{ fontSize: '0.7rem' }}>SUBJECT: {file.subjectCode}</span>
              </div>
              
              <div style={{ background: 'var(--bg-main)', padding: '1.5rem', borderRadius: '20px', border: '1px solid var(--glass-border)' }}>
                 <Link to={`/profile/${file.contributor?._id}`} style={{ display: 'flex', alignItems: 'center', gap: '1rem', textDecoration: 'none' }}>
                   {file.contributor?.avatar ? <img src={file.contributor.avatar} style={{ width: '44px', height: '44px', borderRadius: '50%', border: '2px solid var(--primary-color)' }} /> : <div style={{ background: 'var(--primary-light)', color: 'var(--primary-color)', width: '44px', height: '44px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><User size={20} /></div>}
                   <div>
                      <p style={{ margin: 0, fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px' }}>Research Lead</p>
                      <strong style={{ color: 'var(--text-primary)', fontSize: '1rem', fontWeight: 800 }}>{file.contributor?.name}</strong>
                   </div>
                 </Link>
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }} className="card" style={{ background: 'var(--bg-glass-strong)', border: '1px solid var(--primary-color)', borderRadius: '28px', padding: '2rem' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 900, marginBottom: '1.25rem', color: 'var(--primary-color)', display: 'flex', alignItems: 'center', gap: '10px' }}><Sparkles size={18} /> Intelligent Taxonomy</h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
                {(keywords.length > 0 ? keywords : ["Research", "Academic", "Peer-Review", "Core-Topic"]).map((kw, i) => (
                  <span key={i} style={{ background: 'var(--primary-light)', color: 'var(--primary-color)', padding: '6px 12px', borderRadius: '10px', fontSize: '0.75rem', fontWeight: '800' }}>#{kw.toUpperCase()}</span>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
        
        {/* Intelligence Layer Tabs/Sections */}
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: isTablet ? '1fr' : 'minmax(0, 1fr) minmax(0, 1fr)', 
          gap: '2.5rem', 
          marginTop: '3rem' 
        }}>
          {/* AI Reasoning Module */}
          <div className="card" style={{ border: '1px solid var(--glass-border)', minHeight: '600px', height: 'auto', display: 'flex', flexDirection: 'column', background: 'var(--bg-glass-strong)', borderRadius: '36px', overflow: 'hidden' }}>
            <div style={{ padding: '1.5rem 2.5rem', borderBottom: '1px solid var(--glass-border)', display: 'flex', alignItems: 'center', gap: '12px', color: 'var(--primary-color)', background: 'rgba(255,255,255,0.02)' }}>
              <BrainCircuit size={24} /> <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 950, letterSpacing: '1px' }}>AI SYNTHESIS</h3>
            </div>
            <div style={{ padding: '2.5rem', flex: 1, overflowY: 'auto' }} className="custom-scrollbar">
              {file.aiSummary && file.aiSummary !== 'AI Summary failed to generate.' ? (
                <div className="markdown-content">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {file.aiSummary}
                  </ReactMarkdown>
                </div>
              ) : <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity: 0.4 }}>
                    <div className="loading-spinner" style={{ width: '30px', height: '30px', marginBottom: '1.5rem' }} />
                    <p style={{ fontWeight: 800 }}>REASONING ENGINE INITIALIZING...</p>
                  </div>}
            </div>
          </div>

          {/* Video Intelligence Engine */}
          <div className="card" style={{ border: '1px solid var(--glass-border)', minHeight: '600px', height: 'auto', display: 'flex', flexDirection: 'column', borderRadius: '36px', overflow: 'hidden' }}>
             <div style={{ padding: '1.5rem 2.5rem', borderBottom: '1px solid var(--glass-border)', display: 'flex', alignItems: 'center', gap: '12px', color: 'var(--text-primary)', background: 'rgba(255,255,255,0.02)' }}>
                <Eye size={24} /> <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 950, letterSpacing: '1px' }}>AUGMENTED TUTORIALS</h3>
             </div>
             <div className="custom-scrollbar" style={{ padding: '2.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem', flex: 1, overflowY: 'auto' }}>
               {ytVideos.length > 0 ? ytVideos.map((video, idx) => (
                  <motion.a 
                    key={idx} 
                    href={video.url} 
                    target="_blank" 
                    rel="noreferrer" 
                    whileHover={{ x: 10, background: 'rgba(255,255,255,0.04)' }}
                    style={{ display: 'flex', gap: '1.5rem', textDecoration: 'none', color: 'inherit', padding: '1rem', borderRadius: '24px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--glass-border)', transition: 'all 0.2s ease' }}
                  >
                    <div style={{ position: 'relative', flexShrink: 0 }}>
                       <img src={video.thumb} style={{ width: '130px', height: '75px', borderRadius: '16px', objectFit: 'cover' }} alt="" />
                       <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.4)', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Download size={20} color="#fff" /></div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                       <h4 style={{ fontSize: '1rem', margin: '0 0 6px 0', fontWeight: 800, lineHeight: 1.3 }}>{video.title}</h4>
                       <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700 }}>VERIFIED SOURCE • YOUTUBE ACADEMIA</div>
                    </div>
                  </motion.a>
               )) : <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0.3 }}><p style={{ fontWeight: 800 }}>SEARCHING VIDEO REPOSITORY...</p></div>}
             </div>
          </div>
        </div>

        {/* Dynamic Interactive Layer */}
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: isTablet ? '1fr' : '1fr 1fr', 
          gap: '2.5rem', 
          marginTop: '2.5rem' 
        }}>
          {/* Community Interaction Core */}
          <div className="card" style={{ borderRadius: '36px', padding: '2.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
               <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', margin: 0, fontWeight: 950 }}><MessageSquare size={24} color="var(--primary-color)" /> PEER DIALOGUE</h3>
               <div style={{ display: 'flex', gap: '0.75rem' }}>
                 <button onClick={() => handleInteraction('vote', 1)} style={{ background: 'var(--bg-glass)', border: '1px solid var(--glass-border)', color: 'var(--status-success)', padding: '8px 16px', borderRadius: '12px', cursor: 'pointer', display: 'flex', gap: '6px', fontWeight: 800 }}><ThumbsUp size={16} /> {file.upvotes || 0}</button>
                 <button onClick={() => handleInteraction('vote', -1)} style={{ background: 'var(--bg-glass)', border: '1px solid var(--glass-border)', color: 'var(--status-error)', padding: '8px 16px', borderRadius: '12px', cursor: 'pointer', display: 'flex', gap: '6px', fontWeight: 800 }}><ThumbsDown size={16} /> {file.downvotes || 0}</button>
               </div>
            </div>
            
            <form onSubmit={(e) => { e.preventDefault(); handleInteraction('comment'); }} style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', background: 'var(--bg-main)', padding: '0.6rem', borderRadius: '18px', border: '1px solid var(--glass-border)' }}>
              <input value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Contribute to the research dialogue..." className="input-field" style={{ flex: 1, background: 'transparent', border: 'none' }} />
              <button type="submit" className="btn btn-primary" style={{ padding: '0.8rem 2rem', borderRadius: '14px' }}><Send size={18} /></button>
            </form>
            
            <div className="custom-scrollbar" style={{ maxHeight: '420px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {interactions.filter(i => i.type === 'comment').length > 0 ? interactions.filter(i => i.type === 'comment').map((item, idx) => (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} key={idx} style={{ padding: '1.25rem', background: 'rgba(255,255,255,0.02)', borderRadius: '20px', border: '1px solid var(--glass-border)', borderLeft: '4px solid var(--primary-color)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                     <div style={{ fontWeight: 900, fontSize: '0.85rem', color: 'var(--primary-color)' }}>{item.isAnonymous ? 'ANONYMOUS SCHOLAR' : item.userId?.name?.toUpperCase()}</div>
                     <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 700 }}>{new Date(item.createdAt).toLocaleDateString()}</span>
                  </div>
                  <p style={{ margin: 0, fontSize: '0.95rem', lineHeight: 1.5, color: 'var(--text-primary)' }}>{item.comment}</p>
                </motion.div>
              )) : <div style={{ textAlign: 'center', padding: '3rem', opacity: 0.3 }}><p style={{ fontWeight: 800 }}>INITIATE THE FIRST DIALOGUE</p></div>}
            </div>
          </div>

          {/* AI Knowledge Protocol (Simplified Full-Width Feel) */}
          <div className="card" style={{ border: '1px solid var(--primary-color)', minHeight: '600px', display: 'flex', flexDirection: 'column', borderRadius: '36px', overflow: 'hidden' }}>
            <div style={{ padding: '1.5rem 2.5rem', background: 'rgba(59, 130, 246, 0.05)', borderBottom: '1px solid rgba(59, 130, 246, 0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--primary-color)', fontWeight: 950 }}><Sparkles size={24} /> KNOWLEDGE TEST</h3>
              {(!quiz || isQuizComplete) && (
                <button onClick={generateQuiz} disabled={quizLoading} className="btn btn-primary" style={{ padding: '0.7rem 1.5rem', fontSize: '0.85rem' }}>
                  {quizLoading ? 'CORE SYNTAX PROVISION...' : (isQuizComplete ? 'REENACT TEST' : 'INITIATE PROTOCOL')}
                </button>
              )}
            </div>

            <div style={{ padding: '3rem', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              {quizLoading ? (
                 <div style={{ textAlign: 'center' }}><div className="loading-spinner" style={{ marginBottom: '2rem' }} /><p style={{ fontWeight: 800, letterSpacing: '2px', color: 'var(--text-muted)' }}>AI GENERATING ASSESSMENT MATRIX...</p></div>
              ) : isQuizComplete ? (
                 <div style={{ textAlign: 'center' }}>
                    <div style={{ width: '100px', height: '100px', borderRadius: '50%', background: 'var(--primary-light)', color: 'var(--primary-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 2rem' }}>
                       <CheckCircle2 size={56} />
                    </div>
                    <h2 style={{ fontSize: '2.5rem', fontWeight: 950, margin: '0 0 0.5rem 0', letterSpacing: '-1px' }}>Assessment Finalized</h2>
                    <p style={{ fontSize: '1.4rem', color: 'var(--text-secondary)', marginBottom: '3rem' }}>Proficiency Core: <strong style={{ color: 'var(--primary-color)', fontSize: '2rem' }}>{score} / {quiz.length}</strong></p>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
                       <button onClick={() => setShowReviewModal(true)} className="btn btn-secondary" style={{ height: '60px', borderRadius: '18px', fontWeight: 900 }}>ANALYZE RESULTS</button>
                       <button onClick={generateQuiz} className="btn btn-primary" style={{ height: '60px', borderRadius: '18px', fontWeight: 900 }}>REBOOT TEST</button>
                    </div>
                 </div>
              ) : quiz ? (
                 <motion.div key={currentIdx} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                    <div style={{ fontSize: '0.8rem', color: 'var(--primary-color)', marginBottom: '1rem', fontWeight: 900, letterSpacing: '2px' }}>QUERIES REMAINING: {quiz.length - currentIdx}</div>
                    <p style={{ fontSize: '1.6rem', fontWeight: 900, marginBottom: '2.5rem', lineHeight: 1.3, color: 'var(--text-primary)', letterSpacing: '-0.5px' }}>{quiz[currentIdx].questionText}</p>
                    <div style={{ display: 'grid', gap: '1rem' }}>
                       {quiz[currentIdx].options.map((opt, i) => (
                         <motion.button 
                           key={opt} 
                           whileHover={{ scale: 1.02 }}
                           whileTap={{ scale: 0.98 }}
                           onClick={() => setSelectedOpt(opt)} 
                           style={{ 
                              textAlign: 'left', 
                              padding: '1.5rem 2rem', 
                              borderRadius: '24px', 
                              border: `1.5px solid ${selectedOpt === opt ? 'var(--primary-color)' : 'var(--glass-border)'}`, 
                              background: selectedOpt === opt ? 'var(--primary-light)' : 'rgba(255,255,255,0.02)', 
                              color: 'var(--text-primary)',
                              fontSize: '1.1rem',
                              fontWeight: '700',
                              cursor: 'pointer', 
                              transition: 'all 0.2s ease'
                           }}
                         >
                           <span style={{ color: 'var(--primary-color)', marginRight: '1rem', fontSize: '0.9rem', opacity: 0.6 }}>0{i+1}</span> {opt}
                         </motion.button>
                       ))}
                    </div>
                    <div style={{ marginTop: '3rem' }}>
                      <button 
                        onClick={handleAnalysis} 
                        disabled={!selectedOpt} 
                        className="btn btn-primary" 
                        style={{ width: '100%', height: '72px', borderRadius: '24px', fontSize: '1.1rem', fontWeight: 950, letterSpacing: '1px' }}
                      >
                        SUBMIT REASONING
                      </button>
                    </div>
                 </motion.div>
              ) : (
                 <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                    <BrainCircuit size={64} style={{ opacity: 0.1, marginBottom: '1.5rem' }} />
                    <p style={{ fontSize: '1.1rem', maxWidth: '400px', margin: '0 auto', lineHeight: 1.5 }}>Synchronize your knowledge by initiating a custom AI assessment based on document intelligence.</p>
                 </div>
              )}
            </div>
          </div>
        </div>

        {/* AI Assistant Console - Full Width Bottom Panel */}
        <div className="card" style={{ background: 'var(--bg-glass-strong)', backdropFilter: 'var(--blur-lg)', border: '1px solid var(--glass-border)', height: '750px', display: 'flex', flexDirection: 'column', padding: '0', marginTop: '3rem', overflow: 'hidden', borderRadius: '40px', boxShadow: 'var(--shadow-lg)' }}>
          <div style={{ padding: '1.5rem 3rem', background: 'rgba(59, 130, 246, 0.05)', borderBottom: '1px solid var(--glass-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
             <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}><Bot size={28} color="var(--primary-color)" /><h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 950, letterSpacing: '1px' }}>ACADEMIC AI CONSOLE</h3></div>
             <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem', fontWeight: 700, letterSpacing: '1px' }}>STITCH COGNITION ENGINE V4.2</div>
          </div>
          <div className="custom-scrollbar" style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
             {chatHistory.length > 0 ? chatHistory.map((chat, i) => (
               <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} key={i} style={{ 
                  padding: '2.5rem 3.5rem', 
                  background: chat.role === 'user' ? 'rgba(255,255,255,0.01)' : 'transparent',
                  borderBottom: '1px solid var(--glass-border)',
                  display: 'flex',
                  gap: '2.5rem'
               }}>
                  <div style={{ flexShrink: 0, width: '44px', height: '44px', borderRadius: '14px', background: chat.role === 'user' ? 'var(--primary-color)' : 'var(--bg-main)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--glass-border)', color: '#fff' }}>
                     {chat.role === 'user' ? <User size={22} /> : <Sparkles size={22} color="var(--primary-color)" />}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                     <div style={{ fontSize: '0.75rem', fontWeight: 950, color: 'var(--text-muted)', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '1px' }}>{chat.role === 'user' ? 'Subject Request' : 'AI Reasoning'}</div>
                     <div className="markdown-content" style={{ fontSize: '1.1rem', color: 'var(--text-primary)', lineHeight: '1.8' }}>
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                          {chat.content}
                        </ReactMarkdown>
                     </div>
                  </div>
               </motion.div>
             )) : <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity: 0.2 }}>
                    <Bot size={80} style={{ marginBottom: '2rem' }} />
                    <p style={{ fontSize: '1.5rem', fontWeight: 900 }}>AWAITING PROTOCOL QUERY...</p>
                 </div>}
             {chatLoading && (
               <div style={{ padding: '2.5rem 3.5rem', display: 'flex', gap: '2.5rem' }}>
                  <div style={{ flexShrink: 0, width: '44px', height: '44px', borderRadius: '14px', background: 'var(--bg-main)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--glass-border)' }}><div className="loading-spinner" style={{ width: '20px', height: '20px' }} /></div>
                  <div style={{ flex: 1 }}><span style={{ color: 'var(--text-muted)', fontSize: '1.1rem', fontWeight: 700 }}>Synthesizing knowledge core...</span></div>
               </div>
             )}
          </div>
          <div style={{ padding: '2rem 3.5rem', background: 'rgba(0,0,0,0.1)', borderTop: '1px solid var(--glass-border)' }}>
            <form onSubmit={handleAIChat} style={{ display: 'flex', gap: '1.5rem', background: 'var(--bg-main)', padding: '0.75rem', borderRadius: '24px', border: '1px solid var(--glass-border)' }}>
               <input value={chatMessage} onChange={e => setChatMessage(e.target.value)} placeholder="Submit a specific research query regarding the document context..." className="input-field" style={{ flex: 1, background: 'transparent', border: 'none', fontSize: '1.1rem' }} />
               <button type="submit" disabled={chatLoading} className="btn btn-primary" style={{ padding: '0.75rem 2.5rem', borderRadius: '18px' }}>
                  <Send size={20} />
               </button>
            </form>
          </div>
        </div>

      </div>

      {/* High-Fidelity Review Overlay */}
      <AnimatePresence>
        {showReviewModal && (
          <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(20px)', zIndex: 6000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
            <motion.div initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 80, opacity: 0 }} style={{ width: '100%', maxWidth: '900px', height: '90vh', background: 'var(--bg-glass-strong)', borderRadius: '48px', border: '1px solid var(--glass-border)', display: 'flex', flexDirection: 'column', overflow: 'hidden', boxShadow: 'var(--shadow-lg)' }}>
               <div style={{ padding: '3rem', borderBottom: '1px solid var(--glass-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.02)' }}>
                  <div>
                    <h2 style={{ margin: 0, fontSize: '2rem', fontWeight: 950 }}>Assessment Review</h2>
                    <p style={{ margin: '8px 0 0 0', fontSize: '1.1rem', color: 'var(--text-muted)', fontWeight: 700 }}>Performance Core Visualization • {score} Successful Operations</p>
                  </div>
                  <button onClick={() => setShowReviewModal(false)} style={{ background: 'var(--bg-main)', border: 'none', color: '#fff', padding: '16px', borderRadius: '20px', cursor: 'pointer' }}><X size={28} /></button>
               </div>
               <div className="custom-scrollbar" style={{ flex: 1, overflowY: 'auto', padding: '3rem', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                  {userAnswers.map((ans, idx) => (
                    <div key={idx} style={{ background: 'rgba(255,255,255,0.02)', padding: '2.5rem', borderRadius: '32px', border: `1px solid ${ans.isCorrect ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)'}` }}>
                       <div style={{ fontSize: '0.8rem', fontWeight: 950, color: 'var(--text-muted)', marginBottom: '1rem', letterSpacing: '2px' }}>QUERIED DATA NODE {idx + 1}</div>
                       <h4 style={{ margin: '0 0 2rem 0', lineHeight: 1.3, fontSize: '1.4rem', fontWeight: 900 }}>{ans.question}</h4>
                       <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: '1.5rem', marginBottom: '2.5rem' }}>
                          <div style={{ padding: '1.5rem', borderRadius: '20px', background: ans.isCorrect ? 'rgba(16, 185, 129, 0.08)' : 'rgba(239, 68, 68, 0.08)', border: `1.5px solid ${ans.isCorrect ? 'var(--status-success)' : 'var(--status-error)'}` }}>
                             <label style={{ fontSize: '0.7rem', fontWeight: 950, display: 'block', marginBottom: '8px', opacity: 0.6, letterSpacing: '1px' }}>SCRIBED RESPONSE</label>
                             <div style={{ fontSize: '1.1rem', fontWeight: 800 }}>{ans.selected}</div>
                          </div>
                          {!ans.isCorrect && (
                            <div style={{ padding: '1.5rem', borderRadius: '20px', background: 'rgba(16, 185, 129, 0.08)', border: '1.5px solid var(--status-success)' }}>
                               <label style={{ fontSize: '0.7rem', fontWeight: 950, display: 'block', marginBottom: '8px', opacity: 0.6, letterSpacing: '1px' }}>TRUTH NODE</label>
                               <div style={{ fontSize: '1.1rem', fontWeight: 800 }}>{ans.correct}</div>
                            </div>
                          )}
                       </div>
                       <div style={{ background: 'var(--bg-main)', padding: '2rem', borderRadius: '24px', border: '1px solid var(--glass-border)' }}>
                          <h5 style={{ margin: '0 0 1rem 0', color: 'var(--primary-color)', display: 'flex', alignItems: 'center', gap: '10px', fontSize: '1rem', fontWeight: 900 }}><Sparkles size={18} /> AI COGNITIVE ANALYSIS</h5>
                          <p style={{ margin: 0, fontSize: '1rem', lineHeight: 1.6, color: 'var(--text-secondary)', fontWeight: 500 }}>{ans.explanation}</p>
                       </div>
                    </div>
                  ))}
               </div>
               <div style={{ padding: '2.5rem 3rem', background: 'rgba(0,0,0,0.2)', borderTop: '1px solid var(--glass-border)' }}>
                  <button onClick={() => setShowReviewModal(false)} className="btn btn-primary" style={{ width: '100%', height: '72px', borderRadius: '24px', fontSize: '1.2rem', fontWeight: 950 }}>ENCRYPT & CLOSE REVIEW</button>
               </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <style>{`
        .markdown-content h1, .markdown-content h2, .markdown-content h3 { margin: 2rem 0 1.25rem 0; color: var(--text-primary); font-weight: 950; letter-spacing: -1px; }
        .markdown-content p { margin-bottom: 1.25rem; font-size: 1.05rem; color: var(--text-secondary); line-height: 1.7; }
        .markdown-content ul, .markdown-content ol { margin-bottom: 1.25rem; padding-left: 2rem; }
        .markdown-content li { margin-bottom: 0.75rem; color: var(--text-secondary); position: relative; }
        .markdown-content li::marker { color: var(--primary-color); font-weight: 900; }
        .markdown-content strong { color: var(--text-primary); font-weight: 900; }
        .markdown-content code { background: rgba(59, 130, 246, 0.1); color: var(--primary-color); padding: 2px 6px; border-radius: 6px; font-weight: 700; font-family: 'JetBrains Mono', monospace; font-size: 0.9em; }
        .markdown-content blockquote { border-left: 4px solid var(--primary-color); background: rgba(59, 130, 246, 0.05); padding: 1.5rem; border-radius: 0 16px 16px 0; margin-bottom: 1.5rem; }
      `}</style>
    </div>
  );
};

const Award = ({ size, color, style }) => <motion.div style={style} animate={{ rotate: [0, 10, -10, 0] }} transition={{ repeat: Infinity, duration: 2 }}><Bot size={size} color={color} /></motion.div>;

export default FileDetails;