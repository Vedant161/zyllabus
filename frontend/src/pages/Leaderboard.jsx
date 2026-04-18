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

  return (
    <div className="container" style={{ padding: 'clamp(1rem, 5vw, 4rem) 1rem' }}>
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem', flexWrap: 'wrap', gap: '1.5rem' }}>
          <div>
            <h1 style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', margin: 0, fontSize: 'clamp(1.5rem, 4vw, 2.2rem)' }}>
              <Trophy size={32} color="#f59e0b" /> Hall of Fame
            </h1>
            <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem', fontSize: '0.9rem' }}>Top contributors driving excellence.</p>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', width: 'auto' }}>
            <Filter size={18} color="var(--text-muted)" />
            <select 
              value={dept} 
              onChange={(e) => setDept(e.target.value)}
              className="input-field"
              style={{ padding: '0.4rem 0.8rem', fontSize: '0.9rem', width: 'auto' }}
            >
              <option value="">Global</option>
              <option value="Computer">Computer</option>
              <option value="IT">IT</option>
              <option value="Mechanical">Mechanical</option>
              <option value="Civil">Civil</option>
              <option value="ENTBC">ENTBC</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '5rem' }}>Loading Leaderboard...</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {leaderboard.map((item, index) => (
              <motion.div 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                key={item._id}
                style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: 'clamp(0.75rem, 2vw, 1.5rem)', 
                  padding: '1rem clamp(1rem, 3vw, 2rem)', 
                  background: item._id === user._id ? 'var(--primary-light)' : 'var(--bg-glass)',
                  border: `1px solid ${item._id === user._id ? 'var(--primary-color)' : 'var(--glass-border)'}`,
                  borderRadius: '20px',
                  boxShadow: 'var(--shadow-glass)',
                  position: 'relative',
                  overflow: 'hidden'
                }}
              >
                <div style={{ width: 'clamp(25px, 5vw, 40px)', fontSize: 'clamp(1rem, 3vw, 1.5rem)', fontWeight: '900', color: index < 3 ? '#f59e0b' : 'var(--text-muted)', textAlign: 'center' }}>
                  {index === 0 ? <Medal size={24} /> : index + 1}
                </div>
                
                <img 
                  src={item.avatar || `https://ui-avatars.com/api/?name=${item.name}`} 
                  alt={item.name} 
                  style={{ width: 'clamp(40px, 8vw, 50px)', height: 'clamp(40px, 8vw, 50px)', borderRadius: '50%', objectFit: 'cover' }}
                />
                
                <div style={{ flex: 1, minWidth: 0 }}>
                  <h3 style={{ margin: 0, fontSize: 'clamp(0.9rem, 2.5vw, 1.1rem)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.name}</h3>
                  <p className="desktop-only" style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-muted)' }}>{item.department} • {item.role}</p>
                </div>

                <div style={{ display: 'flex', gap: 'clamp(0.5rem, 3vw, 2rem)', textAlign: 'right' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <span className="desktop-only" style={{ fontSize: '0.6rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Streak</span>
                    <span style={{ fontWeight: 'bold', color: '#ef4444', display: 'flex', alignItems: 'center', gap: '4px', fontSize: 'clamp(0.8rem, 2vw, 1rem)' }}>
                      <Flame size={14} fill="#ef4444" /> {item.streak || 0}
                    </span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <span className="desktop-only" style={{ fontSize: '0.6rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Rep</span>
                    <span style={{ fontWeight: 'bold', color: '#3b82f6', display: 'flex', alignItems: 'center', gap: '4px', fontSize: 'clamp(0.8rem, 2vw, 1rem)' }}>
                      <Star size={14} fill="#3b82f6" /> {item.reputationPoints || 0}
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
};

export default Leaderboard;
