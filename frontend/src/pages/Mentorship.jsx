import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Users, Search, MessageSquare, Star, Award, BookOpen, ChevronRight, Filter } from 'lucide-react';

const Mentorship = () => {
  const [mentors] = useState([
    { id: 1, name: 'Dr. Sarah Wilson', role: 'Alumni (Batch 2018)', department: 'Computer Science', company: 'Google', expertise: ['Web Architecture', 'System Design'], rating: 4.9, sessions: 154, avatar: 'SW' },
    { id: 2, name: 'Aniket Gupta', role: 'Senior Developer', department: 'IT', company: 'Microsoft', expertise: ['Cloud Computing', 'GoLang'], rating: 4.8, sessions: 89, avatar: 'AG' },
    { id: 3, name: 'Priya Sharma', role: 'Product Manager', department: 'Mechanical', company: 'Tesla', expertise: ['Product Strategy', 'UI/UX'], rating: 4.9, sessions: 210, avatar: 'PS' },
    { id: 4, name: 'Rahul Verma', role: 'Data Scientist', department: 'Computer', company: 'NVIDIA', expertise: ['AI/ML', 'Python'], rating: 4.7, sessions: 67, avatar: 'RV' }
  ]);
  const [search, setSearch] = useState('');

  return (
    <div style={{ minHeight: '100vh', background: '#020617', color: '#f8fafc', padding: '7rem 2rem 2rem' }}>
      <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
        
        <div style={{ marginBottom: '4rem' }}>
          <motion.h1 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            style={{ fontSize: '3.5rem', fontWeight: '950', margin: 0, letterSpacing: '-2px', background: 'linear-gradient(135deg, #fff 0%, #64748b 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}
          >
            Alumni Mentorship
          </motion.h1>
          <p style={{ color: '#94a3b8', fontSize: '1.2rem', marginTop: '1rem', maxWidth: '700px' }}>
            Bridge the gap between academia and industry. Get personalized guidance from professionals who walked the same corridors.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.5rem', marginBottom: '4rem' }}>
          {[
            { label: 'Active Mentors', value: '500+', icon: <Users color="#3b82f6" /> },
            { label: 'Sessions Completed', value: '12k', icon: <Award color="#f59e0b" /> },
            { label: 'Avg Rating', value: '4.9/5', icon: <Star color="#10b981" /> },
            { label: 'Success Rate', value: '98%', icon: <Award color="#8b5cf6" /> }
          ].map((stat, i) => (
            <div key={i} style={{ background: 'rgba(30, 41, 59, 0.4)', padding: '2rem', borderRadius: '32px', border: '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
              <div style={{ background: 'rgba(255,255,255,0.03)', padding: '1rem', borderRadius: '18px' }}>{stat.icon}</div>
              <div>
                <div style={{ fontSize: '1.75rem', fontWeight: '950' }}>{stat.value}</div>
                <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: '800', textTransform: 'uppercase' }}>{stat.label}</div>
              </div>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', gap: '1.5rem', marginBottom: '3rem' }}>
          <div style={{ flex: 1, position: 'relative' }}>
            <Search style={{ position: 'absolute', left: '1.5rem', top: '50%', transform: 'translateY(-50%)', color: '#475569' }} size={20} />
            <input 
              type="text" 
              placeholder="Search by company, tech stack, or name..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ width: '100%', background: 'rgba(30, 41, 59, 0.4)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '24px', padding: '1.25rem 1.5rem 1.25rem 4rem', color: '#fff', outline: 'none' }}
            />
          </div>
          <button style={{ background: 'rgba(30, 41, 59, 0.4)', color: '#fff', border: '1px solid rgba(255,255,255,0.1)', padding: '0 2rem', borderRadius: '24px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Filter size={20} /> Advanced Filters
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(400px, 1fr))', gap: '2rem' }}>
          {mentors.filter(m => m.name.toLowerCase().includes(search.toLowerCase()) || m.company.toLowerCase().includes(search.toLowerCase())).map((mentor) => (
            <motion.div 
              key={mentor.id}
              whileHover={{ y: -5 }}
              style={{ background: 'rgba(30, 41, 59, 0.4)', backdropFilter: 'blur(20px)', borderRadius: '32px', border: '1px solid rgba(255,255,255,0.05)', padding: '2.5rem', position: 'relative', overflow: 'hidden' }}
            >
              <div style={{ display: 'flex', gap: '1.5rem', marginBottom: '2rem' }}>
                <div style={{ width: '80px', height: '80px', borderRadius: '24px', background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.75rem', fontWeight: '950', color: '#fff' }}>
                  {mentor.avatar}
                </div>
                <div>
                  <h3 style={{ fontSize: '1.5rem', fontWeight: '900', margin: 0 }}>{mentor.name}</h3>
                  <div style={{ fontSize: '0.9rem', color: '#3b82f6', fontWeight: '800', marginTop: '0.25rem' }}>{mentor.company.toUpperCase()}</div>
                  <div style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '0.25rem' }}>{mentor.role}</div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '2rem' }}>
                {mentor.expertise.map((exp, i) => (
                  <span key={i} style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)', padding: '0.5rem 1rem', borderRadius: '12px', fontSize: '0.75rem', fontWeight: '700', color: '#94a3b8' }}>{exp}</span>
                ))}
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '1.5rem', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '1.1rem', fontWeight: '900' }}>{mentor.rating}</div>
                    <div style={{ fontSize: '0.6rem', color: '#64748b', fontWeight: '900', textTransform: 'uppercase' }}>Rating</div>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '1.1rem', fontWeight: '900' }}>{mentor.sessions}</div>
                    <div style={{ fontSize: '0.6rem', color: '#64748b', fontWeight: '900', textTransform: 'uppercase' }}>Sessions</div>
                  </div>
                </div>
                <button style={{ background: '#fff', color: '#000', border: 'none', padding: '0.8rem 1.5rem', borderRadius: '16px', fontWeight: '900', fontSize: '0.85rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  Book Session <ChevronRight size={16} />
                </button>
              </div>
            </motion.div>
          ))}
        </div>

      </div>
    </div>
  );
};

export default Mentorship;
