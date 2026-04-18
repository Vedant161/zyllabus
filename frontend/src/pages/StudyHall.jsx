import React, { useState, useEffect, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, Plus, Search, BookOpen, Clock, 
  ArrowRight, Shield, MessageCircle, Video, Play, X
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';

const StudyHall = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newRoomName, setNewRoomName] = useState('');
  const [isPrivate, setIsPrivate] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [joinCode, setJoinCode] = useState('');

  useEffect(() => {
    fetchRooms();
  }, []);

  const fetchRooms = async () => {
    try {
      const { data } = await api.get('/rooms');
      setRooms(data);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  const handleCreateRoom = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/rooms', { 
        name: newRoomName, 
        fileId: '65f1a2b3c4d5e6f7a8b9c0d1',
        isPrivate 
      });
      navigate(`/study-room/${data._id}`);
    } catch (err) {
      alert("Verification protocol failure: Could not initialize hall.");
    }
  };

  const handleJoinByCode = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/rooms/join', { roomCode: joinCode.toUpperCase() });
      navigate(`/study-room/${data._id}`);
    } catch (err) {
      alert(err.response?.data?.message || "Access Denied: Invalid session key.");
    }
  };

  const filteredRooms = rooms.filter(r => r.name.toLowerCase().includes(searchQuery.toLowerCase()));

  return (
    <div className="page-content">
      <div className="container" style={{ padding: '2rem 0' }}>
        
        {/* Hero Section */}
        <section style={{ marginBottom: '4rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '2rem' }}>
          <div>
            <motion.div 
               initial={{ opacity: 0, y: 10 }}
               animate={{ opacity: 1, y: 0 }}
               style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'var(--primary-light)', color: 'var(--primary-color)', padding: '6px 16px', borderRadius: '30px', fontSize: '0.75rem', fontWeight: '900', marginBottom: '1.5rem', letterSpacing: '1px' }}
            >
               <Users size={14} /> COLLABORATIVE NETWORK
            </motion.div>
            <motion.h1 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              style={{ fontSize: '3.5rem', fontWeight: '950', margin: 0, letterSpacing: '-2.5px', lineHeight: 1, color: 'var(--text-primary)' }}
            >
              Study <span className="gradient-text">Halls</span>
            </motion.h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.15rem', marginTop: '1.25rem', maxWidth: '650px', lineHeight: '1.6' }}>
              Synchronize with peers across the institutional network. Leverage real-time intelligence to master complex subjects and accelerate your academic trajectory.
            </p>
          </div>
          <motion.button 
            whileHover={{ scale: 1.05, y: -2 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowCreateModal(true)}
            className="btn btn-primary"
            style={{ padding: '1.25rem 2.8rem', borderRadius: '22px', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '12px', boxShadow: '0 20px 40px rgba(59, 130, 246, 0.25)' }}
          >
            <Plus size={20} strokeWidth={3} /> Initialize Hall
          </motion.button>
        </section>

        {/* Global Access Controls */}
        <div style={{ display: 'flex', gap: '1.5rem', marginBottom: '3.5rem', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: '320px', position: 'relative' }}>
            <Search style={{ position: 'absolute', left: '1.5rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} size={20} />
            <input 
              type="text" 
              placeholder="Query by department or research lead..." 
              className="input-field"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ paddingLeft: '4rem', height: '64px', borderRadius: '22px', fontSize: '1rem' }}
            />
          </div>
          <form 
            onSubmit={handleJoinByCode} 
            style={{ display: 'flex', gap: '0.75rem', background: 'var(--bg-glass)', borderRadius: '22px', padding: '0.6rem', border: '1px solid var(--glass-border)', backdropFilter: 'var(--blur-md)' }}
          >
            <input 
              type="text" 
              placeholder="DEPARTMENT KEY" 
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value)}
              style={{ background: 'none', border: 'none', padding: '0.5rem 1.25rem', color: '#fff', outline: 'none', width: '180px', fontWeight: '950', textTransform: 'uppercase', letterSpacing: '2px', fontSize: '0.95rem' }}
            />
            <button type="submit" className="btn btn-primary" style={{ padding: '0.75rem 2rem', borderRadius: '16px', fontSize: '0.85rem' }}>
              Sync Access
            </button>
          </form>
        </div>

        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '8rem 0', gap: '1.5rem' }}>
             <div className="loading-spinner" />
             <p style={{ fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '2px' }}>CALIBRATING NETWORK FEED...</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(420px, 1fr))', gap: '2.5rem' }}>
            {filteredRooms.length > 0 ? filteredRooms.map((room) => (
              <motion.div 
                key={room._id}
                layout
                whileHover={{ y: -8, boxShadow: 'var(--shadow-lg)' }}
                style={{ background: 'var(--bg-glass-strong)', backdropFilter: 'var(--blur-lg)', borderRadius: '36px', border: '1px solid var(--glass-border)', overflow: 'hidden', cursor: 'pointer', transition: 'var(--transition)' }}
                onClick={() => navigate(`/study-room/${room._id}`)}
              >
                <div style={{ padding: '2.5rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                    <div style={{ display: 'flex', gap: '0.75rem' }}>
                      <div style={{ background: 'var(--primary-light)', color: 'var(--primary-color)', padding: '6px 12px', borderRadius: '10px', fontSize: '0.7rem', fontWeight: '900', letterSpacing: '1px' }}>
                        {room.roomCode}
                      </div>
                      {room.isPrivate ? (
                        <div style={{ background: 'rgba(239, 68, 68, 0.1)', color: 'var(--status-error)', padding: '6px 12px', borderRadius: '10px', fontSize: '0.7rem', fontWeight: '900', display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <Shield size={12} fill="currentColor" /> RESTRICTED
                        </div>
                      ) : (
                        <div style={{ background: 'rgba(16, 185, 129, 0.1)', color: 'var(--status-success)', padding: '6px 12px', borderRadius: '10px', fontSize: '0.7rem', fontWeight: '900', display: 'flex', alignItems: 'center', gap: '6px' }}>
                           <Users size={12} /> OPEN NETWORK
                        </div>
                      )}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(255,255,255,0.03)', padding: '6px 12px', borderRadius: '12px' }}>
                      <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--status-success)', boxShadow: '0 0 10px var(--status-success)' }} />
                      <span style={{ color: 'var(--text-primary)', fontSize: '0.85rem', fontWeight: '900' }}>{room.activeParticipants || 0}</span>
                    </div>
                  </div>
                  
                  <h3 style={{ fontSize: '1.85rem', fontWeight: '950', margin: '0 0 1rem 0', letterSpacing: '-1px', lineHeight: 1.2 }}>{room.name}</h3>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
                    {room.host?.avatar ? (
                      <img src={room.host.avatar} style={{ width: '32px', height: '32px', borderRadius: '50%', border: '2px solid var(--primary-color)' }} />
                    ) : (
                      <div style={{ width: '32px', height: '32px', background: 'var(--primary-color)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '0.75rem', fontWeight: '900' }}>
                        {room.host?.name?.charAt(0)}
                      </div>
                    )}
                    <span style={{ fontWeight: 500 }}>Lead: <span style={{ color: 'var(--text-primary)', fontWeight: '800' }}>{room.host?.name}</span></span>
                  </div>

                  <div style={{ marginTop: '2.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid var(--glass-border)', paddingTop: '1.5rem' }}>
                    <div style={{ display: 'flex', gap: '12px' }}>
                       <div style={{ background: 'var(--bg-main)', padding: '8px', borderRadius: '10px', color: 'var(--text-muted)' }}><Video size={16} /></div>
                       <div style={{ background: 'var(--bg-main)', padding: '8px', borderRadius: '10px', color: 'var(--text-muted)' }}><MessageCircle size={16} /></div>
                    </div>
                    <motion.div 
                      whileHover={{ x: 5 }}
                      style={{ color: 'var(--primary-color)', fontSize: '0.9rem', fontWeight: '900', display: 'flex', alignItems: 'center', gap: '8px' }}
                    >
                       ENTER DEPT <ArrowRight size={18} strokeWidth={3} />
                    </motion.div>
                  </div>
                </div>
              </motion.div>
            )) : (
              <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '6rem', background: 'var(--bg-glass)', borderRadius: '40px', border: '1px dashed var(--glass-border)' }}>
                 <BookOpen size={48} color="var(--text-muted)" style={{ marginBottom: '1.5rem', opacity: 0.3 }} />
                 <h3 style={{ fontSize: '1.5rem', color: 'var(--text-primary)', fontWeight: 800 }}>No Active Research Streams</h3>
                 <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>Change your query or initiate a new collaborative session.</p>
              </div>
            )}
          </div>
        )}

        <AnimatePresence>
          {showCreateModal && (
            <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(15px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000, padding: '2rem' }}>
              <motion.div 
                initial={{ scale: 0.9, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.9, opacity: 0, y: 20 }}
                style={{ background: 'var(--bg-glass-strong)', border: '1px solid var(--glass-border)', borderRadius: '48px', padding: '4rem', width: '100%', maxWidth: '650px', position: 'relative', boxShadow: 'var(--shadow-lg)' }}
              >
                <button onClick={() => setShowCreateModal(false)} style={{ position: 'absolute', top: '2.5rem', right: '2.5rem', background: 'var(--bg-main)', border: 'none', color: 'var(--text-muted)', padding: '12px', borderRadius: '16px', cursor: 'pointer' }}><X size={24} /></button>
                <h2 style={{ fontSize: '2.5rem', fontWeight: '950', marginBottom: '1.25rem', letterSpacing: '-2px', color: 'var(--text-primary)' }}>Initialize <span className="gradient-text">Hall</span></h2>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '2.5rem', fontSize: '1.05rem' }}>Configure your collaborative parameters to begin a new research session.</p>
                
                <form onSubmit={handleCreateRoom}>
                  <div className="input-group" style={{ marginBottom: '2rem' }}>
                    <label className="input-label" style={{ fontSize: '0.75rem', letterSpacing: '1px' }}>DEPARTMENT HALL IDENTITY</label>
                    <input type="text" required value={newRoomName} onChange={(e) => setNewRoomName(e.target.value)} placeholder="e.g. Advanced Quantum Algorithms Group" 
                      className="input-field"
                      style={{ height: '64px', borderRadius: '20px' }}
                    />
                  </div>
                  
                  <div style={{ marginBottom: '2.5rem' }}>
                    <div 
                      onClick={() => setIsPrivate(!isPrivate)}
                      style={{ 
                        padding: '1.5rem', borderRadius: '24px', border: '1px solid var(--glass-border)', 
                        background: isPrivate ? 'rgba(59, 130, 246, 0.08)' : 'rgba(255,255,255,0.02)', 
                        cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                        <div style={{ width: '56px', height: '56px', background: isPrivate ? 'var(--primary-color)' : 'var(--bg-main)', borderRadius: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', transition: 'var(--transition)' }}>
                          <Shield size={24} fill={isPrivate ? "rgba(255,255,255,0.2)" : "none"} />
                        </div>
                        <div>
                          <p style={{ margin: 0, fontWeight: '900', fontSize: '1.1rem', color: isPrivate ? 'var(--text-primary)' : 'var(--text-muted)' }}>Secure Encryption</p>
                          <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Restrict hall access to authorized identifiers only</p>
                        </div>
                      </div>
                      <div style={{ width: '32px', height: '32px', borderRadius: '12px', border: '2px solid', borderColor: isPrivate ? 'var(--primary-color)' : 'var(--glass-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'var(--transition)' }}>
                        {isPrivate && <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} style={{ width: '16px', height: '16px', borderRadius: '4px', background: 'var(--primary-color)' }} />}
                      </div>
                    </div>
                  </div>
                  <button type="submit" className="btn btn-primary" style={{ width: '100%', height: '72px', borderRadius: '24px', fontSize: '1.1rem', fontWeight: '900', letterSpacing: '1px' }}>ACTIVATE STREAM</button>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default StudyHall;
