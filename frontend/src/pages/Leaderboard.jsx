import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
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
      const { data } = await axios.get(`http://localhost:5000/api/social/leaderboard?department=${dept}`, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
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
    <div className="container" style={{ padding: '4rem 2rem' }}>
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem' }}>
          <div>
            <h1 style={{ display: 'flex', alignItems: 'center', gap: '1rem', margin: 0 }}>
              <Trophy size={40} color="#f59e0b" /> Hall of Fame
            </h1>
            <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>Top contributors driving academic excellence.</p>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <Filter size={18} color="var(--text-muted)" />
            <select 
              value={dept} 
              onChange={(e) => setDept(e.target.value)}
              style={{ background: 'var(--bg-glass)', border: '1px solid var(--glass-border)', padding: '0.5rem 1rem', borderRadius: '10px', color: 'var(--text-primary)', outline: 'none' }}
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
                  gap: '1.5rem', 
                  padding: '1.25rem 2rem', 
                  background: item._id === user._id ? 'var(--primary-light)' : 'var(--bg-glass)',
                  border: `1px solid ${item._id === user._id ? 'var(--primary-color)' : 'var(--glass-border)'}`,
                  borderRadius: '20px',
                  boxShadow: 'var(--shadow-sm)',
                  position: 'relative'
                }}
              >
                <div style={{ width: '40px', fontSize: '1.5rem', fontWeight: '900', color: index < 3 ? '#f59e0b' : 'var(--text-muted)' }}>
                  {index === 0 ? <Medal size={24} /> : index + 1}
                </div>
                
                <img 
                  src={item.avatar || `https://ui-avatars.com/api/?name=${item.name}`} 
                  alt={item.name} 
                  style={{ width: '50px', height: '50px', borderRadius: '50%', objectFit: 'cover' }}
                />
                
                <div style={{ flex: 1 }}>
                  <h3 style={{ margin: 0, fontSize: '1.1rem' }}>{item.name}</h3>
                  <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-muted)' }}>{item.department} • {item.role}</p>
                </div>

                <div style={{ display: 'flex', gap: '2rem', textAlign: 'right' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Streak</span>
                    <span style={{ fontWeight: 'bold', color: '#ef4444', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Flame size={16} fill="#ef4444" /> {item.streak || 0}
                    </span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Rep</span>
                    <span style={{ fontWeight: 'bold', color: '#3b82f6', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Star size={16} fill="#3b82f6" /> {item.reputationPoints || 0}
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
