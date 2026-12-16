import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform, useSpring } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  FolderKanban,
  Sparkles,
  MessageSquare,
  FileEdit,
  ClipboardCheck,
  Users,
  CalendarDays,
  ShieldCheck,
  CheckCircle2,
  TrendingUp,
  Layers,
  Compass,
  Rocket,
} from 'lucide-react';

const MODULES = [
  {
    icon: FolderKanban,
    title: 'Academic Resources',
    badge: 'Verified Library',
    desc: 'Browse curated Notes, PYQs, Lab Manuals, Assignments, and Presentations with instant PDF/Office document previews.',
  },
  {
    icon: BookOpen,
    title: 'Subject Workspaces',
    badge: 'Curriculum Aligned',
    desc: 'Every subject gets a dedicated workspace organized by semester, code, and resource category with progress tracking.',
  },
  {
    icon: Sparkles,
    title: 'AI Study Suite',
    badge: 'gpt-oss-20b',
    desc: 'Generate structured summaries with comparison tables, step-by-step assignment solutions, interactive quizzes, and audio lectures.',
  },
  {
    icon: MessageSquare,
    title: 'The Common Room',
    badge: 'Peer Network',
    desc: 'Ask questions, share project ideas, and discuss exams and internships in a calm, editorial academic community.',
  },
  {
    icon: FileEdit,
    title: 'Notes & Bookmarks',
    badge: 'Personal Space',
    desc: 'Write markdown notes with autosave and subject folders, pin key concepts, and organize saved resources.',
  },
  {
    icon: Users,
    title: 'Mentorship & Events',
    badge: 'Career Growth',
    desc: 'Connect with alumni and industry mentors, and register for academic workshops, webinars, and technical sessions.',
  },
];

const WORKFLOW = [
  {
    step: '01',
    title: 'Pick Your Subjects',
    desc: 'Open your semester curriculum and jump straight into organized subject workspaces.',
  },
  {
    step: '02',
    title: 'Learn with AI & Previews',
    desc: 'Preview PDFs and Office docs inline, read structured AI summaries, or ask the AI Study Tutor.',
  },
  {
    step: '03',
    title: 'Practice & Organize',
    desc: 'Test yourself with timed AI quizzes, review explanations, and save personal revision notes.',
  },
  {
    step: '04',
    title: 'Collaborate & Grow',
    desc: 'Join discussions in The Zyllabus Common Room, attend workshops, and track your weekly progress.',
  },
];

const STARS = [
  { top: '10%', left: '12%', size: 3, opacity: 0.7 },
  { top: '18%', left: '28%', size: 2, opacity: 0.5 },
  { top: '14%', left: '48%', size: 3, opacity: 0.8 },
  { top: '22%', left: '72%', size: 2, opacity: 0.6 },
  { top: '9%', left: '86%', size: 3, opacity: 0.75 },
  { top: '34%', left: '18%', size: 2, opacity: 0.55 },
  { top: '42%', left: '62%', size: 3, opacity: 0.65 },
  { top: '28%', left: '91%', size: 2, opacity: 0.5 },
  { top: '54%', left: '8%', size: 2, opacity: 0.6 },
  { top: '48%', left: '82%', size: 3, opacity: 0.7 },
  { top: '66%', left: '24%', size: 2, opacity: 0.5 },
  { top: '72%', left: '54%', size: 3, opacity: 0.8 },
  { top: '62%', left: '76%', size: 2, opacity: 0.6 },
];

const CloudSVG = ({ width = 220, opacity = 0.85 }) => (
  <svg viewBox="0 0 240 90" width={width} height={Math.round((width * 90) / 240)} aria-hidden="true" style={{ opacity }}>
    <path
      d="M45 72 H195 C212 72 224 60 224 46 C224 33 213 22 199 22 C195 9 181 0 165 0 C149 0 135 9 130 22 C122 15 111 11 99 11 C77 11 59 27 57 47 C43 48 32 58 32 69 C32 71 38 72 45 72 Z"
      fill="#FFFFFF"
    />
  </svg>
);

const Landing = () => {
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  const smoothProgress = useSpring(scrollYProgress, { stiffness: 70, damping: 20 });

  // Scroll-into-the-sky background & parallax transforms
  const skyBg = useTransform(
    smoothProgress,
    [0, 0.28, 0.58, 0.85, 1],
    ['#F7F9FC', '#DBEAFE', '#60A5FA', '#1E3A8A', '#0B1220']
  );
  const cloudsY = useTransform(smoothProgress, [0, 1], [120, -280]);
  const cloudsLeftX = useTransform(smoothProgress, [0, 1], [-40, 120]);
  const cloudsRightX = useTransform(smoothProgress, [0, 1], [40, -120]);
  const cloudsOpacity = useTransform(smoothProgress, [0.05, 0.25, 0.65, 0.85], [0.15, 0.9, 0.55, 0.08]);
  const starsOpacity = useTransform(smoothProgress, [0.55, 0.8, 1], [0, 0.65, 1]);
  const starsY = useTransform(smoothProgress, [0.5, 1], [80, -40]);
  const rocketY = useTransform(smoothProgress, [0, 1], [30, -30]);
  const progressBarWidth = useTransform(smoothProgress, [0, 1], ['0%', '100%']);

  return (
    <motion.div
      ref={containerRef}
      style={{
        minHeight: '100vh',
        backgroundColor: skyBg,
        position: 'relative',
        overflowX: 'hidden',
        color: 'var(--text-primary)',
      }}
    >
      {/* Top Scroll-to-Sky Progress Line */}
      <motion.div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          height: 3,
          width: progressBarWidth,
          backgroundColor: '#2563EB',
          zIndex: 100,
        }}
      />

      {/* Sticky Sky Parallax Layer */}
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          inset: 0,
          pointerEvents: 'none',
          overflow: 'hidden',
          zIndex: 0,
        }}
      >
        {/* Soft Sun / Horizon Glow */}
        <motion.div
          style={{
            position: 'absolute',
            top: '12%',
            right: '10%',
            width: 340,
            height: 340,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(37, 99, 235, 0.16) 0%, rgba(37, 99, 235, 0) 70%)',
            y: rocketY,
          }}
        />

        {/* Drifting Parallax Clouds */}
        <motion.div
          style={{
            position: 'absolute',
            top: '28%',
            left: '4%',
            y: cloudsY,
            x: cloudsLeftX,
            opacity: cloudsOpacity,
          }}
        >
          <CloudSVG width={240} opacity={0.85} />
        </motion.div>

        <motion.div
          style={{
            position: 'absolute',
            top: '44%',
            right: '5%',
            y: cloudsY,
            x: cloudsRightX,
            opacity: cloudsOpacity,
          }}
        >
          <CloudSVG width={290} opacity={0.75} />
        </motion.div>

        <motion.div
          style={{
            position: 'absolute',
            top: '62%',
            left: '26%',
            y: cloudsY,
            opacity: cloudsOpacity,
          }}
        >
          <CloudSVG width={190} opacity={0.65} />
        </motion.div>

        {/* Starlight Orbit Layer */}
        <motion.div style={{ position: 'absolute', inset: 0, opacity: starsOpacity, y: starsY }}>
          {STARS.map((s, idx) => (
            <div
              key={idx}
              style={{
                position: 'absolute',
                top: s.top,
                left: s.left,
                width: s.size,
                height: s.size,
                borderRadius: '50%',
                backgroundColor: '#FFFFFF',
                opacity: s.opacity,
                boxShadow: '0 0 8px rgba(255,255,255,0.8)',
              }}
            />
          ))}
        </motion.div>
      </div>

      {/* Navigation Bar */}
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 50,
          backgroundColor: 'rgba(255, 255, 255, 0.86)',
          backdropFilter: 'blur(12px)',
          borderBottom: '1px solid var(--border)',
        }}
      >
        <div
          style={{
            maxWidth: 1240,
            margin: '0 auto',
            padding: '0.85rem 1.5rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
          }}
        >
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', textDecoration: 'none' }}>
            <img src="/zyllabus_logo_transparent.png" alt="Zyllabus" style={{ width: 34, height: 34, objectFit: 'contain' }} />
            <div>
              <div style={{ fontFamily: 'var(--font-sans)', fontWeight: 800, fontSize: '1.15rem', color: '#14213D', lineHeight: 1.1 }}>
                Zyllabus
              </div>
              <div style={{ fontSize: '0.68rem', color: '#64748B', fontWeight: 600 }}>
                Learn Smarter. Go Further.
              </div>
            </div>
          </Link>

          <nav className="zy-hide-sm" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', fontSize: '0.875rem', fontWeight: 600, color: '#475569' }}>
            <a href="#features" style={{ textDecoration: 'none' }}>Features</a>
            <a href="#workflow" style={{ textDecoration: 'none' }}>How It Works</a>
            <a href="#institutions" style={{ textDecoration: 'none' }}>Institutions</a>
            <Link to="/pricing" style={{ textDecoration: 'none' }}>Pricing</Link>
            <Link to="/documentation" style={{ textDecoration: 'none' }}>Docs</Link>
          </nav>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <Link to="/login" className="zy-btn zy-btn-secondary zy-btn-sm">
              Log In
            </Link>
            <Link to="/register" className="zy-btn zy-btn-primary zy-btn-sm">
              Get Started <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main style={{ position: 'relative', zIndex: 10 }}>
        {/* 1. Ground Horizon: Hero Section */}
        <section style={{ maxWidth: 1200, margin: '0 auto', padding: '4.5rem 1.5rem 3.5rem' }}>
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            style={{ textAlign: 'center', maxWidth: 820, margin: '0 auto' }}
          >
            <span className="zy-badge zy-badge-blue" style={{ padding: '0.35rem 0.85rem', marginBottom: '1.25rem' }}>
              <Compass size={14} /> Academic Learning &amp; Collaboration Ecosystem
            </span>

            <h1
              style={{
                fontSize: 'clamp(2.35rem, 5.5vw, 4.1rem)',
                fontWeight: 800,
                color: '#14213D',
                lineHeight: 1.08,
                marginBottom: '1.15rem',
              }}
            >
              Learn Smarter. <span style={{ color: '#2563EB' }}>Go Further.</span>
            </h1>

            <p style={{ fontSize: '1.08rem', color: '#475569', maxWidth: 680, margin: '0 auto 2rem', lineHeight: 1.65 }}>
              Zyllabus brings verified study materials, subject workspaces, AI-powered summaries and practice quizzes, personal notes, and The Zyllabus Common Room into one calm, student-first platform.
            </p>

            <div style={{ display: 'flex', justifyContent: 'center', gap: '0.85rem', flexWrap: 'wrap' }}>
              <Link to="/register" className="zy-btn zy-btn-primary" style={{ padding: '0.8rem 1.65rem', fontSize: '0.95rem' }}>
                Start Learning Free <ArrowRight size={17} />
              </Link>
              <Link to="/login" className="zy-btn zy-btn-secondary" style={{ padding: '0.8rem 1.65rem', fontSize: '0.95rem' }}>
                Sign In to Workspace
              </Link>
            </div>
          </motion.div>

          {/* Editorial Platform Snapshot */}
          <motion.div
            initial={{ opacity: 0, y: 36 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.15 }}
            className="zy-card"
            style={{
              marginTop: '3.25rem',
              padding: '1.5rem',
              backgroundColor: 'rgba(255, 255, 255, 0.94)',
              boxShadow: '0 20px 50px rgba(20, 33, 61, 0.08)',
            }}
          >
            <div className="zy-grid-4" style={{ gap: '1rem' }}>
              {[
                { label: 'Study Formats', value: 'PDF, DOCX, PPTX', icon: FolderKanban, color: '#2563EB' },
                { label: 'AI Study Tutor', value: 'Summaries & Tables', icon: Sparkles, color: '#8B5CF6' },
                { label: 'Practice Center', value: 'Timed MCQ Quizzes', icon: ClipboardCheck, color: '#10B981' },
                { label: 'Common Room', value: 'Peer Discussions', icon: MessageSquare, color: '#F59E0B' },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.label}
                    style={{
                      padding: '1rem',
                      borderRadius: '12px',
                      backgroundColor: '#F7F9FC',
                      border: '1px solid #E5EAF2',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.85rem',
                    }}
                  >
                    <div
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: '10px',
                        backgroundColor: '#FFFFFF',
                        border: '1px solid #E5EAF2',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: item.color,
                        flexShrink: 0,
                      }}
                    >
                      <Icon size={19} />
                    </div>
                    <div>
                      <div style={{ fontSize: '0.75rem', color: '#64748B', fontWeight: 600 }}>{item.label}</div>
                      <div style={{ fontSize: '0.92rem', fontWeight: 700, color: '#172033' }}>{item.value}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </section>

        {/* 2. Rising Through the Clouds: Complete Platform Features */}
        <section id="features" style={{ maxWidth: 1200, margin: '0 auto', padding: '4rem 1.5rem' }}>
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            style={{ textAlign: 'center', maxWidth: 680, margin: '0 auto 2.5rem' }}
          >
            <span className="zy-badge zy-badge-blue" style={{ marginBottom: '0.75rem' }}>
              <Layers size={13} /> Everything You Need
            </span>
            <h2 style={{ fontSize: 'clamp(1.75rem, 3.5vw, 2.5rem)', fontWeight: 800, color: '#14213D', marginBottom: '0.6rem' }}>
              One Unified Academic Ecosystem
            </h2>
            <p style={{ color: '#334155', margin: 0 }}>
              Designed for college students who want structured study materials, faster revision, and meaningful peer collaboration.
            </p>
          </motion.div>

          <div className="zy-grid-3">
            {MODULES.map((mod, idx) => {
              const Icon = mod.icon;
              return (
                <motion.div
                  key={mod.title}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ delay: idx * 0.05 }}
                  className="zy-card"
                  style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.94)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.75rem',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div
                      style={{
                        width: 42,
                        height: 42,
                        borderRadius: '12px',
                        backgroundColor: '#EEF4FF',
                        color: '#2563EB',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Icon size={20} />
                    </div>
                    <span className="zy-badge zy-badge-blue">{mod.badge}</span>
                  </div>
                  <h3 style={{ margin: 0, fontSize: '1.08rem', color: '#172033' }}>{mod.title}</h3>
                  <p style={{ margin: 0, fontSize: '0.88rem', color: '#475569', lineHeight: 1.6 }}>{mod.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* 3. Cloud Layer: How It Works */}
        <section id="workflow" style={{ maxWidth: 1200, margin: '0 auto', padding: '4.5rem 1.5rem' }}>
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            style={{ textAlign: 'center', maxWidth: 640, margin: '0 auto 2.5rem' }}
          >
            <span className="zy-badge" style={{ backgroundColor: 'rgba(255,255,255,0.9)', color: '#14213D', marginBottom: '0.75rem' }}>
              Altitude: Cloud Layer
            </span>
            <h2 style={{ fontSize: 'clamp(1.75rem, 3.5vw, 2.5rem)', fontWeight: 800, color: '#0F172A', marginBottom: '0.5rem' }}>
              From Raw Syllabus to Exam Mastery
            </h2>
            <p style={{ color: '#1E293B', margin: 0 }}>
              A four-step study workflow built around how college students actually prepare.
            </p>
          </motion.div>

          <div className="zy-grid-4">
            {WORKFLOW.map((item, idx) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ delay: idx * 0.08 }}
                className="zy-card"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.94)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.6rem',
                }}
              >
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.82rem', fontWeight: 800, color: '#2563EB' }}>
                  STEP {item.step}
                </span>
                <h3 style={{ margin: 0, color: '#172033' }}>{item.title}</h3>
                <p style={{ margin: 0, fontSize: '0.86rem', color: '#475569' }}>{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* 4. Upper Atmosphere: Students & Institutions */}
        <section id="institutions" style={{ maxWidth: 1200, margin: '0 auto', padding: '4.5rem 1.5rem' }}>
          <div className="zy-grid-2">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              className="zy-card"
              style={{ backgroundColor: 'rgba(255, 255, 255, 0.95)', padding: '2rem' }}
            >
              <span className="zy-badge zy-badge-green" style={{ marginBottom: '0.75rem' }}>
                <TrendingUp size={13} /> For Students
              </span>
              <h3 style={{ fontSize: '1.35rem', color: '#14213D', marginBottom: '0.75rem' }}>
                Your Personal Academic Command Center
              </h3>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.65rem', color: '#475569', fontSize: '0.9rem' }}>
                {[
                  'Global Ctrl + K search across subjects, files, and discussions',
                  'AI-generated assignment solutions, Markdown tables, and video lecture links',
                  'Distraction-free timed quizzes with explanations and progress charts',
                  'Two-panel personal Notes workspace with autosave and pinning',
                ].map((pt) => (
                  <li key={pt} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.55rem' }}>
                    <CheckCircle2 size={17} color="#10B981" style={{ flexShrink: 0, marginTop: 2 }} />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              className="zy-card"
              style={{ backgroundColor: 'rgba(255, 255, 255, 0.95)', padding: '2rem' }}
            >
              <span className="zy-badge zy-badge-purple" style={{ marginBottom: '0.75rem' }}>
                <ShieldCheck size={13} /> For Institutions &amp; Admins
              </span>
              <h3 style={{ fontSize: '1.35rem', color: '#14213D', marginBottom: '0.75rem' }}>
                Multi-Tenant Governance &amp; Moderation
              </h3>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.65rem', color: '#475569', fontSize: '0.9rem' }}>
                {[
                  'Dedicated Admin Console separated from student navigation',
                  'Pending resource review queue with bulk approval and inline preview',
                  'Common Room moderation (pin, lock, delete) and audit logs',
                  'Institution white-labeling, subject registry, and role-based access',
                ].map((pt) => (
                  <li key={pt} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.55rem' }}>
                    <CheckCircle2 size={17} color="#2563EB" style={{ flexShrink: 0, marginTop: 2 }} />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>
        </section>

        {/* 5. Starlight Orbit: Launch CTA */}
        <section style={{ maxWidth: 960, margin: '0 auto', padding: '5rem 1.5rem 6rem', textAlign: 'center' }}>
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.3 }}
            style={{
              padding: '3rem 2rem',
              borderRadius: '20px',
              background: 'rgba(255, 255, 255, 0.08)',
              border: '1px solid rgba(255, 255, 255, 0.18)',
              backdropFilter: 'blur(10px)',
              color: '#FFFFFF',
            }}
          >
            <div
              style={{
                width: 52,
                height: 52,
                borderRadius: '14px',
                backgroundColor: 'rgba(37, 99, 235, 0.28)',
                color: '#93C5FD',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '1rem',
              }}
            >
              <Rocket size={24} />
            </div>
            <h2 style={{ color: '#FFFFFF', fontSize: 'clamp(1.8rem, 4vw, 2.75rem)', fontWeight: 800, marginBottom: '0.75rem' }}>
              Ready to Go Further?
            </h2>
            <p style={{ color: 'rgba(255,255,255,0.82)', maxWidth: 560, margin: '0 auto 1.75rem', fontSize: '1rem' }}>
              Join Zyllabus to access verified notes, practice quizzes, AI study tools, and your campus Common Room.
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '0.85rem', flexWrap: 'wrap' }}>
              <Link to="/register" className="zy-btn" style={{ backgroundColor: '#FFFFFF', color: '#14213D', padding: '0.8rem 1.75rem' }}>
                Create Free Account <ArrowRight size={16} />
              </Link>
              <Link
                to="/login"
                className="zy-btn"
                style={{
                  backgroundColor: 'rgba(255,255,255,0.12)',
                  color: '#FFFFFF',
                  borderColor: 'rgba(255,255,255,0.28)',
                  padding: '0.8rem 1.75rem',
                }}
              >
                Sign In
              </Link>
            </div>
          </motion.div>
        </section>
      </main>

      {/* Footer */}
      <footer
        style={{
          position: 'relative',
          zIndex: 10,
          borderTop: '1px solid rgba(255,255,255,0.12)',
          padding: '2rem 1.5rem',
          color: 'rgba(255,255,255,0.75)',
        }}
      >
        <div
          style={{
            maxWidth: 1200,
            margin: '0 auto',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '1rem',
            fontSize: '0.85rem',
          }}
        >
          <div>
            <strong style={{ color: '#FFFFFF' }}>Zyllabus</strong> — Learn Smarter. Go Further.
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.25rem' }}>
            <Link to="/documentation" style={{ textDecoration: 'none' }}>Documentation</Link>
            <Link to="/pricing" style={{ textDecoration: 'none' }}>Pricing</Link>
            <Link to="/support" style={{ textDecoration: 'none' }}>Support</Link>
            <Link to="/privacy" style={{ textDecoration: 'none' }}>Privacy</Link>
            <Link to="/terms" style={{ textDecoration: 'none' }}>Terms</Link>
          </div>
        </div>
      </footer>
    </motion.div>
  );
};

export default Landing;
