import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { 
  BrainCircuit, Download, Eye, Calendar, User, ArrowLeft, Trash2, 
  ThumbsUp, ThumbsDown, Send, MessageSquare, Bot, Sparkles, X, CheckCircle2, AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { API_BASE_URL } from '../config';

const FileDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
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

  useEffect(() => {
    const fetchFile = async () => {
      try {
        const res = await axios.get(`${API_BASE_URL}/files/${id}`, {
          headers: { Authorization: `Bearer ${user.token}` }
        });
        setFile(res.data);
      } catch (err) { console.error(err); } finally { setLoading(false); }
    };
    fetchFile();
  }, [id, user.token]);

  useEffect(() => {
    const fetchYoutubeVideos = async () => {
      if (!file) return;
      setYtLoading(true);
      try {
        const res = await axios.get(`${API_BASE_URL}/youtube/search`, {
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
      const { data } = await axios.get(`${API_BASE_URL}/interactions/${id}`);
      setInteractions(data);
    } catch (err) { console.error(err); }
  };

  const handleInteraction = async (type, payload) => {
    try {
      if (type === 'vote') {
        const { data } = await axios.post(`${API_BASE_URL}/interactions/${id}`, { type: 'vote', value: payload }, {
          headers: { Authorization: `Bearer ${user.token}` }
        });
        setFile(prev => ({ ...prev, upvotes: data.upvotes, downvotes: data.downvotes }));
      } else if (type === 'comment') {
        if (!comment.trim()) return;
        await axios.post(`${API_BASE_URL}/interactions/${id}`, { type: 'comment', comment, isAnonymous }, {
          headers: { Authorization: `Bearer ${user.token}` }
        });
        setComment(''); fetchInteractions();
      }
    } catch (err) { console.error(err); }
  };

   const generateQuiz = async () => {
    setQuizLoading(true); setQuiz(null); setCurrentIdx(0); setSelectedOpt(null); setScore(0); setUserAnswers([]); setIsQuizComplete(false); setShowReviewModal(false);
    try {
      const { data } = await axios.post(`${API_BASE_URL}/ai/generate-quiz/${id}`, {}, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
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
      const { data } = await axios.post(`${API_BASE_URL}/ai/chat/${id}`, { message: chatMessage, history: chatHistory }, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      setChatHistory(prev => [...prev, { role: 'assistant', content: data.response }]);
    } catch (err) {
      setChatHistory(prev => [...prev, { role: 'assistant', content: "I'm having trouble connecting to AI. Please try again." }]);
    } finally { setChatLoading(false); }
  };

  const handleDownload = async () => {
    try {
      await axios.post(`${API_BASE_URL}/files/${id}/download`, {}, { headers: { Authorization: `Bearer ${user.token}` } });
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
    if (window.confirm("Delete this resource?")) {
      try { await axios.delete(`${API_BASE_URL}/files/${id}`, { headers: { Authorization: `Bearer ${user.token}` } }); navigate('/'); } 
      catch (err) { alert('Failed to delete file.'); }
    }
  };

  const canDelete = file && user && (user.role === 'Admin' || file.contributor?._id === user._id);

  if (loading) return (<div style={{ textAlign: 'center', padding: '5rem' }}><div className="loading-spinner" /><style>{`@keyframes spin { 100% { transform: rotate(360deg); } } .loading-spinner { width: 40px; height: 40px; border: 3px solid var(--primary-light); border-top-color: var(--primary-color); borderRadius: 50%; animation: spin 1s linear infinite; margin: 0 auto; }`}</style></div>);

  return (
    <div className="container" style={{ paddingTop: '2rem', paddingBottom: '4rem', maxWidth: '1200px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <Link to="/" className="btn btn-secondary" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}><ArrowLeft size={16} /> Back to Dashboard</Link>
        <div style={{ display: 'flex', gap: '1rem' }}>
          {canDelete && (<button onClick={handleDelete} className="btn-danger-outline" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', border: '1px solid var(--error)', color: 'var(--error)', background: 'none', padding: '0.6rem 1.2rem', borderRadius: '12px', cursor: 'pointer' }}><Trash2 size={18} /> Delete</button>)}
          <button onClick={handleDownload} className="btn btn-primary"><Download size={18} /> Download Resource</button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 1fr)', gap: '2rem', alignItems: 'start' }}>
        <div className="card" style={{ padding: '0', overflow: 'hidden', display: 'flex', flexDirection: 'column', height: '80vh' }}>
          <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg-main)' }}>
            <h2 style={{ margin: 0, fontSize: '1.25rem' }}>View Document</h2>
            <div style={{ display: 'flex', gap: '1rem', color: 'var(--text-muted)' }}><span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.85rem' }}><Eye size={16}/> {file.views}</span><span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.85rem' }}><Download size={16}/> {file.downloads}</span></div>
          </div>
          <iframe src={getViewerUrl(file.fileUrl)} style={{ width: '100%', flex: 1, border: 'none', background: '#ccc' }} title={file.title} />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="card">
            <h1 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>{file.title}</h1>
            <p className="text-secondary">{file.description}</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.5rem' }}><span className="tag-chip">{file.fileType}</span><span className="tag-chip">Sem {file.semester}</span><span className="tag-chip">{file.subjectCode}</span></div>
            <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>
              <Link to={`/profile/${file.contributor?._id}`} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', textDecoration: 'none' }}>
                <div style={{ background: 'var(--primary-light)', color: 'var(--primary-color)', padding: '0.5rem', borderRadius: '50%' }}><User size={18} /></div>
                <div><p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-muted)' }}>Uploaded By</p><strong style={{ color: 'var(--primary-color)' }}>{file.contributor?.name}</strong></div>
              </Link>
            </div>
          </div>
          <div className="card" style={{ background: 'var(--bg-card)', border: '1px dashed var(--primary-color)' }}>
              <h3 style={{ fontSize: '1rem', marginBottom: '1rem' }}>Detected Keywords</h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>{keywords.map((kw, i) => <span key={i} className="tag-chip">{kw}</span>)}</div>
          </div>
        </div>
      </div>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 5fr) minmax(0, 3fr)', gap: '2rem', marginTop: '2rem' }}>
        {file.aiSummary && file.aiSummary !== 'AI Summary failed to generate.' ? (
          <div className="card" style={{ border: '1px solid var(--primary-color)', height: '600px', display: 'flex', flexDirection: 'column', background: 'rgba(59, 130, 246, 0.02)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: 'var(--primary-color)', marginBottom: '1.25rem', fontSize: '1.25rem', fontWeight: 'bold', flexShrink: 0 }}>
              <BrainCircuit size={24} /> AI Insights
            </div>
            <div className="markdown-content custom-scrollbar" style={{ flex: 1, overflowY: 'auto' }}>
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {file.aiSummary}
              </ReactMarkdown>
            </div>
          </div>
        ) : <div className="card" style={{ height: '500px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>AI Processing...</div>}

        <div className="card" style={{ height: '500px', display: 'flex', flexDirection: 'column' }}>
           <h3 style={{ marginBottom: '1.5rem', flexShrink: 0 }}>Related Video Tutorials</h3>
           <div className="custom-scrollbar" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', flex: 1, overflowY: 'auto' }}>
             {ytVideos.map((video, idx) => (
                <a key={idx} href={video.url} target="_blank" rel="noreferrer" className="yt-video-card" style={{ display: 'flex', gap: '12px', textDecoration: 'none', color: 'inherit' }}>
                  <img src={video.thumb} style={{ width: '120px', borderRadius: '8px' }} alt="" />
                  <div><h4 style={{ fontSize: '0.85rem', margin: 0, fontWeight: 700 }}>{video.title}</h4></div>
                </a>
             ))}
           </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginTop: '2rem' }}>
        <div className="card">
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}><MessageSquare size={22} color="var(--primary-color)" /> Community</h3>
          <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
            <button onClick={() => handleInteraction('vote', 1)} className="btn-vote"><ThumbsUp size={18} /> {file.upvotes || 0}</button>
            <button onClick={() => handleInteraction('vote', -1)} className="btn-vote" style={{ color: 'var(--error)' }}><ThumbsDown size={18} /> {file.downvotes || 0}</button>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
            <input value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Share your perspective..." className="input-field" style={{ flex: 1 }} />
            <button onClick={() => handleInteraction('comment')} className="btn btn-primary"><Send size={18} /></button>
          </div>
          <div className="custom-scrollbar" style={{ maxHeight: '380px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
            {interactions.filter(i => i.type === 'comment').map((item, idx) => (
              <div key={idx} style={{ padding: '0.8rem', background: 'var(--bg-main)', borderRadius: '12px', borderLeft: '3px solid var(--primary-color)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: '0.3rem' }}><span style={{ fontWeight: 900 }}>{item.isAnonymous ? 'Anonymous' : item.userId?.name}</span><span>{new Date(item.createdAt).toLocaleDateString()}</span></div>
                <p style={{ margin: 0, fontSize: '0.85rem' }}>{item.comment}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Refined Knowledge Test Section */}
        <div className="card" style={{ border: '1px solid var(--primary-color)', minHeight: '680px', display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Sparkles size={20} color="#f59e0b" /> Knowledge Test</h3>
            {(!quiz || isQuizComplete) && (<button onClick={generateQuiz} disabled={quizLoading} className="btn btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.8rem' }}>{quizLoading ? 'Generating...' : (isQuizComplete ? 'Retake Quiz' : 'Start Test')}</button>)}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', marginTop: '1rem', marginBottom: '1rem' }}>
            {quizLoading ? (
               <div style={{ textAlign: 'center' }}><div className="loading-spinner" /><p style={{ marginTop: '1rem', color: 'var(--text-muted)' }}>AI is crafting custom questions...</p></div>
            ) : isQuizComplete ? (
               <div style={{ textAlign: 'center', padding: '2rem' }}>
                  <Award size={64} color="var(--primary-color)" style={{ marginBottom: '1.5rem' }} />
                  <h2 style={{ fontSize: '2rem', margin: '0 0 0.5rem 0' }}>Test Complete!</h2>
                  <p style={{ fontSize: '1.25rem', color: 'var(--text-muted)', marginBottom: '2rem' }}>You scored <strong>{score} / {quiz.length}</strong></p>
                  <button onClick={() => setShowReviewModal(true)} className="btn btn-secondary" style={{ width: '100%', marginBottom: '1rem' }}>VIEW DETAILED REVIEW</button>
                  <button onClick={generateQuiz} className="btn btn-primary" style={{ width: '100%' }}>RETAKE QUIZ</button>
               </div>
            ) : quiz ? (
               <motion.div key={currentIdx} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} style={{ height: '320px', display: 'flex', flexDirection: 'column' }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.5rem', fontWeight: 900 }}>QUESTION {currentIdx + 1} OF {quiz.length}</div>
                  <p style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.5rem', lineHeight: 1.4 }}>{quiz[currentIdx].questionText}</p>
                  <div style={{ display: 'grid', gap: '0.8rem', flex: 1 }}>
                     {quiz[currentIdx].options.map(opt => (
                       <button 
                         key={opt} 
                         onClick={() => setSelectedOpt(opt)} 
                         style={{ 
                            textAlign: 'left', 
                            padding: '1rem 1.25rem', 
                            borderRadius: '14px', 
                            border: `2px solid ${selectedOpt === opt ? 'var(--primary-color)' : 'var(--glass-border)'}`, 
                            background: selectedOpt === opt ? 'var(--primary-light)' : 'rgba(255,255,255,0.03)', 
                            color: 'var(--text-primary)',
                            fontSize: '0.95rem',
                            fontWeight: '500',
                            cursor: 'pointer', 
                            transition: 'var(--transition)',
                            boxShadow: selectedOpt === opt ? '0 0 15px var(--primary-glow)' : 'none'
                         }}
                       >
                         {opt}
                       </button>
                     ))}
                  </div>
                  <div style={{ marginTop: '2rem' }}>
                    <button 
                      onClick={handleAnalysis} 
                      disabled={!selectedOpt} 
                      className="btn btn-primary" 
                      style={{ 
                        width: '100%', 
                        height: '56px', 
                        opacity: !selectedOpt ? 0.5 : 1,
                        cursor: !selectedOpt ? 'not-allowed' : 'pointer',
                        fontWeight: '900',
                        letterSpacing: '0.5px'
                      }}
                    >
                      SUBMIT ANSWER
                    </button>
                  </div>
               </motion.div>
            ) : (
               <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}><BrainCircuit size={48} style={{ opacity: 0.1, marginBottom: '1rem' }} /><p>Click "Start Test" to begin a custom AI generated quiz based on this document.</p></div>
            )}
          </div>
        </div>
      </div>

      {/* AI Assistant Hub */}
      <div className="card" style={{ background: '#0f172a', border: '1px solid rgba(59, 130, 246, 0.2)', height: '600px', display: 'flex', flexDirection: 'column', padding: '0', marginTop: '2rem', overflow: 'hidden' }}>
        <div style={{ padding: '1rem 1.5rem', background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
           <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}><Bot size={22} color="#60a5fa" /><h3 style={{ margin: 0, fontSize: '0.9rem', color: '#f8fafc' }}>Document Assistant</h3></div>
           <div style={{ color: '#64748b', fontSize: '0.7rem' }}>Powered by Academic AI</div>
        </div>
        <div className="custom-scrollbar" style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
           {chatHistory.map((chat, i) => (
             <div key={i} style={{ 
                padding: '1.5rem 2rem', 
                background: chat.role === 'user' ? 'rgba(255,255,255,0.03)' : 'transparent',
                borderBottom: '1px solid rgba(255,255,255,0.05)',
                display: 'flex',
                gap: '1.5rem'
             }}>
                <div style={{ flexShrink: 0, width: '32px', height: '32px', borderRadius: '6px', background: chat.role === 'user' ? '#3b82f6' : '#10a37f', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                   {chat.role === 'user' ? <User size={18} color="#fff" /> : <Bot size={18} color="#fff" />}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                   <div style={{ fontSize: '0.75rem', fontWeight: 900, color: '#64748b', marginBottom: '8px', textTransform: 'uppercase' }}>{chat.role === 'user' ? 'You' : 'Academic AI'}</div>
                   <div className="markdown-content" style={{ fontSize: '0.95rem', color: '#f8fafc', lineHeight: '1.7' }}>
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>
                        {chat.content}
                      </ReactMarkdown>
                   </div>
                </div>
             </div>
           ))}
           {chatLoading && (
             <div style={{ padding: '1.5rem 2rem', display: 'flex', gap: '1.5rem' }}>
                <div style={{ flexShrink: 0, width: '32px', height: '32px', borderRadius: '6px', background: '#10a37f', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Bot size={18} color="#fff" /></div>
                <div style={{ flex: 1 }}><span style={{ color: '#64748b', fontSize: '0.9rem' }}>Academic AI is thinking...</span></div>
             </div>
           )}
        </div>
        <form onSubmit={handleAIChat} style={{ padding: '1rem', background: 'rgba(0,0,0,0.2)', display: 'flex', gap: '0.75rem' }}>
           <input value={chatMessage} onChange={e => setChatMessage(e.target.value)} placeholder="Analyze further..." className="input-field" style={{ flex: 1, background: '#1e293b' }} />
           <button type="submit" disabled={chatLoading} className="btn btn-primary"><Send size={18} /></button>
        </form>
      </div>


      {/* Review Modal */}
      <AnimatePresence>
        {showReviewModal && (
          <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.9)', backdropFilter: 'blur(10px)', zIndex: 6000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
            <motion.div initial={{ y: 50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 50, opacity: 0 }} style={{ width: '100%', maxWidth: '800px', height: '90vh', background: 'var(--bg-main)', borderRadius: '24px', border: '1px solid var(--glass-border)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
               <div style={{ padding: '2rem', borderBottom: '1px solid var(--glass-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <h2 style={{ margin: 0 }}>Knowledge Review</h2>
                    <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)' }}>Score: {score} / {quiz.length}</p>
                  </div>
                  <button onClick={() => setShowReviewModal(false)} style={{ background: 'rgba(255,255,255,0.05)', border: 'none', color: '#fff', padding: '10px', borderRadius: '50%', cursor: 'pointer' }}><X size={24} /></button>
               </div>
               <div className="custom-scrollbar" style={{ flex: 1, overflowY: 'auto', padding: '2rem', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                  {userAnswers.map((ans, idx) => (
                    <div key={idx} style={{ background: 'var(--bg-glass)', padding: '1.5rem', borderRadius: '20px', border: `1px solid ${ans.isCorrect ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)'}` }}>
                       <div style={{ fontSize: '0.75rem', fontWeight: 900, color: 'var(--text-muted)', marginBottom: '0.5rem' }}>QUESTION {idx + 1}</div>
                       <h4 style={{ margin: '0 0 1.5rem 0', lineHeight: 1.4 }}>{ans.question}</h4>
                       <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                          <div style={{ padding: '1rem', borderRadius: '12px', background: ans.isCorrect ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)', border: `1px solid ${ans.isCorrect ? 'var(--status-success)' : 'var(--status-error)'}` }}>
                             <label style={{ fontSize: '0.65rem', fontWeight: 950, display: 'block', marginBottom: '4px', opacity: 0.7 }}>YOUR ANSWER</label>
                             <div style={{ fontSize: '0.9rem', fontWeight: 700 }}>{ans.selected}</div>
                          </div>
                          {!ans.isCorrect && (
                            <div style={{ padding: '1rem', borderRadius: '12px', background: 'rgba(16, 185, 129, 0.1)', border: '1px solid var(--status-success)' }}>
                               <label style={{ fontSize: '0.65rem', fontWeight: 950, display: 'block', marginBottom: '4px', opacity: 0.7 }}>CORRECT ANSWER</label>
                               <div style={{ fontSize: '0.9rem', fontWeight: 700 }}>{ans.correct}</div>
                            </div>
                          )}
                       </div>
                       <div style={{ background: 'rgba(255,255,255,0.03)', padding: '1.25rem', borderRadius: '14px' }}>
                          <h5 style={{ margin: '0 0 0.5rem 0', color: 'var(--primary-color)', display: 'flex', alignItems: 'center', gap: '6px' }}><Sparkles size={14} /> AI Analysis</h5>
                          <p style={{ margin: 0, fontSize: '0.85rem', lineHeight: 1.6, color: 'var(--text-secondary)' }}>{ans.explanation}</p>
                       </div>
                    </div>
                  ))}
               </div>
               <div style={{ padding: '1.5rem 2rem', background: 'rgba(0,0,0,0.2)', borderTop: '1px solid var(--glass-border)' }}>
                  <button onClick={() => setShowReviewModal(false)} className="btn btn-primary" style={{ width: '100%', height: '56px' }}>CLOSE REVIEW</button>
               </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <style>{`
        .markdown-content h1, .markdown-content h2, .markdown-content h3 { margin: 1.5rem 0 1rem 0; color: #fff; }
        .markdown-content p { margin-bottom: 1rem; }
        .markdown-content ul, .markdown-content ol { margin-bottom: 1rem; padding-left: 1.5rem; }
        .markdown-content li { margin-bottom: 0.5rem; }
        .markdown-content strong { color: #fff; font-weight: 700; }
        .btn-vote { flex: 1; padding: 0.75rem; border-radius: 12px; border: 1px solid var(--border-color); background: transparent; color: var(--success); cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 0.5rem; } 
        .input-field { padding: 0.8rem 1rem; border-radius: 10px; border: 1px solid var(--border-color); background: var(--bg-main); color: var(--text-primary); transition: 0.3s; } 
        .tag-chip { background: var(--primary-light); color: var(--primary-color); padding: 0.3rem 0.8rem; border-radius: 20px; font-size: 0.75rem; font-weight: 700; }
      `}</style>
    </div>
  );
};

const Award = ({ size, color, style }) => <motion.div style={style} animate={{ rotate: [0, 10, -10, 0] }} transition={{ repeat: Infinity, duration: 2 }}><Bot size={size} color={color} /></motion.div>;

export default FileDetails;