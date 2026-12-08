import React, { useState, useEffect } from 'react';
import {
  ClipboardCheck,
  Clock,
  Flag,
  CheckCircle2,
  XCircle,
  ArrowLeft,
  ArrowRight,
  RotateCcw,
  Sparkles,
  Loader,
} from 'lucide-react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import PageHeader from '../components/ui/PageHeader';
import StatCard from '../components/ui/StatCard';
import ProgressIndicator from '../components/ui/ProgressIndicator';
import EmptyState from '../components/ui/EmptyState';

const ATTEMPTS_KEY = 'zyllabus-quiz-attempts';

const Practice = () => {
  const { toast } = useToast();
  const [files, setFiles] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [attempts, setAttempts] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(ATTEMPTS_KEY) || '[]');
    } catch {
      return [];
    }
  });

  // Active quiz state
  const [activeQuiz, setActiveQuiz] = useState(null); // { title, questions }
  const [generatingId, setGeneratingId] = useState(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [flagged, setFlagged] = useState({});
  const [seconds, setSeconds] = useState(0);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    api.get('/files').then((r) => setFiles(r.data?.files || [])).catch(() => {});
    api.get('/subjects').then((r) => setSubjects(r.data || [])).catch(() => {});
  }, []);

  useEffect(() => {
    if (!activeQuiz || submitted) return;
    const timer = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [activeQuiz, submitted]);

  const startQuizFromFile = async (file) => {
    setGeneratingId(file._id);
    try {
      const { data } = await api.post(`/ai/generate-quiz/${file._id}`, {});
      const qs = data.questions || [];
      if (qs.length === 0) {
        toast('No questions could be generated for this file', 'warning');
        return;
      }
      setActiveQuiz({ title: file.title, fileId: file._id, questions: qs });
      setCurrentIdx(0);
      setAnswers({});
      setFlagged({});
      setSeconds(0);
      setSubmitted(false);
    } catch {
      toast('Could not generate quiz for this resource', 'error');
    } finally {
      setGeneratingId(null);
    }
  };

  const handleSubmitQuiz = () => {
    if (!activeQuiz) return;
    const correctCount = activeQuiz.questions.reduce(
      (acc, q, idx) => (answers[idx] === q.correctAnswer ? acc + 1 : acc),
      0
    );
    const total = activeQuiz.questions.length;
    const accuracy = Math.round((correctCount / total) * 100);
    const entry = {
      id: Date.now(),
      title: activeQuiz.title,
      score: correctCount,
      total,
      accuracy,
      seconds,
      date: new Date().toISOString(),
    };
    const nextAttempts = [entry, ...attempts].slice(0, 15);
    setAttempts(nextAttempts);
    localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(nextAttempts));
    setSubmitted(true);
  };

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  // Distraction-free Quiz & Results View
  if (activeQuiz) {
    const questions = activeQuiz.questions;
    const currentQ = questions[currentIdx];

    if (submitted) {
      const correctCount = questions.reduce(
        (acc, q, idx) => (answers[idx] === q.correctAnswer ? acc + 1 : acc),
        0
      );
      const accuracy = Math.round((correctCount / questions.length) * 100);

      return (
        <div className="main-content" style={{ maxWidth: 860 }}>
          <PageHeader
            title="Quiz Results"
            description={activeQuiz.title}
            actions={
              <>
                <button
                  type="button"
                  className="zy-btn zy-btn-secondary"
                  onClick={() => setActiveQuiz(null)}
                >
                  Back to Practice
                </button>
                <button
                  type="button"
                  className="zy-btn zy-btn-primary"
                  onClick={() => {
                    setAnswers({});
                    setFlagged({});
                    setCurrentIdx(0);
                    setSeconds(0);
                    setSubmitted(false);
                  }}
                >
                  <RotateCcw size={15} /> Retry Quiz
                </button>
              </>
            }
          />

          <div className="zy-grid-4" style={{ marginBottom: '1.5rem' }}>
            <StatCard label="Total Score" value={`${correctCount} / ${questions.length}`} icon={ClipboardCheck} tone="blue" />
            <StatCard label="Accuracy" value={`${accuracy}%`} icon={CheckCircle2} tone="green" />
            <StatCard label="Incorrect" value={questions.length - correctCount} icon={XCircle} tone="red" />
            <StatCard label="Time Taken" value={formatTime(seconds)} icon={Clock} tone="purple" />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {questions.map((q, idx) => {
              const userAns = answers[idx];
              const isCorrect = userAns === q.correctAnswer;
              return (
                <div key={idx} className="zy-card">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, marginBottom: '0.4rem' }}>
                    {isCorrect ? <CheckCircle2 size={17} color="var(--success)" /> : <XCircle size={17} color="var(--danger)" />}
                    <span>Q{idx + 1}. {q.questionText}</span>
                  </div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    Your answer: <strong>{userAns || 'Unanswered'}</strong> • Correct answer: <strong>{q.correctAnswer}</strong>
                  </div>
                  {q.explanation && (
                    <div style={{ marginTop: '0.45rem', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                      {q.explanation}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    return (
      <div className="main-content" style={{ maxWidth: 820 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <button type="button" className="zy-btn zy-btn-ghost zy-btn-sm" onClick={() => setActiveQuiz(null)}>
            <ArrowLeft size={16} /> Exit Quiz
          </button>
          <span className="zy-badge zy-badge-blue" style={{ fontFamily: 'var(--font-mono)' }}>
            <Clock size={13} /> {formatTime(seconds)}
          </span>
        </div>

        <div className="zy-card" style={{ padding: '1.75rem' }}>
          <div style={{ marginBottom: '1.25rem' }}>
            <ProgressIndicator
              value={Object.keys(answers).length}
              max={questions.length}
              label={`Question ${currentIdx + 1} of ${questions.length}`}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', marginBottom: '1.25rem' }}>
            <h2 style={{ margin: 0 }}>{currentQ.questionText}</h2>
            <button
              type="button"
              className={`zy-btn zy-btn-sm ${flagged[currentIdx] ? 'zy-btn-soft' : 'zy-btn-secondary'}`}
              onClick={() => setFlagged((f) => ({ ...f, [currentIdx]: !f[currentIdx] }))}
            >
              <Flag size={14} /> {flagged[currentIdx] ? 'Marked' : 'Mark'}
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', marginBottom: '1.5rem' }}>
            {(currentQ.options || []).map((opt) => {
              const selected = answers[currentIdx] === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setAnswers((a) => ({ ...a, [currentIdx]: opt }))}
                  className="zy-btn"
                  style={{
                    justifyContent: 'flex-start',
                    textAlign: 'left',
                    whiteSpace: 'normal',
                    padding: '0.9rem 1rem',
                    backgroundColor: selected ? 'var(--bg-secondary)' : 'var(--bg)',
                    borderColor: selected ? 'var(--primary)' : 'var(--border)',
                    color: 'var(--text-primary)',
                  }}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          {/* Question Navigator Pills */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '1.5rem' }}>
            {questions.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setCurrentIdx(idx)}
                className={`zy-btn zy-btn-sm ${idx === currentIdx ? 'zy-btn-primary' : answers[idx] ? 'zy-btn-soft' : 'zy-btn-secondary'}`}
                style={{ minWidth: 36, borderColor: flagged[idx] ? 'var(--warning)' : undefined }}
              >
                {idx + 1}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '1rem', borderTop: '1px solid var(--border)' }}>
            <button
              type="button"
              className="zy-btn zy-btn-secondary"
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx((i) => i - 1)}
            >
              <ArrowLeft size={15} /> Previous
            </button>
            {currentIdx < questions.length - 1 ? (
              <button type="button" className="zy-btn zy-btn-primary" onClick={() => setCurrentIdx((i) => i + 1)}>
                Next <ArrowRight size={15} />
              </button>
            ) : (
              <button type="button" className="zy-btn zy-btn-primary" onClick={handleSubmitQuiz}>
                Submit Quiz
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  const avgAccuracy = attempts.length
    ? Math.round(attempts.reduce((a, b) => a + b.accuracy, 0) / attempts.length)
    : 0;

  return (
    <div className="main-content">
      <PageHeader
        title="Practice & Quizzes"
        description="Test your knowledge with AI-generated practice quizzes from verified course materials."
      />

      <div className="zy-grid-3" style={{ marginBottom: '1.75rem' }}>
        <StatCard label="Available Topics" value={files.length} icon={Sparkles} tone="blue" />
        <StatCard label="Completed Quizzes" value={attempts.length} icon={ClipboardCheck} tone="green" />
        <StatCard label="Average Accuracy" value={`${avgAccuracy}%`} icon={CheckCircle2} tone="purple" />
      </div>

      <h2 style={{ marginBottom: '0.85rem' }}>Available Practice Quizzes</h2>
      {files.length === 0 ? (
        <EmptyState icon={ClipboardCheck} title="No practice materials yet" description="Upload notes or practice papers to generate interactive quizzes." />
      ) : (
        <div className="zy-grid-3" style={{ marginBottom: '2rem' }}>
          {files.slice(0, 6).map((file) => (
            <div key={file._id} className="zy-card" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <span className="zy-badge zy-badge-blue" style={{ alignSelf: 'flex-start' }}>
                {file.subject?.code || file.fileType || 'Practice'}
              </span>
              <h3 style={{ margin: 0, fontSize: '1rem' }}>{file.title}</h3>
              <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                Auto-generated MCQ assessment with explanations.
              </p>
              <button
                type="button"
                className="zy-btn zy-btn-primary zy-btn-sm"
                style={{ marginTop: 'auto' }}
                disabled={generatingId === file._id}
                onClick={() => startQuizFromFile(file)}
              >
                {generatingId === file._id ? <Loader size={14} className="animate-spin" /> : <Sparkles size={14} />}
                {generatingId === file._id ? 'Generating Quiz...' : 'Start Quiz'}
              </button>
            </div>
          ))}
        </div>
      )}

      {attempts.length > 0 && (
        <>
          <h2 style={{ marginBottom: '0.85rem' }}>Recently Attempted Quizzes</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            {attempts.map((a) => (
              <div key={a.id} className="zy-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem 1.25rem' }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{a.title}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    {new Date(a.date).toLocaleDateString()} • Time: {formatTime(a.seconds)}
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                  <span className="zy-badge zy-badge-green">{a.score}/{a.total}</span>
                  <span className="zy-badge zy-badge-blue">{a.accuracy}%</span>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default Practice;
