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

      {/* Header & Hero Section (EXCLUDED FROM ENHANCEMENT AS PER REQUEST) */}
      {/* Header & Hero Section */}
      <nav style={{ 
        padding: '1rem 5%', 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        position: 'fixed', 
        top: 0, 
        width: '100%', 
        zIndex: 1000, 
        backdropFilter: 'blur(25px) saturate(180%)', 
        background: 'rgba(2, 2, 5, 0.7)', 
        borderBottom: '1px solid rgba(255, 255, 255, 0.08)' 
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
          <Link to="/" style={{ display: 'flex', alignItems: 'center' }}>
            <img src="/zyllabus_logo_transparent.png" alt="Zyllabus" style={{ height: 'clamp(32px, 5vw, 54px)' }} />
          </Link>
          <div className="desktop-only" style={{ display: 'flex', gap: '2rem', fontSize: '0.9rem', color: '#a1a1aa', fontWeight: '500' }}>
            <span style={{ cursor: 'pointer' }}>Features</span>
            <span style={{ cursor: 'pointer' }}>For Students</span>
            <span style={{ cursor: 'pointer' }}>About</span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <Link to="/login" style={{ color: '#ffffff', textDecoration: 'none', fontWeight: '600', fontSize: '0.9rem' }}>Login</Link>
          <Link to="/register" style={{ 
            background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)', 
            color: '#ffffff', 
            padding: '0.6rem 1.25rem', 
            borderRadius: '10px', 
            textDecoration: 'none',
            fontWeight: '600',
            fontSize: '0.85rem',
            boxShadow: '0 10px 20px rgba(59, 130, 246, 0.3)'
          }}>Join Now</Link>
        </div>
      </nav>

      <header style={{ 
        minHeight: '100vh', 
        display: 'flex', 
        flexDirection: 'column', 
        alignItems: 'center', 
        justifyContent: 'center', 
        position: 'relative',
        zIndex: 1,
        textAlign: 'center',
        padding: 'clamp(80px, 15vh, 120px) 5% 4rem'
      }}>
        <motion.div 
          style={{ y: y1, opacity: heroOpacity }}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
        >
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            background: 'rgba(59, 130, 246, 0.1)',
            border: '1px solid rgba(59, 130, 246, 0.2)',
            padding: '0.5rem 1.25rem',
            borderRadius: '100px',
            fontSize: '0.75rem',
            fontWeight: '700',
            color: '#60a5fa',
            marginBottom: '2rem',
            letterSpacing: '0.5px',
            textTransform: 'uppercase'
          }}>
            <Zap size={14} fill="#60a5fa" /> <span>Next-Gen Academic Engine</span>
          </div>

          <h1 style={{ 
            fontSize: 'clamp(2.5rem, 10vw, 7.5rem)', 
            fontWeight: '900', 
            lineHeight: '1', 
            letterSpacing: '-0.05em',
            marginBottom: '1.5rem',
            paddingBottom: '0.5rem'
          }}>
            Your Degree <br />
            <span style={{ 
              background: 'linear-gradient(to right, #ffffff, #60a5fa, #3b82f6)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              filter: 'drop-shadow(0 0 20px rgba(59, 130, 246, 0.3))'
            }}>Reimagined.</span>
          </h1>

          <p style={{ 
            fontSize: 'clamp(1rem, 2.5vw, 1.3rem)', 
            color: '#94a3b8', 
            maxWidth: '800px', 
            margin: '0 auto 3rem',
            lineHeight: '1.6',
            fontWeight: '400'
          }}>
            From fragmented notes to unified intelligence. Zyllabus uses neural processing to optimize your study flow and automate insights.
          </p>

          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/register" style={{ 
              background: '#ffffff', 
              color: '#000000', 
              padding: '1rem 2.5rem', 
              borderRadius: '14px', 
              textDecoration: 'none',
              fontWeight: '700',
              fontSize: '1.05rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              transition: 'all 0.3s ease',
              width: 'clamp(200px, 100%, 300px)'
            }} className="btn-hover-effect">
              Get Started Free <ChevronRight size={20} />
            </Link>
            <Link to="/login" style={{ 
              background: 'rgba(255,255,255,0.05)', 
              color: '#ffffff', 
              padding: '1rem 2.5rem', 
              borderRadius: '14px', 
              textDecoration: 'none',
              fontWeight: '600',
              fontSize: '1.05rem',
              border: '1px solid rgba(255,255,255,0.1)',
              backdropFilter: 'blur(10px)',
              width: 'clamp(200px, 100%, 300px)'
            }}>
              View Platform
            </Link>
          </div>
        </motion.div>
      </header>

      {/* --- ENHANCED SECTIONS START HERE --- */}

      {/* Enhanced How it Works Section */}
      <section style={{ padding: 'clamp(4rem, 10vw, 10rem) 5%', position: 'relative', zIndex: 10 }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 'clamp(3rem, 8vw, 8rem)' }}>
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              style={{ color: '#3b82f6', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '2px', fontSize: '0.8rem', marginBottom: '1rem' }}
            >
              The Workflow
            </motion.div>
            <motion.h2 
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              style={{ fontSize: 'clamp(2rem, 5vw, 4rem)', fontWeight: '800', letterSpacing: '-0.03em' }}
            >
              Note-taking, <span style={{ color: '#3b82f6' }}>evolved.</span>
            </motion.h2>
          </div>

          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
            gap: '2px', 
            background: 'rgba(255,255,255,0.05)', 
            borderRadius: 'clamp(20px, 4vw, 40px)', 
            overflow: 'hidden', 
            padding: '1px' 
          }}>
            <StepItem 
              num="01"
              icon={<FileText size={24} />}
              title="Upload Drafts"
              desc="Drop your PDFs or images. Zyllabus handles ingestion instantly."
            />
            <StepItem 
              num="02"
              icon={<BrainCircuit size={24} />}
              title="AI Synthesis"
              desc="Our Llama-3 neurons scan for core concepts and summaries."
            />
            <StepItem 
              num="03"
              icon={<Share2 size={24} />}
              title="Peer Sync"
              desc="Automatically share with verified batchmates to cross-verify."
            />
            <StepItem 
              num="04"
              icon={<Sparkles size={24} />}
              title="Exam Ready"
              desc="Review personalized summaries and tutorials. You're set."
            />
          </div>
        </div>
      </section>

      {/* Enhanced Video Demo */}
      <section style={{ padding: '2rem 5% clamp(4rem, 15vw, 15rem)', position: 'relative', zIndex: 5 }}>
        <div style={{ maxWidth: '1300px', margin: '0 auto', position: 'relative' }}>
          
          {/* Floating UI Badges - Hidden on very small screens */}
          <div className="desktop-only">
            <motion.div 
              animate={{ y: [0, -15, 0] }} 
              transition={{ duration: 4, repeat: Infinity }}
              style={{ position: 'absolute', top: '-20px', right: '5%', zIndex: 10, background: 'rgba(59, 130, 246, 0.9)', color: '#fff', padding: '0.75rem 1.5rem', borderRadius: '100px', fontSize: '0.8rem', fontWeight: '700', boxShadow: '0 0 30px rgba(59, 130, 246, 0.5)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
            >
              <BrainCircuit size={14} /> AI Processing Active
            </motion.div>
          </div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1, ease: "easeOut" }}
            style={{ 
              position: 'relative',
              padding: 'clamp(0.4rem, 1vw, 0.75rem)',
              background: 'rgba(255, 255, 255, 0.03)',
              borderRadius: 'clamp(20px, 4.5vw, 44px)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              boxShadow: '0 80px 150px -50px rgba(0, 0, 0, 0.8), 0 0 60px rgba(59, 130, 246, 0.05)'
            }}
          >
            <div style={{ 
              position: 'relative', 
              width: '100%', 
              paddingTop: 'clamp(50%, 56.25%, 60%)',
              overflow: 'hidden', 
              borderRadius: 'clamp(16px, 3.5vw, 36px)',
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
                background: 'linear-gradient(to top, rgba(2, 2, 5, 0.9), transparent 60%)',
                display: 'flex',
                alignItems: 'flex-end',
                padding: 'clamp(1.5rem, 5vw, 4rem)'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', width: '100%', flexWrap: 'wrap', gap: '2rem' }}>
                  <div style={{ maxWidth: '600px' }}>
                    <h3 style={{ fontSize: 'clamp(1.25rem, 4vw, 2rem)', fontWeight: '800', marginBottom: '0.75rem', letterSpacing: '-0.02em' }}>Intelligence at Scale.</h3>
                    <p style={{ color: '#94a3b8', fontSize: 'clamp(0.9rem, 2vw, 1.1rem)', lineHeight: '1.6' }}>The first platform that understands your files. Zyllabus maps your curriculum to the world's best resources.</p>
                  </div>
                  <motion.div 
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    style={{ background: '#ffffff', color: '#000', padding: '0.8rem 1.5rem', borderRadius: '12px', fontWeight: '800', fontSize: '0.9rem', cursor: 'pointer', boxShadow: '0 20px 40px rgba(255,255,255,0.2)' }}
                  >
                    Explore Now
                  </motion.div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Enhanced Testimonials Section */}
      <section style={{ padding: 'clamp(4rem, 10vw, 10rem) 5%', background: '#050508' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
            <h2 style={{ fontSize: 'clamp(2rem, 5vw, 3rem)', fontWeight: '800', letterSpacing: '-0.03em' }}>Voices of <span style={{ color: '#3b82f6' }}>Success.</span></h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
            <TestimonialCard 
              text="Zyllabus transformed how I study. The AI summaries save me hours of manual note-making."
              author="Aman Sharma"
              role="B.Tech CS Student"
            />
            <TestimonialCard 
              text="The YouTube integration is a game-changer. I don't have to search for tutorials anymore."
              author="Priya Patel"
              role="Electronics Final Year"
            />
            <TestimonialCard 
              text="Finally a secure way to share notes with my batch without spamming group chats."
              author="Rohan Gupta"
              role="MBA Batch 2025"
            />
          </div>
        </div>
      </section>

      {/* Metrics Section */}
      <section style={{ padding: 'clamp(4rem, 10vw, 10rem) 5%', position: 'relative' }}>
        <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: '100%', height: '1px', background: 'linear-gradient(90deg, transparent, rgba(59, 130, 246, 0.3), transparent)', zIndex: 0 }}></div>
        
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '3rem', position: 'relative', zIndex: 1 }}>
          <MetricBlock label="Insights Generated" value="84k+" delay={0.1} />
          <MetricBlock label="Active Scholars" value="2.5k+" delay={0.2} />
          <MetricBlock label="Hours Saved" value="120k+" delay={0.3} />
          <MetricBlock label="Video Tutorials" value="1.2M+" delay={0.4} />
        </div>
      </section>

      {/* Footer */}
      <footer style={{ padding: 'clamp(4rem, 10vw, 10rem) 5% 3rem', borderTop: '1px solid rgba(255,255,255,0.05)', background: '#020205' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '4rem' }}>
          <div style={{ gridColumn: 'span 2' }}>
            <img src="/zyllabus_logo_transparent.png" alt="Zyllabus" style={{ height: '80px', marginBottom: '1rem' }} />
            <p style={{ color: '#71717a', lineHeight: '1.7', fontSize: '1rem', maxWidth: '400px' }}>
              Redefining the academic lifecycle with AI and verified community insights. Join the movement.
            </p>
          </div>
          <div>
            <h4 style={{ color: '#ffffff', fontWeight: '700', marginBottom: '1.5rem', fontSize: '1rem' }}>Platform</h4>
            <ul style={{ listStyle: 'none', padding: 0, display: 'grid', gap: '0.75rem' }}>
              <li><FooterLink>AI Engine</FooterLink></li>
              <li><FooterLink>Search</FooterLink></li>
              <li><FooterLink>Networking</FooterLink></li>
              <li><FooterLink>Security</FooterLink></li>
            </ul>
          </div>
          <div>
            <h4 style={{ color: '#ffffff', fontWeight: '700', marginBottom: '1.5rem', fontSize: '1rem' }}>Resources</h4>
            <ul style={{ listStyle: 'none', padding: 0, display: 'grid', gap: '0.75rem' }}>
              <li><FooterLink to="/documentation">Docs</FooterLink></li>
              <li><FooterLink to="/privacy">Privacy</FooterLink></li>
              <li><FooterLink to="/terms">Terms</FooterLink></li>
              <li><FooterLink to="/support">Support</FooterLink></li>
            </ul>
          </div>
        </div>
        <div style={{ maxWidth: '1200px', margin: '4rem auto 0', paddingTop: '2rem', borderTop: '1px solid rgba(255,255,255,0.03)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.5rem' }}>
          <div style={{ color: '#3f3f46', fontSize: '0.8rem', fontWeight: '500' }}>
            © {new Date().getFullYear()} Zyllabus Global.
          </div>
          <div style={{ display: 'flex', gap: '1.5rem', color: '#3f3f46', fontSize: '0.8rem' }}>
             <span>Designed for Scale</span>
             <span>Powered by Groq</span>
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
