import React, { useState, useEffect, useContext, useCallback } from 'react';
import api from '../services/api';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Search, Filter, Download, Eye, FileText, BrainCircuit, Users, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Home = () => {
  const { user } = useContext(AuthContext);
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [collapsedSubjects, setCollapsedSubjects] = useState(new Set());

  const toggleSubject = (subject) => {
    setCollapsedSubjects(prev => {
      const next = new Set(prev);
      if (next.has(subject)) next.delete(subject);
      else next.add(subject);
      return next;
    });
  };

  // Filters state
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
    }, 400); // 400ms debounce for search
    return () => clearTimeout(delayDebounceFn);
  }, [fetchFiles]);

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const clearFilters = () => {
    setFilters({
      search: '', department: '', course: '', batch: '', semester: '', fileType: '', sort: 'createdAt'
    });
  };

  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);

  return (
    <div className="main-content">
      {/* Mobile Filter Toggle */}
      <button 
        className="mobile-only btn btn-primary" 
        onClick={() => setIsMobileFiltersOpen(!isMobileFiltersOpen)}
        style={{ 
          position: 'fixed', 
          bottom: '2rem', 
          right: '1.5rem', 
          width: 'auto', 
          zIndex: 100,
          borderRadius: '50px',
          boxShadow: '0 10px 25px rgba(59, 130, 246, 0.5)',
          padding: '0.75rem 1.5rem'
        }}
      >
        <Filter size={18} /> {isMobileFiltersOpen ? 'Close Filters' : 'Filter & Hub'}
      </button>

      {/* Filters Sidebar */}
      <aside className={`sidebar ${isMobileFiltersOpen ? '' : 'hidden-mobile'}`}>
        {/* Mobile Header for Sidebar */}
        <div className="mobile-only" style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '1rem' }}>
          <button 
            onClick={() => setIsMobileFiltersOpen(false)}
            style={{ background: 'var(--bg-glass)', border: '1px solid var(--glass-border)', padding: '0.5rem', borderRadius: '10px', color: 'var(--text-primary)' }}
          >
            <X size={20} />
          </button>
        </div>
        <div 
          style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '0.8rem', 
            marginBottom: '1.5rem', 
            color: 'var(--text-primary)', 
            cursor: 'pointer',
            paddingBottom: '0.5rem',
            borderBottom: '1px solid var(--glass-border)'
          }}
          onClick={() => setShowFilters(!showFilters)}
        >
          <div style={{ background: 'var(--primary-color)', padding: '0.5rem', borderRadius: '10px', display: 'flex' }}>
            <Filter size={18} color="#fff" />
          </div>
          <h2 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '800', flex: 1 }}>Filters</h2>
          <motion.div animate={{ rotate: showFilters ? 0 : -90 }}>
             <Search size={16} style={{ transform: 'rotate(90deg)', opacity: 0.5 }} />
          </motion.div>
        </div>

        <AnimatePresence initial={false}>
          {showFilters && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }} 
              animate={{ height: 'auto', opacity: 1 }} 
              exit={{ height: 0, opacity: 0 }}
              style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}
            >
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button 
                  onClick={(e) => { e.stopPropagation(); clearFilters(); }} 
                  className="text-sm" 
                  style={{ background: 'transparent', border: 'none', color: 'var(--primary-color)', cursor: 'pointer', fontWeight: '600' }}
                >
                  Reset All
                </button>
              </div>
              <div className="input-group">
                <label className="input-label">Sort By</label>
                <select name="sort" className="input-field" value={filters.sort} onChange={handleFilterChange}>
                  <option value="createdAt">Latest Uploads</option>
                  <option value="downloads">Most Downloaded</option>
                  <option value="views">Most Viewed</option>
                </select>
              </div>

        <div className="input-group">
          <label className="input-label">Batch</label>
          <select name="batch" className="input-field" value={filters.batch} onChange={handleFilterChange}>
            <option value="">All Batches</option>
            <option value="2021-2025">2021-2025</option>
            <option value="2022-2026">2022-2026</option>
            <option value="2023-2027">2023-2027</option>
            <option value="2024-2028">2024-2028</option>
          </select>
        </div>

        <div className="input-group">
          <label className="input-label">Department</label>
          <select name="department" className="input-field" value={filters.department} onChange={handleFilterChange}>
            <option value="">All Departments</option>
            <option value="Computer">Computer</option>
            <option value="IT">IT</option>
            <option value="Mechanical">Mechanical</option>
          </select>
        </div>

        <div className="input-group">
          <label className="input-label">Course</label>
          <select name="course" className="input-field" value={filters.course} onChange={handleFilterChange}>
            <option value="">All Courses</option>
            <option value="BTech">BTech</option>
            <option value="Diploma">Diploma</option>
          </select>
        </div>

        <div className="input-group">
          <label className="input-label">Semester</label>
          <select name="semester" className="input-field" value={filters.semester} onChange={handleFilterChange}>
            <option value="">All Semesters</option>
            {[1,2,3,4,5,6,7,8].map(sem => <option key={sem} value={sem}>Semester {sem}</option>)}
          </select>
        </div>

              <div className="input-group">
                <label className="input-label">Document Type</label>
                <select name="fileType" className="input-field" value={filters.fileType} onChange={handleFilterChange}>
                  <option value="">All Types</option>
                  <option value="Notes">Notes</option>
                  <option value="PYQ">PYQ</option>
                  <option value="Assignment">Assignment</option>
                  <option value="Lab Manual">Lab Manual</option>
                </select>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Global Sidebar Items (Stay visible) */}
        <div style={{ marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
           <div style={{ fontSize: '0.7rem', fontWeight: '900', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '0.5rem', marginTop: '1rem' }}>Collaborative Hub</div>
           
           {/* Collaborative Study Hub */}
           <div style={{ padding: '1.25rem', background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.05), rgba(59, 130, 246, 0.05))', borderRadius: '20px', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
             <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.8rem' }}>
               <div style={{ width: '8px', height: '8px', background: '#10b981', borderRadius: '50%', boxShadow: '0 0 8px #10b981', animation: 'pulse 2s infinite' }}></div>
               <h3 style={{ fontSize: '0.9rem', fontWeight: '800', margin: 0 }}>Live Study Hall</h3>
             </div>
             <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '1rem', lineHeight: 1.4 }}>Study with peers in real-time.</p>
             <Link to="/study-room">
               <button className="btn btn-primary" style={{ width: '100%', padding: '0.6rem', fontSize: '0.75rem', background: '#10b981', borderColor: '#10b981', fontWeight: 'bold' }}>JOIN NOW</button>
             </Link>
           </div>

           {/* Alumni Mentorship Booster */}
           <div style={{ padding: '1.25rem', background: 'linear-gradient(135deg, #1e293b, #0f172a)', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.05)' }}>
             <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.8rem' }}>
                <Users size={18} color="#3b82f6" />
                <h3 style={{ fontSize: '0.9rem', fontWeight: '800', margin: 0 }}>Alumni Mentorship</h3>
             </div>
             <p style={{ fontSize: '0.75rem', color: '#64748b', marginBottom: '1rem', lineHeight: 1.4 }}>Get guidance from graduates.</p>
             <Link to="/mentorship">
                  <button className="btn btn-primary" style={{ width: '100%', padding: '0.6rem', fontSize: '0.8rem' }}>Find Mentor</button>
                </Link>
           </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="page-content">
        <div style={{ marginBottom: '2.5rem' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {/* Header and Streak Row */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.5rem' }}>
              <div style={{ flex: 1, minWidth: '280px' }}>
                <h1 style={{ fontSize: 'clamp(1.8rem, 5vw, 2.5rem)', marginBottom: '0.5rem', fontWeight: '800' }}>Academic Resources</h1>
                <p style={{ margin: 0, fontSize: '1rem', color: 'var(--text-muted)', maxWidth: '600px' }}>Explore verified study materials tailored for your curriculum.</p>
              </div>
              
              {user?.streak > 0 && (
                <div style={{ 
                  background: 'rgba(239, 68, 68, 0.1)', 
                  backdropFilter: 'blur(10px)',
                  border: '1px solid rgba(239, 68, 68, 0.2)', 
                  padding: '0.75rem 1.25rem', 
                  borderRadius: '20px', 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '12px',
                  boxShadow: '0 4px 12px rgba(239, 68, 68, 0.1)'
                }}>
                  <span style={{ fontSize: '1.5rem' }}>🔥</span>
                  <div>
                    <p style={{ margin: 0, fontSize: '0.7rem', color: '#ef4444', fontWeight: '900', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Current Streak</p>
                    <p style={{ margin: 0, fontSize: '1.1rem', fontWeight: '900', color: 'var(--text-primary)' }}>{user.streak} Days</p>
                  </div>
                </div>
              )}
            </div>

            {/* Search Row */}
            <div className="search-container" style={{ maxWidth: '100%', height: '54px' }}>
              <Search size={20} color="var(--text-muted)" />
              <input 
                type="text"
                name="search"
                placeholder="Search Subject, Topic or File..."
                className="search-input"
                style={{ fontSize: '1rem' }}
                value={filters.search}
                onChange={handleFilterChange}
              />
            </div>
          </div>
        </div>

        {/* Selected Filter Chips Area could go here */}

        {loading ? (
          <div style={{ textAlign: 'center', padding: '3rem' }}>
            <div style={{ width: '40px', height: '40px', border: '3px solid var(--primary-light)', borderTopColor: 'var(--primary-color)', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto' }}></div>
            <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
          </div>
        ) : files.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
            <FileText size={64} style={{ opacity: 0.5, marginBottom: '1rem' }} />
            <h3>No resources found</h3>
            <p>Try adjusting your filters or search terms.</p>
          </div>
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
                <div key={subject}>
                  <div 
                    onClick={() => toggleSubject(subject)}
                    style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '1rem', 
                      marginBottom: '1.5rem', 
                      paddingBottom: '0.75rem', 
                      borderBottom: '1px solid var(--glass-border)',
                      cursor: 'pointer'
                    }}
                  >
                     <div style={{ padding: '0.5rem', background: 'rgba(59, 130, 246, 0.1)', color: 'var(--primary-color)', borderRadius: '8px' }}>
                        <FileText size={20} />
                     </div>
                     <h2 style={{ margin: 0, fontSize: '1.4rem', fontWeight: '800', letterSpacing: '-0.02em', flex: 1 }}>{subject}</h2>
                     <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <span style={{ fontSize: '0.8rem', background: 'var(--glass-bg)', padding: '0.2rem 0.6rem', borderRadius: '100px', fontWeight: 'bold', color: 'var(--text-muted)' }}>
                           {subjectFiles.length} {subjectFiles.length === 1 ? 'Resource' : 'Resources'}
                        </span>
                        <motion.div animate={{ rotate: isCollapsed ? -90 : 0 }}>
                          <Search size={16} style={{ transform: 'rotate(90deg)', opacity: 0.5 }} />
                        </motion.div>
                     </div>
                  </div>
                  
                  <AnimatePresence>
                    {!isCollapsed && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        style={{ overflow: 'hidden' }}
                      >
                        <div className="grid-layout">
                          {subjectFiles.map(file => (
                            <div key={file._id} className="card">
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                                <div className={`tag-chip`}>{file.fileType}</div>
                                <div className="text-sm" style={{ fontWeight: '500' }}>{file.subjectCode}</div>
                              </div>
                              
                              <h3 style={{ 
                                fontSize: '1.1rem', 
                                marginBottom: '0.5rem', 
                                lineHeight: 1.4,
                                fontWeight: '800',
                                display: '-webkit-box',
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: 'vertical',
                                overflow: 'hidden',
                                height: '2.8em'
                              }}>
                                {file.title}
                              </h3>
                              <p className="text-sm" style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', height: '2.8em', color: 'var(--text-muted)' }}>
                                {file.description}
                              </p>

                              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }}>
                                <span className="text-sm" style={{ background: 'var(--bg-main)', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>
                                  Sem {file.semester} • {file.course}
                                </span>
                                <span className="text-sm" style={{ background: 'var(--bg-main)', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>
                                  {file.batch}
                                </span>
                              </div>

                              {file.aiSummary && file.aiSummary !== 'AI Summary failed to generate.' && (
                                <div style={{ background: 'rgba(0,60,255,0.05)', border: '1px solid rgba(0,60,255,0.1)', padding: '0.75rem', borderRadius: '6px', marginBottom: '1rem' }}>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--primary-color)', marginBottom: '0.25rem', fontSize: '0.875rem', fontWeight: '600' }}>
                                    <BrainCircuit size={16} /> AI Summary
                                  </div>
                                  <p className="text-sm" style={{ margin: 0, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                                    {file.aiSummary.replace(/[*#]/g, '').substring(0, 100)}...
                                  </p>
                                </div>
                              )}

                              <div style={{ marginTop: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
                                <div style={{ display: 'flex', gap: '1rem', color: 'var(--text-muted)' }}>
                                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.8rem' }}><Eye size={14}/> {file.views}</span>
                                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.8rem' }}><Download size={14}/> {file.downloads}</span>
                                </div>
                                
                                <Link to={`/files/${file._id}`} className="btn btn-primary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}>
                                  View Details
                                </Link>
                              </div>
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};

export default Home;
