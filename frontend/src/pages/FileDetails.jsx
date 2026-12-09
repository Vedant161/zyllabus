import React, { useState, useEffect, useContext, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  ArrowLeft,
  Download,
  Bookmark,
  Flag,
  Eye,
  Calendar,
  Sparkles,
  Bot,
  Send,
  ClipboardCheck,
  Volume2,
  Play,
  Pause,
  Square,
  ThumbsUp,
  ThumbsDown,
  MessageSquare,
  FileText,
  ExternalLink,
  CheckCircle2,
  XCircle,
  Loader,
} from 'lucide-react';
import api from '../services/api';
import { extractFileId, getFilePath } from '../utils/fileUrl';
import { AuthContext } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import PageHeader from '../components/ui/PageHeader';
import CategoryTabs from '../components/ui/CategoryTabs';
import LoadingSkeleton from '../components/ui/LoadingSkeleton';
import EmptyState from '../components/ui/EmptyState';
import Modal from '../components/ui/Modal';
import DocumentPreview from '../components/ui/DocumentPreview';

const TABS = [
  { id: 'overview', label: 'Preview & Summary', icon: FileText },
  { id: 'ai-chat', label: 'AI Study Tutor', icon: Bot },
  { id: 'quiz', label: 'Practice Quiz', icon: ClipboardCheck },
  { id: 'audio', label: 'Audio Lecture', icon: Volume2 },
  { id: 'comments', label: 'Discussion', icon: MessageSquare },
];

const FileDetails = () => {
  const { id: rawId } = useParams();
  const id = extractFileId(rawId);
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const { toast } = useToast();

  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [bookmarked, setBookmarked] = useState(false);

  // Related & YouTube
  const [ytVideos, setYtVideos] = useState([]);
  const [keywords, setKeywords] = useState([]);
  const [relatedFiles, setRelatedFiles] = useState([]);

  // AI Chat
  const [chatMessage, setChatMessage] = useState('');
  const [chatHistory, setChatHistory] = useState([]);
  const [chatLoading, setChatLoading] = useState(false);

  // Interactions
  const [interactions, setInteractions] = useState([]);
  const [comment, setComment] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);

  // Quiz
  const [quiz, setQuiz] = useState(null);
  const [quizLoading, setQuizLoading] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState(null);
  const [score, setScore] = useState(0);
  const [userAnswers, setUserAnswers] = useState([]);
  const [isQuizComplete, setIsQuizComplete] = useState(false);

  // Audio Lecture
  const [isAudioLoading, setIsAudioLoading] = useState(false);
  const [audioScript, setAudioScript] = useState('');
  const [audioState, setAudioState] = useState({ status: 'idle', progress: 0, rate: 1 });
  const sentencesRef = useRef([]);
  const currentIndexRef = useRef(0);
  const currentUtteranceRef = useRef(null);

  // Report modal
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('');

  useEffect(() => {
    return () => window.speechSynthesis.cancel();
  }, []);

  useEffect(() => {
    const fetchFile = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/files/${id}`);
        setFile(res.data);
        const bmIds = (user?.bookmarks || []).map((b) => (typeof b === 'string' ? b : b._id));
        setBookmarked(bmIds.includes(id));
      } catch {
        setFile(null);
      } finally {
        setLoading(false);
      }
    };
    fetchFile();
  }, [id, user?.bookmarks]);

  useEffect(() => {
    if (!file) return;
    api.get(`/interactions/${id}`).then((r) => setInteractions(r.data || [])).catch(() => {});
    api.post('/youtube/search', { q: `${file.title} tutorial`, summary: file.aiSummary })
      .then((r) => {
        setYtVideos((r.data?.videos || []).slice(0, 4));
        setKeywords(r.data?.keywords || []);
      })
      .catch(() => {});
    api.get('/files')
      .then((r) => {
        const others = (r.data?.files || []).filter((f) => f._id !== id).slice(0, 3);
        setRelatedFiles(others);
      })
      .catch(() => {});
  }, [file, id]);

  const handleDownload = async () => {
    try {
      await api.post(`/files/${id}/download`).catch(() => {});
      if (file?.fileUrl) {
        window.open(file.fileUrl, '_blank', 'noopener,noreferrer');
      } else {
        toast('File download URL is unavailable', 'warning');
      }
    } catch {
      toast('Failed to start download', 'error');
    }
  };

  const handleBookmark = async () => {
    try {
      const res = await api.post(`/auth/bookmarks/${id}`);
      const next = res.data?.bookmarked ?? !bookmarked;
      setBookmarked(next);
      toast(next ? 'Saved to Bookmarks' : 'Removed from Bookmarks', 'success');
    } catch {
      toast('Could not update bookmark', 'error');
    }
  };

  const handleVote = async (value) => {
    try {
      const { data } = await api.post(`/interactions/${id}`, { type: 'vote', value });
      setFile((prev) => ({ ...prev, upvotes: data.upvotes, downvotes: data.downvotes }));
    } catch {
      toast('Sign in to vote', 'warning');
    }
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    try {
      await api.post(`/interactions/${id}`, { type: 'comment', comment, isAnonymous });
      setComment('');
      const { data } = await api.get(`/interactions/${id}`);
      setInteractions(data || []);
      toast('Comment posted', 'success');
    } catch {
      toast('Could not post comment', 'error');
    }
  };

  const handleAIChat = async (e) => {
    e.preventDefault();
    if (!chatMessage.trim()) return;
    const msg = chatMessage;
    setChatHistory((prev) => [...prev, { role: 'user', content: msg }]);
    setChatMessage('');
    setChatLoading(true);
    try {
      const { data } = await api.post(`/ai/chat/${id}`, { message: msg, history: chatHistory });
      setChatHistory((prev) => [...prev, { role: 'assistant', content: data.response }]);
    } catch {
      setChatHistory((prev) => [...prev, { role: 'assistant', content: 'Sorry, I could not process that question right now.' }]);
    } finally {
      setChatLoading(false);
    }
  };

  const generateQuiz = async () => {
    setQuizLoading(true);
    setQuiz(null);
    setCurrentIdx(0);
    setSelectedOpt(null);
    setScore(0);
    setUserAnswers([]);
    setIsQuizComplete(false);
    try {
      const { data } = await api.post(`/ai/generate-quiz/${id}`, {});
      setQuiz(data.questions || []);
    } catch {
      toast('Failed to generate practice quiz', 'error');
    } finally {
      setQuizLoading(false);
    }
  };

  const handleNextQuestion = () => {
    if (!selectedOpt || !quiz) return;
    const q = quiz[currentIdx];
    const isCorrect = selectedOpt === q.correctAnswer;
    if (isCorrect) setScore((s) => s + 1);
    setUserAnswers((prev) => [
      ...prev,
      { question: q.questionText, selected: selectedOpt, correct: q.correctAnswer, explanation: q.explanation, isCorrect },
    ]);
    setSelectedOpt(null);
    if (currentIdx < quiz.length - 1) setCurrentIdx((i) => i + 1);
    else setIsQuizComplete(true);
  };

  const playChunk = (index, rate) => {
    window.speechSynthesis.cancel();
    if (index >= sentencesRef.current.length) {
      setAudioState((prev) => ({ ...prev, status: 'idle', progress: 100 }));
      return;
    }
    currentIndexRef.current = index;
    const utterance = new SpeechSynthesisUtterance(sentencesRef.current[index]);
    utterance.rate = rate;
    utterance.onend = () => {
      if (currentUtteranceRef.current === utterance) {
        const nextProgress = ((index + 1) / sentencesRef.current.length) * 100;
        setAudioState((prev) => {
          if (prev.status === 'playing') setTimeout(() => playChunk(index + 1, prev.rate), 10);
          return { ...prev, progress: nextProgress };
        });
      }
    };
    currentUtteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  };

  const handlePlayAudio = async () => {
    if (audioState.status === 'playing') {
      window.speechSynthesis.pause();
      setAudioState((prev) => ({ ...prev, status: 'paused' }));
      return;
    }
    if (audioState.status === 'paused') {
      window.speechSynthesis.resume();
      setAudioState((prev) => ({ ...prev, status: 'playing' }));
      return;
    }
    if (audioScript) {
      const sentences = (audioScript.match(/[^.!?]+[.!?]*/g) || [audioScript]).filter((s) => s.trim());
      sentencesRef.current = sentences;
      setAudioState((prev) => ({ ...prev, status: 'playing', progress: 0 }));
      playChunk(0, audioState.rate);
      return;
    }
    setIsAudioLoading(true);
    try {
      const res = await api.post(`/ai/generate-lecture-script/${id}`);
      const script = res.data?.script || '';
      setAudioScript(script);
      const sentences = (script.match(/[^.!?]+[.!?]*/g) || [script]).filter((s) => s.trim());
      sentencesRef.current = sentences;
      setAudioState((prev) => ({ ...prev, status: 'playing', progress: 0 }));
      playChunk(0, audioState.rate);
    } catch {
      toast('Could not generate audio lecture', 'error');
    } finally {
      setIsAudioLoading(false);
    }
  };

  const handleStopAudio = () => {
    window.speechSynthesis.cancel();
    currentUtteranceRef.current = null;
    setAudioState((prev) => ({ ...prev, status: 'idle', progress: 0 }));
  };

  if (loading) return <div className="main-content"><LoadingSkeleton count={3} /></div>;
  if (!file) {
    return (
      <div className="main-content">
        <EmptyState
          title="Resource not found"
          description="This document may have been removed."
          action={<button type="button" className="zy-btn zy-btn-primary" onClick={() => navigate(-1)}>Go Back</button>}
        />
      </div>
    );
  }

  return (
    <div className="main-content">
      <div style={{ marginBottom: '1rem' }}>
        <Link to="/resources" className="zy-btn zy-btn-ghost zy-btn-sm" style={{ paddingLeft: 0 }}>
          <ArrowLeft size={16} /> Back to Academic Resources
        </Link>
      </div>

      <PageHeader
        badge={
          <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
            <span className="zy-badge zy-badge-blue">{file.fileType || 'Resource'}</span>
            {file.subject?.code && <span className="zy-badge">{file.subject.code}</span>}
            {file.semester && <span className="zy-badge">Semester {file.semester}</span>}
          </div>
        }
        title={file.title}
        description={`Uploaded by ${file.uploader?.name || 'Faculty'} • ${new Date(file.createdAt).toLocaleDateString()}`}
        actions={
          <>
            <button type="button" className="zy-btn zy-btn-primary" onClick={handleDownload}>
              <Download size={16} /> Download
            </button>
            <button type="button" className="zy-btn zy-btn-secondary" onClick={handleBookmark}>
              <Bookmark size={16} fill={bookmarked ? 'currentColor' : 'none'} />
              {bookmarked ? 'Saved' : 'Bookmark'}
            </button>
            <button type="button" className="zy-btn zy-btn-ghost" onClick={() => setReportOpen(true)} title="Report resource">
              <Flag size={16} />
            </button>
          </>
        }
      />

      {/* Tabs */}
      <div className="zy-card" style={{ padding: '0.65rem 1rem', marginBottom: '1.5rem' }}>
        <CategoryTabs tabs={TABS} activeTab={activeTab} onChange={setActiveTab} />
      </div>

      <div className="zy-details-grid">
        {/* Main Column */}
        <div>
          {activeTab === 'overview' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {file.aiSummary && (
                <div className="zy-card" style={{ borderColor: 'rgba(139, 92, 246, 0.25)', backgroundColor: 'var(--surface)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, color: 'var(--purple)', marginBottom: '0.75rem' }}>
                    <Sparkles size={17} /> AI Summary
                  </div>
                  <div className="zy-markdown">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{file.aiSummary}</ReactMarkdown>
                  </div>
                </div>
              )}

              <div className="zy-card" style={{ padding: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                  <h3 style={{ margin: 0 }}>Document Preview</h3>
                  {(file.previewPdfUrl || /\.(pdf|png|jpe?g|gif|webp|svg)(\?|#|$)/i.test(file.fileUrl || '')) ? (
                    <a
                      href={file.previewPdfUrl || file.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="zy-btn zy-btn-ghost zy-btn-sm"
                    >
                      Open in new tab <ExternalLink size={14} />
                    </a>
                  ) : file.fileUrl ? (
                    <button
                      type="button"
                      onClick={handleDownload}
                      className="zy-btn zy-btn-ghost zy-btn-sm"
                    >
                      <Download size={14} /> Download
                    </button>
                  ) : null}
                </div>
                <DocumentPreview
                  fileUrl={file.fileUrl}
                  previewPdfUrl={file.previewPdfUrl}
                  title={file.title}
                  height="560px"
                  fallbackText={file.description}
                />
              </div>
            </div>
          )}

          {activeTab === 'ai-chat' && (
            <div className="zy-card" style={{ display: 'flex', flexDirection: 'column', height: '540px' }}>
              <div style={{ fontWeight: 700, marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Bot size={18} color="var(--primary)" /> Ask AI Study Tutor about this document
              </div>
              <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.75rem', padding: '0.5rem 0' }}>
                {chatHistory.length === 0 ? (
                  <div style={{ textAlign: 'center', color: 'var(--text-secondary)', marginTop: '3rem', fontSize: '0.9rem' }}>
                    Ask for key definitions, exam questions, or step-by-step explanations from this file.
                  </div>
                ) : (
                  chatHistory.map((m, idx) => (
                    <div
                      key={idx}
                      className="zy-markdown"
                      style={{
                        alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
                        maxWidth: '82%',
                        padding: '0.75rem 1rem',
                        borderRadius: 'var(--radius-md)',
                        backgroundColor: m.role === 'user' ? 'var(--primary)' : 'var(--bg)',
                        color: m.role === 'user' ? '#FFFFFF' : 'var(--text-primary)',
                        fontSize: '0.88rem',
                      }}
                    >
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>{m.content}</ReactMarkdown>
                    </div>
                  ))
                )}
                {chatLoading && <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Thinking...</div>}
              </div>
              <form onSubmit={handleAIChat} style={{ display: 'flex', gap: '0.6rem', marginTop: '0.75rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border)' }}>
                <input
                  className="zy-input"
                  value={chatMessage}
                  onChange={(e) => setChatMessage(e.target.value)}
                  placeholder="Ask a question about this resource..."
                />
                <button type="submit" className="zy-btn zy-btn-primary" disabled={chatLoading}>
                  <Send size={16} />
                </button>
              </form>
            </div>
          )}

          {activeTab === 'quiz' && (
            <div className="zy-card">
              {!quiz && !quizLoading && (
                <div style={{ textAlign: 'center', padding: '2rem 1rem' }}>
                  <ClipboardCheck size={34} color="var(--primary)" style={{ marginBottom: '0.75rem' }} />
                  <h3>Generate AI Practice Quiz</h3>
                  <p style={{ maxWidth: 420, margin: '0.4rem auto 1.25rem' }}>
                    Test your understanding of {file.title} with auto-generated multiple-choice questions.
                  </p>
                  <button type="button" className="zy-btn zy-btn-primary" onClick={generateQuiz}>
                    Start Practice Quiz
                  </button>
                </div>
              )}

              {quizLoading && (
                <div style={{ textAlign: 'center', padding: '2.5rem' }}>
                  <Loader size={24} className="animate-spin" color="var(--primary)" />
                  <p style={{ marginTop: '0.75rem' }}>Generating questions from this resource...</p>
                </div>
              )}

              {quiz && !isQuizComplete && quiz[currentIdx] && (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                    <span>Question {currentIdx + 1} of {quiz.length}</span>
                    <span>Score: {score}</span>
                  </div>
                  <h3 style={{ marginBottom: '1rem' }}>{quiz[currentIdx].questionText}</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginBottom: '1.25rem' }}>
                    {(quiz[currentIdx].options || []).map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setSelectedOpt(opt)}
                        className="zy-btn"
                        style={{
                          justifyContent: 'flex-start',
                          textAlign: 'left',
                          whiteSpace: 'normal',
                          padding: '0.85rem 1rem',
                          backgroundColor: selectedOpt === opt ? 'var(--bg-secondary)' : 'var(--bg)',
                          borderColor: selectedOpt === opt ? 'var(--primary)' : 'var(--border)',
                          color: 'var(--text-primary)',
                        }}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                  <button type="button" className="zy-btn zy-btn-primary" disabled={!selectedOpt} onClick={handleNextQuestion}>
                    {currentIdx < quiz.length - 1 ? 'Next Question' : 'Finish Quiz'}
                  </button>
                </div>
              )}

              {isQuizComplete && (
                <div>
                  <h3>Quiz Complete: {score} / {quiz.length}</h3>
                  <p style={{ marginBottom: '1rem' }}>
                    Accuracy: {Math.round((score / quiz.length) * 100)}%
                  </p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.25rem' }}>
                    {userAnswers.map((ans, idx) => (
                      <div key={idx} className="zy-card" style={{ padding: '0.9rem', backgroundColor: 'var(--bg)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 700, fontSize: '0.88rem' }}>
                          {ans.isCorrect ? <CheckCircle2 size={16} color="var(--success)" /> : <XCircle size={16} color="var(--danger)" />}
                          {ans.question}
                        </div>
                        <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '0.35rem' }}>
                          Your answer: <strong>{ans.selected}</strong> • Correct: <strong>{ans.correct}</strong>
                        </div>
                        {ans.explanation && (
                          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.3rem' }}>{ans.explanation}</div>
                        )}
                      </div>
                    ))}
                  </div>
                  <button type="button" className="zy-btn zy-btn-primary" onClick={generateQuiz}>Retry Quiz</button>
                </div>
              )}
            </div>
          )}

          {activeTab === 'audio' && (
            <div className="zy-card">
              <h3>Audio Lecture</h3>
              <p>Listen to a spoken walkthrough generated from this study material.</p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginTop: '1rem', flexWrap: 'wrap' }}>
                <button type="button" className="zy-btn zy-btn-primary" onClick={handlePlayAudio} disabled={isAudioLoading}>
                  {isAudioLoading ? <Loader size={16} className="animate-spin" /> : audioState.status === 'playing' ? <Pause size={16} /> : <Play size={16} />}
                  {isAudioLoading ? 'Generating...' : audioState.status === 'playing' ? 'Pause' : audioState.status === 'paused' ? 'Resume' : 'Play Lecture'}
                </button>
                {audioState.status !== 'idle' && (
                  <button type="button" className="zy-btn zy-btn-secondary" onClick={handleStopAudio}>
                    <Square size={15} /> Stop
                  </button>
                )}
              </div>
              {audioScript && (
                <div style={{ marginTop: '1.25rem', padding: '1rem', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--bg)', fontSize: '0.88rem', lineHeight: 1.65 }}>
                  {audioScript}
                </div>
              )}
            </div>
          )}

          {activeTab === 'comments' && (
            <div className="zy-card">
              <h3 style={{ marginBottom: '1rem' }}>Student Discussion</h3>
              <form onSubmit={handleCommentSubmit} style={{ marginBottom: '1.25rem' }}>
                <textarea
                  className="zy-textarea"
                  rows={3}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share a tip, correction, or question about this material..."
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.6rem' }}>
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                    <input type="checkbox" checked={isAnonymous} onChange={(e) => setIsAnonymous(e.target.checked)} />
                    Post anonymously
                  </label>
                  <button type="submit" className="zy-btn zy-btn-primary zy-btn-sm">Post Comment</button>
                </div>
              </form>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {interactions.length === 0 ? (
                  <p style={{ margin: 0, color: 'var(--text-muted)' }}>No comments yet. Start the discussion!</p>
                ) : (
                  interactions.map((item) => (
                    <div key={item._id} style={{ padding: '0.85rem', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--bg)' }}>
                      <div style={{ fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.25rem' }}>
                        {item.isAnonymous ? 'Anonymous Student' : item.user?.name || 'Student'}
                      </div>
                      <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>{item.comment}</div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right Metadata & Related Column */}
        <aside style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', minWidth: 0 }}>
          <div className="zy-card">
            <h3 style={{ marginBottom: '0.85rem' }}>Resource Info</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Views</span>
                <strong style={{ color: 'var(--text-primary)' }}><Eye size={13} style={{ verticalAlign: 'middle' }} /> {file.views || 0}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Downloads</span>
                <strong style={{ color: 'var(--text-primary)' }}>{file.downloads || 0}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Uploaded</span>
                <strong style={{ color: 'var(--text-primary)' }}><Calendar size={13} style={{ verticalAlign: 'middle' }} /> {new Date(file.createdAt).toLocaleDateString()}</strong>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem', paddingTop: '0.85rem', borderTop: '1px solid var(--border)' }}>
              <button type="button" className="zy-btn zy-btn-secondary zy-btn-sm" style={{ flex: 1 }} onClick={() => handleVote('up')}>
                <ThumbsUp size={14} /> {file.upvotes?.length || 0}
              </button>
              <button type="button" className="zy-btn zy-btn-secondary zy-btn-sm" style={{ flex: 1 }} onClick={() => handleVote('down')}>
                <ThumbsDown size={14} /> {file.downvotes?.length || 0}
              </button>
            </div>
          </div>

          {keywords.length > 0 && (
            <div className="zy-card">
              <h3 style={{ marginBottom: '0.75rem' }}>Important Topics</h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                {keywords.slice(0, 8).map((kw) => (
                  <span key={kw} className="zy-badge zy-badge-blue">{kw}</span>
                ))}
              </div>
            </div>
          )}

          {ytVideos.length > 0 && (
            <div className="zy-card" style={{ padding: '1.15rem' }}>
              <h3 style={{ marginBottom: '0.85rem' }}>Related Video Lectures</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {ytVideos.map((v) => {
                  const videoId = typeof v.id === 'string' ? v.id : v.id?.videoId;
                  const thumbUrl = v.thumb || v.thumbnail || (videoId ? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg` : '');
                  const href = v.url || (videoId ? `https://youtube.com/watch?v=${videoId}` : '#');
                  return (
                    <a
                      key={videoId || href}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        display: 'flex',
                        gap: '0.75rem',
                        alignItems: 'flex-start',
                        padding: '0.5rem',
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid var(--border)',
                        backgroundColor: 'var(--bg)',
                        textDecoration: 'none',
                        minWidth: 0,
                        transition: 'var(--transition)',
                      }}
                    >
                      <div
                        style={{
                          position: 'relative',
                          width: 104,
                          height: 60,
                          borderRadius: '8px',
                          overflow: 'hidden',
                          backgroundColor: 'var(--bg-subtle)',
                          flexShrink: 0,
                        }}
                      >
                        {thumbUrl ? (
                          <img
                            src={thumbUrl}
                            alt={v.title || 'Video thumbnail'}
                            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                          />
                        ) : (
                          <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                            <Play size={18} />
                          </div>
                        )}
                        {v.duration && (
                          <span
                            style={{
                              position: 'absolute',
                              bottom: 4,
                              right: 4,
                              backgroundColor: 'rgba(15, 23, 42, 0.85)',
                              color: '#FFFFFF',
                              fontSize: '0.65rem',
                              fontWeight: 700,
                              padding: '0.1rem 0.35rem',
                              borderRadius: '4px',
                              fontFamily: 'var(--font-mono)',
                            }}
                          >
                            {v.duration}
                          </span>
                        )}
                      </div>

                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div
                          style={{
                            fontSize: '0.82rem',
                            fontWeight: 700,
                            color: 'var(--text-primary)',
                            lineHeight: 1.35,
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                            overflowWrap: 'anywhere',
                          }}
                        >
                          {v.title || v.snippet?.title}
                        </div>
                        {v.channel && (
                          <div
                            style={{
                              fontSize: '0.72rem',
                              color: 'var(--text-secondary)',
                              marginTop: '0.25rem',
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                            }}
                          >
                            {v.channel}
                          </div>
                        )}
                      </div>
                    </a>
                  );
                })}
              </div>
            </div>
          )}

          {relatedFiles.length > 0 && (
            <div className="zy-card" style={{ padding: '1.15rem' }}>
              <h3 style={{ marginBottom: '0.85rem' }}>Related Resources</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                {relatedFiles.map((rf) => (
                  <Link
                    key={rf._id}
                    to={getFilePath(rf)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.65rem',
                      padding: '0.6rem 0.7rem',
                      borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--border)',
                      backgroundColor: 'var(--bg)',
                      textDecoration: 'none',
                      minWidth: 0,
                    }}
                  >
                    <div
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: '8px',
                        backgroundColor: 'var(--bg-secondary)',
                        color: 'var(--primary)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <FileText size={15} />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div
                        style={{
                          fontSize: '0.83rem',
                          fontWeight: 600,
                          color: 'var(--text-primary)',
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                          overflowWrap: 'anywhere',
                        }}
                      >
                        {rf.title}
                      </div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                        {rf.fileType || 'Resource'} {rf.subjectCode ? `• ${rf.subjectCode}` : ''}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>

      {/* Report Modal */}
      <Modal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        title="Report Resource"
        subtitle="Help keep Zyllabus accurate and verified."
        footer={
          <>
            <button type="button" className="zy-btn zy-btn-secondary" onClick={() => setReportOpen(false)}>Cancel</button>
            <button
              type="button"
              className="zy-btn zy-btn-primary"
              onClick={() => {
                setReportOpen(false);
                setReportReason('');
                toast('Report submitted for moderator review', 'success');
              }}
            >
              Submit Report
            </button>
          </>
        }
      >
        <textarea
          className="zy-textarea"
          rows={4}
          value={reportReason}
          onChange={(e) => setReportReason(e.target.value)}
          placeholder="Describe the issue (e.g., broken file, wrong subject, outdated syllabus)..."
        />
      </Modal>
    </div>
  );
};

export default FileDetails;
