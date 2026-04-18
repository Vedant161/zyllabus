import React, { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform, AnimatePresence, useSpring } from 'framer-motion';
import { 
  ArrowRight, BrainCircuit, Play, Users, ShieldCheck, Zap, Star, Globe, 
  Cpu, ChevronRight, CheckCircle2, MessageSquare, Quote, Sparkles, 
  BookOpen, FileText, Share2, Layers
} from 'lucide-react';

const Landing = () => {
  const { scrollYProgress } = useScroll();
  const y1 = useTransform(scrollYProgress, [0, 1], [0, -200]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.3], [1, 0]);
  const [isVideoLoaded, setIsVideoLoaded] = useState(false);

  return (
    <div className="landing-page" style={{ 
      minHeight: '100vh', 
      background: '#020205', 
      color: '#ffffff', 
      fontFamily: '"Outfit", sans-serif',
      overflowX: 'hidden'
    }}>
      
      {/* Background Video Layer */}
      <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        zIndex: 0,
        overflow: 'hidden',
        pointerEvents: 'none',
        opacity: isVideoLoaded ? 0.4 : 0
      }}>
        <video 
          autoPlay 
          muted 
          loop 
          playsInline 
          onLoadedData={() => setIsVideoLoaded(true)}
          style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(30px)' }}
        >
          <source src="https://assets.mixkit.co/videos/preview/mixkit-stars-in-the-night-sky-4008-large.mp4" type="video/mp4" />
        </video>
        <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', background: 'radial-gradient(circle, transparent 20%, #020205 80%)' }}></div>
      </div>

      {/* Persistent Navigation */}
      <nav className="navbar-landing">
        <div className="nav-container">
          <Link to="/" style={{ display: 'flex', alignItems: 'center' }}>
            <img src="/zyllabus_logo_transparent.png" alt="Zyllabus" className="nav-logo" />
          </Link>
          <div className="nav-links desktop-only">
            <span>Features</span>
            <span>Ecosystem</span>
            <span>Security</span>
          </div>
          <div className="nav-actions">
            <Link to="/login" className="nav-link-btn">Sign In</Link>
            <Link to="/register" className="nav-action-btn">Launch Registry</Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <header className="hero-section">
        <motion.div 
          style={{ y: y1, opacity: heroOpacity }}
          className="hero-container"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, ease: "easeOut" }}
        >
          <div className="hero-badge">
            <Zap size={14} fill="currentColor" /> <span>Unified Neural Registry</span>
          </div>

          <h1 className="hero-title">
            Academic Insights <br />
            <span className="hero-gradient">At Speed.</span>
          </h1>

          <p className="hero-desc">
            The multi-tenant collaborative hub for modern scholars. Synchronize institutional knowledge with AI-driven summaries and peer-verified repositories.
          </p>

          <div className="hero-btns">
            <Link to="/register" className="hero-btn-primary">
              Initialize Account <ChevronRight size={20} />
            </Link>
            <Link to="/login" className="hero-btn-secondary">
              Access Hub
            </Link>
          </div>
        </motion.div>
      </header>

      <style>{`
        .navbar-landing {
          position: fixed;
          top: 0;
          width: 100%;
          z-index: 1000;
          backdrop-filter: blur(20px);
          background: rgba(2, 2, 5, 0.7);
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
        }
        .nav-container {
          max-width: 1400px;
          margin: 0 auto;
          display: flex;
          justify-content: space-between;
          alignItems: center;
          padding: 1.25rem 2rem;
        }
        .nav-logo {
          height: 48px;
          transition: transform 0.3s;
        }
        .nav-logo:hover { transform: scale(1.05); }
        
        .nav-links {
          display: flex;
          gap: 2.5rem;
          color: #a1a1aa;
          font-size: 0.9rem;
          font-weight: 500;
        }
        .nav-links span { cursor: pointer; transition: color 0.3s; }
        .nav-links span:hover { color: #fff; }

        .nav-actions { display: flex; align-items: center; gap: 1.5rem; }
        .nav-link-btn { color: #fff; text-decoration: none; font-size: 0.9rem; font-weight: 600; }
        .nav-action-btn { 
          background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
          color: #fff;
          padding: 0.75rem 1.75rem;
          border-radius: 12px;
          text-decoration: none;
          font-weight: 700;
          font-size: 0.85rem;
          box-shadow: 0 10px 25px rgba(59, 130, 246, 0.2);
          transition: all 0.3s;
        }
        .nav-action-btn:hover { transform: translateY(-2px); box-shadow: 0 15px 35px rgba(59, 130, 246, 0.4); }

        .hero-section {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          text-align: center;
          padding: 8rem 5% 4rem;
          position: relative;
          z-index: 1;
        }
        .hero-container { max-width: 1000px; }
        .hero-badge {
          display: inline-flex;
          align-items: center;
          gap: 0.6rem;
          background: rgba(59, 130, 246, 0.1);
          color: #60a5fa;
          padding: 0.6rem 1.5rem;
          border-radius: 100px;
          font-size: 0.8rem;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 1px;
          margin-bottom: 2.5rem;
          border: 1px solid rgba(59, 130, 246, 0.2);
        }
        .hero-title {
          font-size: clamp(3rem, 10vw, 7rem);
          font-weight: 950;
          line-height: 0.95;
          letter-spacing: -0.05em;
          margin-bottom: 2rem;
        }
        .hero-gradient {
          background: linear-gradient(to right, #fff, #60a5fa, #3b82f6);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        .hero-desc {
          font-size: clamp(1.1rem, 2vw, 1.35rem);
          color: #94a3b8;
          max-width: 750px;
          margin: 0 auto 3.5rem;
          line-height: 1.6;
        }
        .hero-btns { display: flex; gap: 1.5rem; justify-content: center; flex-wrap: wrap; }
        .hero-btn-primary { 
          background: #fff; color: #000; padding: 1.25rem 2.5rem; border-radius: 18px; 
          text-decoration: none; font-weight: 800; display: flex; align-items: center; gap: 0.75rem; 
          transition: 0.3s;
        }
        .hero-btn-primary:hover { transform: translateY(-3px); box-shadow: 0 20px 40px rgba(255,255,255,0.1); }
        .hero-btn-secondary { 
          background: rgba(255,255,255,0.05); color: #fff; padding: 1.25rem 2.5rem; border-radius: 18px; 
          text-decoration: none; font-weight: 700; border: 1px solid rgba(255,255,255,0.1); 
          transition: 0.3s;
        }
        .hero-btn-secondary:hover { background: rgba(255,255,255,0.1); }

        @media (max-width: 768px) {
          .nav-container { padding: 1rem 1.5rem; }
          .nav-logo { height: 38px; }
          .nav-actions { gap: 1rem; }
          .nav-action-btn { padding: 0.6rem 1.2rem; }
          .hero-section { padding-top: 6rem; }
        }
      `}</style>

      {/* --- ENHANCED SECTIONS START HERE --- */}

      {/* Enhanced How it Works Section */}
      <section style={{ padding: '10rem 5%', position: 'relative', zIndex: 10 }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '8rem' }}>
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              style={{ color: '#3b82f6', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '2px', fontSize: '0.9rem', marginBottom: '1rem' }}
            >
              The Workflow
            </motion.div>
            <motion.h2 
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              style={{ fontSize: 'clamp(2.5rem, 5vw, 4rem)', fontWeight: '800', letterSpacing: '-0.03em' }}
            >
              Note-taking, <span style={{ color: '#3b82f6' }}>evolved.</span>
            </motion.h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2px', background: 'rgba(255,255,255,0.05)', borderRadius: '40px', overflow: 'hidden', padding: '1px' }}>
            <StepItem 
              num="01"
              icon={<FileText size={24} />}
              title="Upload Drafts"
              desc="Drop your PDFs, images, or raw text. Zyllabus handles the ingestion instantly."
            />
            <StepItem 
              num="02"
              icon={<BrainCircuit size={24} />}
              title="AI Synthesis"
              desc="Our Llama-3 neurons scan for core concepts, key terms, and summaries."
            />
            <StepItem 
              num="03"
              icon={<Share2 size={24} />}
              title="Peer Sync"
              desc="Automatically share with verified batchmates to cross-verify knowledge."
            />
            <StepItem 
              num="04"
              icon={<Sparkles size={24} />}
              title="Exam Ready"
              desc="Review personalized YouTube tutorials and summaries. You're set for the A+."
            />
          </div>
        </div>
      </section>

      {/* Enhanced Video Demo with Floating "Tech" Elements */}
      <section style={{ padding: '5rem 5% 15rem', position: 'relative', zIndex: 5 }}>
        <div style={{ maxWidth: '1300px', margin: '0 auto', position: 'relative' }}>
          
          {/* Floating UI Badges for Demo */}
          <motion.div 
            animate={{ y: [0, -15, 0] }} 
            transition={{ duration: 4, repeat: Infinity }}
            style={{ position: 'absolute', top: '-20px', right: '5%', zIndex: 10, background: 'rgba(59, 130, 246, 0.9)', color: '#fff', padding: '0.75rem 1.5rem', borderRadius: '100px', fontSize: '0.8rem', fontWeight: '700', boxShadow: '0 0 30px rgba(59, 130, 246, 0.5)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
          >
            <BrainCircuit size={14} /> AI Processing Active
          </motion.div>
          
          <motion.div 
            animate={{ y: [0, 15, 0] }} 
            transition={{ duration: 5, repeat: Infinity }}
            style={{ position: 'absolute', bottom: '40px', left: '-20px', zIndex: 10, background: 'rgba(255, 255, 255, 0.1)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', padding: '1rem', borderRadius: '20px', fontSize: '0.8rem', width: '200px' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
              <div style={{ width: '8px', height: '8px', background: '#10b981', borderRadius: '50%' }}></div>
              <span style={{ fontWeight: '700' }}>Live Network</span>
            </div>
            <p style={{ opacity: 0.7, margin: 0, fontSize: '0.75rem' }}>2.4k students currently reviewing Unit 3: OS Design.</p>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1, ease: "easeOut" }}
            style={{ 
              position: 'relative',
              padding: '0.75rem',
              background: 'rgba(255, 255, 255, 0.03)',
              borderRadius: '44px',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              boxShadow: '0 80px 150px -50px rgba(0, 0, 0, 0.8), 0 0 60px rgba(59, 130, 246, 0.05)'
            }}
          >
            <div style={{ 
              position: 'relative', 
              width: '100%', 
              paddingTop: '50%', // Slightly flatter for ultra-wide look
              overflow: 'hidden', 
              borderRadius: '36px',
              background: '#000'
            }}>
              <video 
                autoPlay 
                muted 
                loop 
                playsInline 
                style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'cover' }}
              >
                <source src="https://assets.mixkit.co/videos/preview/mixkit-digital-circuit-moving-in-blue-4481-large.mp4" type="video/mp4" />
              </video>
              
              <div style={{ 
                position: 'absolute', 
                top: 0, 
                left: 0, 
                width: '100%', 
                height: '100%', 
                background: 'linear-gradient(to top, rgba(2, 2, 5, 0.9), transparent 50%)',
                display: 'flex',
                alignItems: 'flex-end',
                padding: '4rem'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', width: '100%' }}>
                  <div style={{ maxWidth: '600px' }}>
                    <h3 style={{ fontSize: '2rem', fontWeight: '800', marginBottom: '0.75rem', letterSpacing: '-0.02em' }}>Intelligence at Scale.</h3>
                    <p style={{ color: '#94a3b8', fontSize: '1.1rem', lineHeight: '1.6' }}>The first platform that doesn't just store files, but understands them. Zyllabus maps your curriculum to the world's best resources.</p>
                  </div>
                  <motion.div 
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    style={{ background: '#ffffff', color: '#000', padding: '1rem 2rem', borderRadius: '16px', fontWeight: '800', fontSize: '1rem', cursor: 'pointer', boxShadow: '0 20px 40px rgba(255,255,255,0.2)' }}
                  >
                    Start Experience
                  </motion.div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Enhanced Testimonials Section */}
      <section style={{ padding: '10rem 5%', background: '#050508' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '6rem' }}>
            <h2 style={{ fontSize: '3rem', fontWeight: '800', letterSpacing: '-0.03em' }}>Voices of the <span style={{ color: '#3b82f6' }}>Success.</span></h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '2rem' }}>
            <TestimonialCard 
              text="Zyllabus transformed how I study for my CS exams. The AI summaries save me hours of manual note-making."
              author="Aman Sharma"
              role="B.Tech CS Student"
            />
            <TestimonialCard 
              text="The YouTube integration is a game-changer. I don't have to search for tutorials anymore; they find me."
              author="Priya Patel"
              role="Electronics Final Year"
            />
            <TestimonialCard 
              text="Finally a secure way to share notes with my batch without spamming WhatsApp groups. Verified and clean."
              author="Rohan Gupta"
              role="MBA Batch 2025"
            />
          </div>
        </div>
      </section>

      {/* Enhanced Performance Section (Metrics 2.0) */}
      <section style={{ padding: '10rem 5%', position: 'relative' }}>
        <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: '100%', height: '1px', background: 'linear-gradient(90deg, transparent, rgba(59, 130, 246, 0.3), transparent)', zIndex: 0 }}></div>
        
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '5rem', position: 'relative', zIndex: 1 }}>
          <MetricBlock label="Insights Generated" value="84k+" delay={0.1} />
          <MetricBlock label="Active Scholars" value="2.5k+" delay={0.2} />
          <MetricBlock label="Hours Saved" value="120k+" delay={0.3} />
          <MetricBlock label="Video Tutorials" value="1.2M+" delay={0.4} />
        </div>
      </section>

      {/* Enhanced World-Class Footer */}
      <footer style={{ padding: '10rem 5% 5rem', borderTop: '1px solid rgba(255,255,255,0.05)', background: '#020205' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '6rem' }}>
          <div style={{ gridColumn: 'span 2' }}>
            <img src="/zyllabus_logo_transparent.png" alt="Zyllabus" style={{ height: '100px', marginBottom: '1rem' }} />
            <p style={{ color: '#71717a', lineHeight: '1.8', fontSize: '1.1rem', maxWidth: '400px' }}>
              Redefining the academic lifecycle with artificial intelligence and verified community insights. Join the movement.
            </p>
            <div style={{ display: 'flex', gap: '1.5rem', marginTop: '2.5rem' }}>
              <SocialIcon icon={<Globe size={20} />} />
              <SocialIcon icon={<Users size={20} />} />
              <SocialIcon icon={<ShieldCheck size={20} />} />
            </div>
          </div>
          <div>
            <h4 style={{ color: '#ffffff', fontWeight: '700', marginBottom: '2rem', fontSize: '1.1rem' }}>Platform</h4>
            <ul style={{ listStyle: 'none', padding: 0, display: 'grid', gap: '1rem' }}>
              <li><FooterLink>AI Summary Engine</FooterLink></li>
              <li><FooterLink>Global File Search</FooterLink></li>
              <li><FooterLink>Peer Networking</FooterLink></li>
              <li><FooterLink>Security Standards</FooterLink></li>
            </ul>
          </div>
          <div>
            <h4 style={{ color: '#ffffff', fontWeight: '700', marginBottom: '2rem', fontSize: '1.1rem' }}>Resources</h4>
            <ul style={{ listStyle: 'none', padding: 0, display: 'grid', gap: '1rem' }}>
              <li><FooterLink to="/documentation">Documentation</FooterLink></li>
              <li><FooterLink to="/privacy">Privacy Policy</FooterLink></li>
              <li><FooterLink to="/terms">Terms of Service</FooterLink></li>
              <li><FooterLink to="/support">Support Desk</FooterLink></li>
            </ul>
          </div>
        </div>
        <div style={{ maxWidth: '1200px', margin: '8rem auto 0', paddingTop: '3rem', borderTop: '1px solid rgba(255,255,255,0.03)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '2rem' }}>
          <div style={{ color: '#3f3f46', fontSize: '0.9rem', fontWeight: '500' }}>
            © {new Date().getFullYear()} Zyllabus Global. Built for the future of learning.
          </div>
          <div style={{ display: 'flex', gap: '2rem', color: '#3f3f46', fontSize: '0.9rem' }}>
             <span>Designed in Silicon Valley Aesthetic</span>
             <span>Powered by Groq Intelligence</span>
          </div>
        </div>
      </footer>

      <style>{`
        .btn-hover-effect:hover {
          transform: translateY(-5px);
          box-shadow: 0 20px 40px rgba(255,255,255,0.15);
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(59, 130, 246, 0.2);
          border-radius: 10px;
        }
      `}</style>
    </div>
  );
};

const StepItem = ({ num, icon, title, desc }) => (
  <motion.div 
    whileHover={{ background: 'rgba(255,255,255,0.02)' }}
    style={{ padding: '4rem 3rem', background: '#08080c', transition: 'all 0.3s ease', cursor: 'default' }}
  >
    <div style={{ fontSize: '0.8rem', fontWeight: '900', color: '#3b82f6', marginBottom: '1.5rem', opacity: 0.5 }}>{num}</div>
    <div style={{ color: '#3b82f6', marginBottom: '1.5rem' }}>{icon}</div>
    <h3 style={{ fontSize: '1.5rem', fontWeight: '800', marginBottom: '1rem' }}>{title}</h3>
    <p style={{ color: '#71717a', lineHeight: '1.7', fontSize: '0.95rem' }}>{desc}</p>
  </motion.div>
);

const TestimonialCard = ({ text, author, role }) => (
  <motion.div 
    whileHover={{ y: -10 }}
    style={{ padding: '3rem', background: 'rgba(255,255,255,0.02)', borderRadius: '32px', border: '1px solid rgba(255,255,255,0.05)', position: 'relative' }}
  >
    <Quote size={40} style={{ position: 'absolute', top: '2rem', right: '2rem', opacity: 0.1, color: '#3b82f6' }} />
    <p style={{ fontSize: '1.1rem', lineHeight: '1.8', color: '#d1d1d6', marginBottom: '2.5rem', fontStyle: 'italic' }}>"{text}"</p>
    <div>
      <h4 style={{ fontSize: '1rem', fontWeight: '700', marginBottom: '0.25rem' }}>{author}</h4>
      <p style={{ color: '#71717a', fontSize: '0.85rem', margin: 0 }}>{role}</p>
    </div>
  </motion.div>
);

const MetricBlock = ({ label, value, delay }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.9 }}
    whileInView={{ opacity: 1, scale: 1 }}
    viewport={{ once: true }}
    transition={{ delay, duration: 0.5 }}
    style={{ textAlign: 'center' }}
  >
    <div style={{ fontSize: '3.5rem', fontWeight: '900', color: '#ffffff', letterSpacing: '-0.05em', marginBottom: '0.5rem' }}>{value}</div>
    <div style={{ color: '#3b82f6', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1px', fontSize: '0.75rem' }}>{label}</div>
  </motion.div>
);

const FooterLink = ({ children, to = "/" }) => (
  <Link to={to} style={{ color: '#71717a', textDecoration: 'none', transition: 'color 0.3s ease', fontSize: '1rem' }} onMouseEnter={(e) => e.target.style.color = '#3b82f6'} onMouseLeave={(e) => e.target.style.color = '#71717a'}>
    {children}
  </Link>
);

const SocialIcon = ({ icon }) => (
  <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'all 0.3s ease' }} onMouseEnter={(e) => { e.currentTarget.style.background = '#3b82f6'; e.currentTarget.style.color = '#fff'; }} onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.03)'; e.currentTarget.style.color = 'inherit'; }}>
    {icon}
  </div>
);

export default Landing;
