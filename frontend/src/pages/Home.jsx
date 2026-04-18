import React, { useState, useEffect, useContext, useCallback } from 'react';
import api from '../services/api';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Search, Filter, Download, Eye, FileText, BrainCircuit, Users, Sparkles, TrendingUp, Clock, ChevronDown, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Home = () => {
  const { user } = useContext(AuthContext);
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [collapsedSubjects, setCollapsedSubjects] = useState(new Set());
  const [activeFilter, setActiveFilter] = useState('All');

  const toggleSubject = (subject) => {
    setCollapsedSubjects(prev => {
      const next = new Set(prev);
      if (next.has(subject)) next.delete(subject);
      else next.add(subject);
      return next;
    });
  };

  const [filters, setFilters] = useState({
    search: '',
    department: '',
    course: '',
    batch: (user?.batch && user.batch !== 'Staff' && user.batch !== 'System') ? user.batch : '',
    semester: '',
    fileType: '',
    sort: 'createdAt'
  });

  const fetchFiles = useCallback(async () => {
    setLoading(true);
    try {
      const query = new URLSearchParams(
        Object.entries(filters).filter(([_, v]) => v !== '')
      ).toString();
      
      const res = await api.get(`/files?${query}`);
      setFiles(res.data.files);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchFiles();
    }, 400);
    return () => clearTimeout(delayDebounceFn);
  }, [fetchFiles]);

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 }
  };

  return (
    <motion.div initial="hidden" animate="visible" variants={containerVariants}>
      {/* Hero Section */}
      <section style={{ marginBottom: '3rem' }}>
        <div style={{ 
          background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.1) 0%, rgba(139, 92, 246, 0.1) 100%)', 
          padding: '2.5rem', 
          borderRadius: '32px', 
          border: '1px solid var(--glass-border)',
          position: 'relative',
          overflow: 'hidden'
        }}>
          <div style={{ position: 'absolute', top: '-10%', right: '-10%', width: '40%', height: '140%', background: 'radial-gradient(circle, rgba(59, 130, 246, 0.1) 0%, transparent 70%)', filter: 'blur(60px)', zIndex: 0 }}></div>
          
          <div style={{ position: 'relative', zIndex: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '2rem' }}>
            <div>
              <motion.div variants={itemVariants} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem', background: 'var(--primary-light)', color: 'var(--primary-color)', borderRadius: '100px', fontSize: '0.8rem', fontWeight: '800', marginBottom: '1.5rem' }}>
                <Sparkles size={14} /> EXPLORE THE REGISTRY
              </motion.div>
              <motion.h1 variants={itemVariants} style={{ fontSize: '2.75rem', fontWeight: '950', marginBottom: '1rem', letterSpacing: '-0.03em', lineHeight: 1.1 }}>
                Welcome back, <span style={{ color: 'var(--primary-color)' }}>{user?.name.split(' ')[0]}</span>.
              </motion.h1>
              <motion.p variants={itemVariants} style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', maxWidth: '500px', margin: 0 }}>
                Access {files.length}+ curated academic resources tailored for institutional excellence.
              </motion.p>
            </div>
            
            <motion.div variants={itemVariants} style={{ display: 'flex', gap: '1.5rem' }}>
              <StatCard icon={<Eye size={20} />} label="Global Views" value="12.4K" />
              <StatCard icon={<TrendingUp size={20} />} label="Your Contributions" value={user?.uploads || 0} />
              {user?.streak > 0 && <StatCard icon={<span style={{ fontSize: '1.25rem' }}>🔥</span>} label="Study Streak" value={`${user.streak} Days`} color="#ef4444" />}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Modern Filter Toolbar */}
      <section style={{ marginBottom: '2.5rem', display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
        <div className="search-container" style={{ flex: 1, minWidth: '300px' }}>
          <Search size={20} color="var(--text-muted)" />
          <input 
            type="text"
            name="search"
            placeholder="Search by subject code, topic, or keywords..."
            className="search-input"
            value={filters.search}
            onChange={handleFilterChange}
          />
        </div>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <FilterSelect name="fileType" value={filters.fileType} onChange={handleFilterChange} options={['Notes', 'PYQ', 'Assignment', 'Lab Manual']} placeholder="All Assets" />
          <FilterSelect name="semester" value={filters.semester} onChange={handleFilterChange} options={['1', '2', '3', '4', '5', '6', '7', '8']} placeholder="All Semesters" prefix="Sem " />
          <button 
            className="btn btn-secondary" 
            onClick={() => setFilters({ ...filters, search: '', fileType: '', semester: '', sort: 'createdAt' })}
            style={{ borderRadius: '16px' }}
          >
            Reset
          </button>
        </div>
      </section>

      {/* Main Content Area */}
      {loading ? (
        <div style={{ padding: '8rem 0', textAlign: 'center' }}>
          <div className="shimmer" style={{ width: '60px', height: '60px', borderRadius: '50%', background: 'var(--primary-light)', margin: '0 auto' }}></div>
          <p style={{ marginTop: '1.5rem', color: 'var(--text-secondary)', fontWeight: '600' }}>Synchronizing Registry Data...</p>
        </div>
      ) : files.length === 0 ? (
        <motion.div variants={itemVariants} style={{ textAlign: 'center', padding: '6rem 2rem', background: 'var(--bg-glass)', borderRadius: '32px', border: '1px dashed var(--glass-border)' }}>
          <FileText size={48} color="var(--text-muted)" style={{ marginBottom: '1.5rem' }} />
          <h3 style={{ fontSize: '1.5rem', fontWeight: '800' }}>No assets found</h3>
          <p style={{ color: 'var(--text-secondary)' }}>Try adjusting your search criteria or explore other departments.</p>
        </motion.div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '3rem' }}>
          {Object.entries(
            files.reduce((acc, file) => {
              const subject = file.subjectName || 'General Resources';
              if (!acc[subject]) acc[subject] = [];
              acc[subject].push(file);
              return acc;
            }, {})
          ).map(([subject, subjectFiles]) => {
            const isCollapsed = collapsedSubjects.has(subject);
            return (
              <motion.div key={subject} variants={itemVariants}>
                <div 
                  onClick={() => toggleSubject(subject)}
                  style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '1.25rem', 
                    padding: '1rem 0',
                    cursor: 'pointer',
                    borderBottom: '1px solid var(--glass-border)',
                    marginBottom: '2rem'
                  }}
                >
                  <div style={{ 
                    width: '40px', 
                    height: '40px', 
                    borderRadius: '12px', 
                    background: 'var(--primary-light)', 
                    color: 'var(--primary-color)', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center' 
                  }}>
                    {isCollapsed ? <ChevronRight size={20} /> : <ChevronDown size={20} />}
                  </div>
                  <h2 style={{ margin: 0, fontSize: '1.5rem', fontWeight: '900', letterSpacing: '-0.02em', flex: 1 }}>{subject}</h2>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: '700' }}>
                    {subjectFiles.length} Assets Available
                  </div>
                </div>

                <AnimatePresence>
                  {!isCollapsed && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="grid-layout"
                      style={{ overflow: 'hidden' }}
                    >
                      {subjectFiles.map((file) => (
                        <div key={file._id} className="card shimmer">
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
                            <div className="tag-chip" style={{ background: 'var(--bg-main)', border: '1px solid var(--glass-border)' }}>
                              {file.fileType}
                            </div>
                            <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem', fontWeight: '800' }}>{file.subjectCode}</div>
                          </div>
                          
                          <h3 style={{ fontSize: '1.15rem', fontWeight: '800', marginBottom: '0.75rem', lineHeight: 1.4 }}>{file.title}</h3>
                          
                          {file.aiSummary && file.aiSummary !== 'AI Summary failed to generate.' && (
                            <div style={{ background: 'rgba(59, 130, 246, 0.03)', padding: '1rem', borderRadius: '14px', marginBottom: '1.5rem', border: '1px solid rgba(59, 130, 246, 0.05)' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--primary-color)', fontSize: '0.75rem', fontWeight: '800', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                                <BrainCircuit size={14} /> AI Perspective
                              </div>
                              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: 0, lineClamp: 2, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                                {file.aiSummary}
                              </p>
                            </div>
                          )}

                          <div style={{ marginTop: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '1.25rem', borderTop: '1px solid var(--glass-border)' }}>
                            <div style={{ display: 'flex', gap: '1rem', color: 'var(--text-muted)' }}>
                              <span style={{ fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}><Clock size={14} /> {new Date(file.createdAt || Date.now()).toLocaleDateString()}</span>
                              <span style={{ fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}><Download size={14} /> {file.downloads}</span>
                            </div>
                            <Link to={`/files/${file._id}`} className="btn btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.8rem', borderRadius: '12px' }}>
                              Details
                            </Link>
                          </div>
                        </div>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      )}
    </motion.div>
  );
};

const StatCard = ({ icon, label, value, color = 'var(--primary-color)' }) => (
  <div style={{ 
    background: 'var(--bg-glass)', 
    padding: '1.25rem 1.5rem', 
    borderRadius: '24px', 
    border: '1px solid var(--glass-border)',
    minWidth: '160px',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem'
  }}>
    <div style={{ color }}>{icon}</div>
    <div style={{ fontSize: '1.5rem', fontWeight: '900', color: 'var(--text-primary)' }}>{value}</div>
    <div style={{ fontSize: '0.7rem', fontWeight: '800', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{label}</div>
  </div>
);

const FilterSelect = ({ name, value, onChange, options, placeholder, prefix = '' }) => (
  <select name={name} value={value} onChange={onChange} className="input-field" style={{ width: 'auto', minWidth: '140px', borderRadius: '16px', fontSize: '0.9rem', padding: '0.7rem 2.5rem 0.7rem 1.25rem' }}>
    <option value="">{placeholder}</option>
    {options.map(opt => <option key={opt} value={opt}>{prefix}{opt}</option>)}
  </select>
);

export default Home;
