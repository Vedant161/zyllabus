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
  ShieldCheck,
  CheckCircle2,
  TrendingUp,
} from 'lucide-react';

const MODULES = [
  {
    icon: FolderKanban,
    title: 'Academic Resources',
    subtitle: 'Notes, PYQs, Lab Manuals & Presentations',
    desc: 'Access verified study materials organized by semester and subject code, with inline PDF and Office document previews.',
  },
  {
    icon: BookOpen,
    title: 'Subject Workspaces',
    subtitle: 'Structured by Curriculum',
    desc: 'Every enrolled subject has its own workspace with tabbed notes, assignments, previous year papers, and progress tracking.',
  },
  {
    icon: Sparkles,
    title: 'AI Study Assistant',
    subtitle: 'Powered by gpt-oss-20b',
    desc: 'Read structured summaries with comparison tables, step-by-step assignment solutions, practice quizzes, and audio lectures.',
  },
  {
    icon: MessageSquare,
    title: 'The Zyllabus Common Room',
    subtitle: 'Academic Discussions',
    desc: 'Ask subject doubts, share project write-ups, and discuss exams or internships with peers across your campus.',
  },
  {
    icon: FileEdit,
    title: 'Personal Notes & Bookmarks',
    subtitle: 'Two-Panel Workspace',
    desc: 'Draft markdown notes with autosave, pin key revision sheets, and organize bookmarked files in one place.',
  },
  {
    icon: Users,
    title: 'Mentorship & Campus Events',
    subtitle: 'Alumni & Workshops',
    desc: 'Connect with alumni and industry mentors, and register for upcoming academic workshops, webinars, and tech talks.',
  },
];

const WORKFLOW = [
  {
    step: '01',
    title: 'Choose your subjects',
    desc: 'Select your course and semester to open dedicated workspaces for each subject.',
  },
  {
    step: '02',
    title: 'Study with previews & AI',
    desc: 'Open PDFs and Word documents directly in your browser alongside structured AI summaries.',
  },
  {
    step: '03',
    title: 'Practice & take notes',
    desc: 'Run timed multiple-choice quizzes with explanations and keep your own autosaved notes.',
  },
  {
    step: '04',
    title: 'Discuss in the Common Room',
    desc: 'Collaborate with classmates, follow mentors, and track your weekly study consistency.',
  },
];

// Realistic atmospheric sky layers (daylight clouds -> twilight horizon -> starry night sky)
const DAY_SKY_IMG =
  'https://images.unsplash.com/photo-1517483000871-1dbf64a6e1c6?auto=format&fit=crop&w=2000&q=80';
const CLOUD_LAYER_IMG =
  'https://images.unsplash.com/photo-1534088568595-a066f410bcda?auto=format&fit=crop&w=2000&q=80';
const NIGHT_SKY_IMG =
  'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=2000&q=80';

const Landing = () => {
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  const smoothProgress = useSpring(scrollYProgress, { stiffness: 65, damping: 22 });

  // Realistic sky crossfades & subtle vertical parallax
  const dayOpacity = useTransform(smoothProgress, [0, 0.35, 0.6], [0.22, 0.55, 0]);
  const cloudOpacity = useTransform(smoothProgress, [0.2, 0.5, 0.8], [0, 0.65, 0.1]);
  const nightOpacity = useTransform(smoothProgress, [0.5, 0.8, 1], [0, 0.78, 0.95]);

  const dayY = useTransform(smoothProgress, [0, 1], ['0%', '-8%']);
  const cloudY = useTransform(smoothProgress, [0, 1], ['6%', '-12%']);
  const nightY = useTransform(smoothProgress, [0, 1], ['8%', '-6%']);

  const skyTint = useTransform(
    smoothProgress,
    [0, 0.35, 0.65, 1],
    ['#F7F9FC', '#CFE2FA', '#274472', '#090F1C']
  );

  const progressWidth = useTransform(smoothProgress, [0, 1], ['0%', '100%']);

  return (
    <motion.div
      ref={containerRef}
      style={{
        minHeight: '100vh',
        backgroundColor: skyTint,
        position: 'relative',
        overflowX: 'hidden',
        color: '#172033',
      }}
    >
      {/* Top Scroll Progress */}
      <motion.div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          height: 3,
          width: progressWidth,
          backgroundColor: '#2563EB',
          zIndex: 100,
        }}
      />

      {/* Realistic Atmospheric Sky Background Layers */}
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
        <motion.div
          style={{
            position: 'absolute',
            inset: '-10% 0',
            opacity: dayOpacity,
            y: dayY,
            backgroundImage: `url(${DAY_SKY_IMG})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        />
        <motion.div
          style={{
            position: 'absolute',
            inset: '-10% 0',
            opacity: cloudOpacity,
            y: cloudY,
            backgroundImage: `url(${CLOUD_LAYER_IMG})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        />
        <motion.div
          style={{
            position: 'absolute',
            inset: '-10% 0',
            opacity: nightOpacity,
            y: nightY,
            backgroundImage: `url(${NIGHT_SKY_IMG})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        />
        {/* Soft atmospheric readability veil */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(180deg, rgba(247,249,252,0.78) 0%, rgba(247,249,252,0.35) 35%, rgba(15,23,42,0.38) 100%)',
          }}
        />
      </div>

      {/* Navigation Bar */}
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 50,
          backgroundColor: 'rgba(255, 255, 255, 0.9)',
          backdropFilter: 'blur(12px)',
          borderBottom: '1px solid #E5EAF2',
        }}
      >
        <div
          style={{
            maxWidth: 1200,
            margin: '0 auto',
            padding: '0.85rem 1.5rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
          }}
        >
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', textDecoration: 'none' }}>
            <img src="/zyllabus_logo_transparent.png" alt="Zyllabus" style={{ width: 32, height: 32, objectFit: 'contain' }} />
            <div>
              <div style={{ fontFamily: 'var(--font-sans)', fontWeight: 800, fontSize: '1.1rem', color: '#14213D', lineHeight: 1.1 }}>
                Zyllabus
              </div>
              <div style={{ fontSize: '0.68rem', color: '#64748B', fontWeight: 600 }}>
                Learn Smarter. Go Further.
              </div>
            </div>
          </Link>

          <nav className="zy-hide-sm" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', fontSize: '0.875rem', fontWeight: 600, color: '#475569' }}>
            <a href="#features" style={{ textDecoration: 'none' }}>Platform</a>
            <a href="#workflow" style={{ textDecoration: 'none' }}>Workflow</a>
            <a href="#institutions" style={{ textDecoration: 'none' }}>Institutions</a>
            <Link to="/pricing" style={{ textDecoration: 'none' }}>Pricing</Link>
            <Link to="/documentation" style={{ textDecoration: 'none' }}>Docs</Link>
          </nav>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <Link to="/login" className="zy-btn zy-btn-secondary zy-btn-sm">
              Log In
            </Link>
            <Link to="/register" className="zy-btn zy-btn-primary zy-btn-sm">
              Get Started <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </header>

      <main style={{ position: 'relative', zIndex: 10 }}>
        {/* 1. Hero Section */}
        <section style={{ maxWidth: 1120, margin: '0 auto', padding: '5rem 1.5rem 4rem' }}>
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            style={{ maxWidth: 760, margin: '0 auto', textAlign: 'center' }}
          >
            <div
              style={{
                fontSize: '0.78rem',
                fontWeight: 700,
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                color: '#2563EB',
                marginBottom: '0.9rem',
              }}
            >
              Academic Learning &amp; Collaboration Platform
            </div>

            <h1
              style={{
                fontSize: 'clamp(2.3rem, 5.2vw, 3.85rem)',
                fontWeight: 800,
                color: '#14213D',
                lineHeight: 1.08,
                marginBottom: '1.15rem',
              }}
            >
              Learn Smarter. <span style={{ color: '#2563EB' }}>Go Further.</span>
            </h1>

            <p style={{ fontSize: '1.08rem', color: '#334155', maxWidth: 660, margin: '0 auto 2rem', lineHeight: 1.65 }}>
              Zyllabus helps college students access verified study materials, organize their subjects, practice concepts with AI-assisted tools, and collaborate in a dedicated academic community.
            </p>

            <div style={{ display: 'flex', justifyContent: 'center', gap: '0.8rem', flexWrap: 'wrap' }}>
              <Link to="/register" className="zy-btn zy-btn-primary" style={{ padding: '0.8rem 1.6rem', fontSize: '0.95rem' }}>
                Create Student Account <ArrowRight size={17} />
              </Link>
              <Link to="/login" className="zy-btn zy-btn-secondary" style={{ padding: '0.8rem 1.6rem', fontSize: '0.95rem' }}>
                Sign In
              </Link>
            </div>
          </motion.div>

          {/* Editorial Overview Strip */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.12 }}
            className="zy-card"
            style={{
              marginTop: '3.25rem',
              padding: '1.35rem 1.5rem',
              backgroundColor: 'rgba(255, 255, 255, 0.94)',
            }}
          >
            <div className="zy-grid-4" style={{ gap: '1.25rem' }}>
              {[
                { label: 'Resources', value: 'Verified Notes, PYQs & Manuals' },
                { label: 'Document Preview', value: 'PDF, Word & Slide Viewers' },
                { label: 'AI Tools', value: 'Summaries, Tables & Quizzes' },
                { label: 'Community', value: 'The Zyllabus Common Room' },
              ].map((item) => (
                <div key={item.label} style={{ borderLeft: '2px solid #2563EB', paddingLeft: '0.85rem' }}>
                  <div style={{ fontSize: '0.74rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em', color: '#64748B' }}>
                    {item.label}
                  </div>
                  <div style={{ fontSize: '0.92rem', fontWeight: 700, color: '#14213D', marginTop: '0.2rem' }}>
                    {item.value}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </section>

        {/* 2. Platform Capabilities */}
        <section id="features" style={{ maxWidth: 1120, margin: '0 auto', padding: '4rem 1.5rem' }}>
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            style={{ maxWidth: 640, marginBottom: '2.25rem' }}
          >
            <div style={{ fontSize: '0.76rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#2563EB', marginBottom: '0.45rem' }}>
              Platform Modules
            </div>
            <h2 style={{ fontSize: 'clamp(1.7rem, 3.2vw, 2.35rem)', fontWeight: 800, color: '#14213D', marginBottom: '0.5rem' }}>
              Built for everyday college study
            </h2>
            <p style={{ color: '#334155', margin: 0 }}>
              Every module is organized around real coursework—from lecture notes and lab manuals to exam practice and peer mentorship.
            </p>
          </motion.div>

          <div className="zy-grid-3">
            {MODULES.map((mod, idx) => {
              const Icon = mod.icon;
              return (
                <motion.div
                  key={mod.title}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ delay: idx * 0.04 }}
                  className="zy-card"
                  style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.94)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.65rem',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div
                      style={{
                        width: 38,
                        height: 38,
                        borderRadius: '10px',
                        backgroundColor: '#EEF4FF',
                        color: '#2563EB',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <Icon size={18} />
                    </div>
                    <div>
                      <h3 style={{ margin: 0, fontSize: '1.02rem', color: '#172033' }}>{mod.title}</h3>
                      <div style={{ fontSize: '0.74rem', color: '#64748B', fontWeight: 600 }}>{mod.subtitle}</div>
                    </div>
                  </div>
                  <p style={{ margin: 0, fontSize: '0.875rem', color: '#475569', lineHeight: 1.6 }}>{mod.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* 3. Workflow (Ascending through the clouds) */}
        <section id="workflow" style={{ maxWidth: 1120, margin: '0 auto', padding: '4.5rem 1.5rem' }}>
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            style={{ maxWidth: 640, marginBottom: '2.25rem' }}
          >
            <div style={{ fontSize: '0.76rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#14213D', marginBottom: '0.45rem' }}>
              How It Works
            </div>
            <h2 style={{ fontSize: 'clamp(1.7rem, 3.2vw, 2.35rem)', fontWeight: 800, color: '#0F172A', marginBottom: '0.5rem' }}>
              A clear path from syllabus to mastery
            </h2>
          </motion.div>

          <div className="zy-grid-4">
            {WORKFLOW.map((item, idx) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ delay: idx * 0.06 }}
                className="zy-card"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.94)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.5rem',
                }}
              >
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', fontWeight: 700, color: '#2563EB' }}>
                  {item.step}
                </span>
                <h3 style={{ margin: 0, color: '#172033' }}>{item.title}</h3>
                <p style={{ margin: 0, fontSize: '0.86rem', color: '#475569' }}>{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* 4. Students & Institutions */}
        <section id="institutions" style={{ maxWidth: 1120, margin: '0 auto', padding: '4.5rem 1.5rem' }}>
          <div className="zy-grid-2">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              className="zy-card"
              style={{ backgroundColor: 'rgba(255, 255, 255, 0.95)', padding: '2rem' }}
            >
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.78rem', fontWeight: 700, color: '#10B981', marginBottom: '0.65rem' }}>
                <TrendingUp size={14} /> FOR STUDENTS
              </div>
              <h3 style={{ fontSize: '1.3rem', color: '#14213D', marginBottom: '0.85rem' }}>
                Organized study without the clutter
              </h3>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.65rem', color: '#475569', fontSize: '0.9rem' }}>
                {[
                  'Global Ctrl + K search across subjects, files, and discussions',
                  'AI-generated assignment solutions, comparison tables, and video lecture links',
                  'Timed multiple-choice practice quizzes with detailed answer explanations',
                  'Two-panel personal Notes editor with subject organization and autosave',
                ].map((pt) => (
                  <li key={pt} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.55rem' }}>
                    <CheckCircle2 size={16} color="#10B981" style={{ flexShrink: 0, marginTop: 3 }} />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              className="zy-card"
              style={{ backgroundColor: 'rgba(255, 255, 255, 0.95)', padding: '2rem' }}
            >
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.78rem', fontWeight: 700, color: '#2563EB', marginBottom: '0.65rem' }}>
                <ShieldCheck size={14} /> FOR INSTITUTIONS &amp; ADMINS
              </div>
              <h3 style={{ fontSize: '1.3rem', color: '#14213D', marginBottom: '0.85rem' }}>
                Dedicated moderation and governance
              </h3>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.65rem', color: '#475569', fontSize: '0.9rem' }}>
                {[
                  'Separate Admin Console with role-based access control',
                  'Pending upload review queue with inline preview and bulk approval',
                  'Common Room moderation (pin, lock, remove) and audit logging',
                  'Multi-tenant institution branding, user matrix, and subject registry',
                ].map((pt) => (
                  <li key={pt} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.55rem' }}>
                    <CheckCircle2 size={16} color="#2563EB" style={{ flexShrink: 0, marginTop: 3 }} />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>
        </section>

        {/* 5. Night Sky Final CTA */}
        <section style={{ maxWidth: 920, margin: '0 auto', padding: '5rem 1.5rem 6rem', textAlign: 'center' }}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            style={{
              padding: '3rem 2rem',
              borderRadius: '16px',
              background: 'rgba(15, 23, 42, 0.72)',
              border: '1px solid rgba(255, 255, 255, 0.16)',
              backdropFilter: 'blur(10px)',
              color: '#FFFFFF',
            }}
          >
            <h2 style={{ color: '#FFFFFF', fontSize: 'clamp(1.8rem, 4vw, 2.6rem)', fontWeight: 800, marginBottom: '0.75rem' }}>
              Ready to go further this semester?
            </h2>
            <p style={{ color: 'rgba(255,255,255,0.82)', maxWidth: 540, margin: '0 auto 1.75rem', fontSize: '0.98rem' }}>
              Sign up for free to explore your subject workspaces, verified notes, practice quizzes, and The Zyllabus Common Room.
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '0.85rem', flexWrap: 'wrap' }}>
              <Link to="/register" className="zy-btn" style={{ backgroundColor: '#FFFFFF', color: '#14213D', padding: '0.8rem 1.7rem' }}>
                Create Free Account <ArrowRight size={16} />
              </Link>
              <Link
                to="/login"
                className="zy-btn"
                style={{
                  backgroundColor: 'transparent',
                  color: '#FFFFFF',
                  borderColor: 'rgba(255,255,255,0.3)',
                  padding: '0.8rem 1.7rem',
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
          borderTop: '1px solid rgba(255,255,255,0.14)',
          padding: '2rem 1.5rem',
          color: 'rgba(255,255,255,0.78)',
        }}
      >
        <div
          style={{
            maxWidth: 1120,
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
