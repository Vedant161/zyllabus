import React, { useState, useEffect, useContext } from 'react';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { Trophy, Medal, Flame, Star, Filter } from 'lucide-react';
import { motion } from 'framer-motion';

const Leaderboard = () => {
  const { user } = useContext(AuthContext);
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dept, setDept] = useState(user.department);

  const fetchLeaderboard = async () => {
    try {
      setLoading(true);
      const { data } = await api.get(`/social/leaderboard?department=${dept}`);
      setLeaderboard(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaderboard();
  }, [dept]);

  const topThree = leaderboard.slice(0, 3);
  const others = leaderboard.slice(3);

  return (
    <div className="page-content" style={{ padding: '3rem 0' }}>
      <div className="container" style={{ maxWidth: '1000px' }}>
        
        {/* HEADER & FILTERS */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '4rem' }}>
          <div>
            <motion.div 
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '1rem' }}
            >
              <div style={{ width: '50px', height: '50px', background: 'rgba(245, 158, 11, 0.1)', color: '#f59e0b', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Trophy size={28} />
              </div>
              <h1 style={{ fontSize: '3rem', fontWeight: 950, margin: 0, letterSpacing: '-2px', color: '#fff' }}>Scholarly <span className="gradient-text">Arena</span></h1>
            </motion.div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', fontWeight: 600 }}>The global ranking of institutional contributors and academic pioneers.</p>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', background: 'var(--bg-glass-strong)', padding: '8px 20px', borderRadius: '20px', border: '1px solid var(--glass-border)' }}>
            <Filter size={18} color="var(--primary-color)" />
            <select 
              value={dept} 
              onChange={(e) => setDept(e.target.value)}
              className="input-field"
              style={{ background: 'none', border: 'none', padding: '0.5rem', color: '#fff', fontWeight: 800, cursor: 'pointer', minWidth: '150px' }}
            >
              <option value="">Global Network</option>
              <option value="Computer">Computer Intelligence</option>
              <option value="IT">Information Architecture</option>
              <option value="Mechanical">Mechanical Discipline</option>
              <option value="Civil">Infrastructure Discipline</option>
              <option value="ENTC">Telecommunications</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '10rem 0' }}>
            <div className="loading-spinner" style={{ width: '60px', height: '60px' }} />
            <p style={{ marginTop: '2rem', fontWeight: 900, color: 'var(--text-muted)', letterSpacing: '2px' }}>SYNCHRONIZING REPUTATION DATA...</p>
          </div>
        ) : (
          <>
            {/* ELITE PODIUM */}
            {topThree.length > 0 && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr 1fr', gap: '2rem', alignItems: 'flex-end', marginBottom: '5rem', padding: '0 2rem' }}>
                {/* RANK 2 */}
                {topThree[1] && (
                  <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                    <PodiumCard user={topThree[1]} rank={2} color="#94a3b8" currentUserId={user._id} />
                  </motion.div>
                )}
                {/* RANK 1 */}
                <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                  <PodiumCard user={topThree[0]} rank={1} color="#f59e0b" height="340px" currentUserId={user._id} />
                </motion.div>
                {/* RANK 3 */}
                {topThree[2] && (
                  <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                    <PodiumCard user={topThree[2]} rank={3} color="#b45309" currentUserId={user._id} />
                  </motion.div>
                )}
              </div>
            )}

            {/* REMAINING RANKINGS */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '80px 1fr 120px 120px', padding: '0 2.5rem', opacity: 0.4, fontSize: '0.75rem', fontWeight: 900, letterSpacing: '1.5px' }}>
                <div>RANK</div>
                <div>SCHOLAR IDENTITY</div>
                <div style={{ textAlign: 'center' }}>STREAK</div>
                <div style={{ textAlign: 'center' }}>REPUTATION</div>
              </div>
              
              {others.map((item, index) => (
                <motion.div 
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  key={item._id}
                  style={{ 
                    display: 'grid', 
                    gridTemplateColumns: '80px 1fr 120px 120px',
                    alignItems: 'center', 
                    padding: '1.5rem 2.5rem', 
                    background: item._id === user._id ? 'rgba(59, 130, 246, 0.05)' : 'var(--bg-glass-strong)',
                    border: `1px solid ${item._id === user._id ? 'var(--primary-color)' : 'var(--glass-border)'}`,
                    borderRadius: '28px',
                    transition: 'all 0.3s ease',
                    boxShadow: item._id === user._id ? '0 10px 30px rgba(59, 130, 246, 0.15)' : 'none'
                  }}
                  className="rank-item-hover"
                >
                  <div style={{ fontSize: '1.5rem', fontWeight: 950, color: 'var(--text-muted)' }}>{index + 4}</div>
                  
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                    <img 
                      src={item.avatar || `https://ui-avatars.com/api/?name=${item.name}&background=1e293b&color=fff`} 
                      alt={item.name} 
                      style={{ width: '54px', height: '54px', borderRadius: '18px', objectFit: 'cover', border: '2px solid var(--glass-border)' }}
                    />
                    <div>
                      <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 900, color: '#fff' }}>{item.name} {item._id === user._id && <span style={{ fontSize: '0.65rem', background: 'var(--primary-color)', padding: '2px 8px', borderRadius: '6px', marginLeft: '10px' }}>YOU</span>}</h3>
                      <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>{item.department} Discipline</p>
                    </div>
                  </div>

                  <div style={{ textAlign: 'center' }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '6px 12px', background: 'rgba(239, 68, 68, 0.05)', borderRadius: '12px', color: '#ef4444', fontWeight: 950, fontSize: '1rem' }}>
                      <Flame size={16} fill="#ef4444" /> {item.streak || 0}
                    </div>
                  </div>

                  <div style={{ textAlign: 'center' }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '6px 12px', background: 'rgba(59, 130, 246, 0.05)', borderRadius: '12px', color: 'var(--primary-color)', fontWeight: 950, fontSize: '1rem' }}>
                      <Star size={16} fill="var(--primary-color)" /> {item.reputationPoints || 0}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </>
        )}
      </div>

      <style>{`
        .rank-item-hover:hover {
          transform: translateY(-4px);
          background: rgba(255,255,255,0.03) !important;
          border-color: var(--primary-color) !important;
          box-shadow: 0 15px 40px rgba(0,0,0,0.3) !important;
        }
        .loading-spinner { 
          width: 40px; height: 40px; 
          border: 3px solid var(--primary-light); 
          border-top-color: var(--primary-color); 
          border-radius: 50%; 
          animation: spin 0.8s linear infinite; 
          margin: 0 auto;
        }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
};

const PodiumCard = ({ user, rank, color, height = "280px", currentUserId }) => (
  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.5rem' }}>
     <div style={{ position: 'relative' }}>
        <div style={{ width: rank === 1 ? '120px' : '90px', height: rank === 1 ? '120px' : '90px', borderRadius: '40px', overflow: 'hidden', border: `4px solid ${color}`, boxShadow: `0 15px 30px ${color}33`, position: 'relative', zIndex: 2 }}>
           <img src={user.avatar || `https://ui-avatars.com/api/?name=${user.name}&background=1e293b&color=fff`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </div>
        <div style={{ position: 'absolute', top: '-15px', right: '-15px', width: '40px', height: '40px', borderRadius: '14px', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 950, zIndex: 10, fontSize: '1.2rem', boxShadow: '0 5px 15px rgba(0,0,0,0.3)' }}>
           {rank}
        </div>
        {rank === 1 && (
          <motion.div animate={{ rotate: 360 }} transition={{ duration: 10, repeat: Infinity, ease: 'linear' }} style={{ position: 'absolute', inset: '-10px', borderRadius: '50%', border: '2px dashed #f59e0b', opacity: 0.3 }} />
        )}
     </div>
     <div style={{ textAlign: 'center' }}>
        <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 950, color: '#fff' }}>{user.name}</h3>
        <p style={{ margin: '4px 0 0 0', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>{user.department}</p>
     </div>
     <div style={{ width: '100%', height, background: `linear-gradient(180deg, ${color}22 0%, rgba(255,255,255,0.02) 100%)`, borderRadius: '32px 32px 16px 16px', border: `1px solid ${color}44`, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', padding: '2rem' }}>
        <div style={{ fontSize: '2rem', fontWeight: 950, color }}>{user.reputationPoints || 0}</div>
        <div style={{ fontSize: '0.7rem', fontWeight: 900, color: 'var(--text-muted)', letterSpacing: '2px', marginTop: '4px' }}>REPUTATION</div>
        <div style={{ marginTop: '1.5rem', display: 'flex', alignItems: 'center', gap: '8px', color: '#ef4444', fontWeight: 900, fontSize: '0.9rem' }}>
           <Flame size={16} fill="#ef4444" /> {user.streak || 0}
        </div>
     </div>
  </div>
);

export default Leaderboard;
