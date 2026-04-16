import React, { useState, useEffect, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, Plus, Search, BookOpen, Clock, 
  ArrowRight, Shield, MessageCircle, Video, Play, X
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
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
      const { data } = await axios.get('http://localhost:5000/api/rooms', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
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
      const { data } = await axios.post('http://localhost:5000/api/rooms', 
        { 
          name: newRoomName, 
          fileId: '65f1a2b3c4d5e6f7a8b9c0d1',
          isPrivate 
        }, 
        { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }
      );
      navigate(`/study-room/${data._id}`); // Use _id for reliable fetching
    } catch (err) {
      alert("Error creating room.");
    }
  };

  const handleJoinByCode = async (e) => {
    e.preventDefault();
    try {
      const { data } = await axios.post('http://localhost:5000/api/rooms/join', 
        { roomCode: joinCode.toUpperCase() },
        { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }
      );
      navigate(`/study-room/${data._id}`);
    } catch (err) {
      alert(err.response?.data?.message || "Invalid or inactive code.");
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#020617', color: '#f8fafc', padding: '7rem 2rem 2rem' }}>
      <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
        
        <div style={{ marginBottom: '4rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <div>
            <motion.h1 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              style={{ fontSize: '3.5rem', fontWeight: '950', margin: 0, letterSpacing: '-2px', background: 'linear-gradient(135deg, #fff 0%, #64748b 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}
            >
              Study Halls
            </motion.h1>
            <p style={{ color: '#94a3b8', fontSize: '1.1rem', marginTop: '1rem', maxWidth: '600px' }}>
              Join live collaborative sessions with students worldwide. Focus, learn, and grow together in real-time.
            </p>
          </div>
          <button 
            onClick={() => setShowCreateModal(true)}
            style={{ background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)', color: '#fff', border: 'none', padding: '1.25rem 2.5rem', borderRadius: '18px', fontWeight: '900', display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer', boxShadow: '0 20px 40px rgba(59, 130, 246, 0.2)' }}
          >
            <Plus size={20} /> Start New Session
          </button>
        </div>

        <div style={{ display: 'flex', gap: '1rem', marginBottom: '3rem', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: '300px', position: 'relative' }}>
            <Search style={{ position: 'absolute', left: '1.5rem', top: '50%', transform: 'translateY(-50%)', color: '#475569' }} size={20} />
            <input 
              type="text" 
              placeholder="Search by subject or host name..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ width: '100%', background: 'rgba(30, 41, 59, 0.4)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '20px', padding: '1.25rem 1.5rem 1.25rem 4rem', color: '#fff', outline: 'none' }}
            />
          </div>
          <form 
            onSubmit={handleJoinByCode} 
            style={{ display: 'flex', gap: '0.5rem', background: 'rgba(30, 41, 59, 0.4)', borderRadius: '20px', padding: '0.5rem', border: '1px solid rgba(255,255,255,0.05)' }}
          >
            <input 
              type="text" 
              placeholder="Enter Room Code" 
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value)}
              style={{ background: 'none', border: 'none', padding: '0.5rem 1rem', color: '#fff', outline: 'none', width: '150px', fontWeight: '800', textTransform: 'uppercase' }}
            />
            <button type="submit" style={{ background: '#fff', color: '#000', border: 'none', padding: '0.75rem 1.5rem', borderRadius: '15px', fontWeight: '900', cursor: 'pointer' }}>
              Join
            </button>
          </form>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '10rem' }}>Loading active halls...</div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(400px, 1fr))', gap: '2rem' }}>
            {rooms.filter(r => r.name.toLowerCase().includes(searchQuery.toLowerCase())).map((room) => (
              <motion.div 
                key={room._id}
                whileHover={{ y: -5 }}
                style={{ background: 'rgba(30, 41, 59, 0.4)', backdropFilter: 'blur(20px)', borderRadius: '32px', border: '1px solid rgba(255,255,255,0.05)', overflow: 'hidden', cursor: 'pointer' }}
                onClick={() => navigate(`/study-room/${room._id}`)}
              >
                <div style={{ padding: '2.5rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
                    <div style={{ display: 'flex', gap: '0.75rem' }}>
                      <div style={{ background: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6', padding: '0.5rem 1rem', borderRadius: '12px', fontSize: '0.75rem', fontWeight: '800', letterSpacing: '1px' }}>
                        {room.roomCode}
                      </div>
                      {room.isPrivate && (
                        <div style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', padding: '0.5rem 1rem', borderRadius: '12px', fontSize: '0.75rem', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <Shield size={12} /> PRIVATE
                        </div>
                      )}
                    </div>
                    <div style={{ display: 'flex', gap: '0.75rem' }}>
                      <Users size={18} color="#94a3b8" />
                      <span style={{ color: '#94a3b8', fontSize: '0.9rem', fontWeight: '700' }}>{room.activeParticipants || 0}</span>
                    </div>
                  </div>
                  
                  <h3 style={{ fontSize: '1.75rem', fontWeight: '900', margin: '0 0 0.75rem 0' }}>{room.name}</h3>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: '#64748b', fontSize: '0.9rem' }}>
                    <div style={{ width: '24px', height: '24px', background: '#3b82f6', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '0.6rem', fontWeight: '900' }}>
                       {room.host?.name?.charAt(0)}
                    </div>
                    <span>Hosted by <span style={{ color: '#94a3b8', fontWeight: '700' }}>{room.host?.name}</span></span>
                  </div>

                  <div style={{ marginTop: '2.5rem', display: 'flex', gap: '1rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#10b981', background: 'rgba(16, 185, 129, 0.1)', padding: '0.6rem 1rem', borderRadius: '12px', fontSize: '0.8rem', fontWeight: '800' }}>
                      <div style={{ width: '6px', height: '6px', background: '#10b981', borderRadius: '50%' }}></div>
                      LIVE NOW
                    </div>
                    <div style={{ flex: 1 }}></div>
                    <Link to={`/study-room/${room._id}`} style={{ background: '#fff', color: '#000', padding: '0.6rem 1.5rem', borderRadius: '12px', fontSize: '0.8rem', fontWeight: '900', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '8px' }}>
                       Enter Room <ArrowRight size={16} />
                    </Link>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        <AnimatePresence>
          {showCreateModal && (
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(2, 6, 23, 0.95)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '2rem' }}
            >
              <motion.div 
                initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }}
                style={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '40px', padding: '3.5rem', width: '100%', maxWidth: '600px', position: 'relative' }}
              >
                <button onClick={() => setShowCreateModal(false)} style={{ position: 'absolute', top: '2rem', right: '2rem', background: 'none', border: 'none', color: '#64748b', cursor: 'pointer' }}><X size={24} /></button>
                <h2 style={{ fontSize: '2.5rem', fontWeight: '950', marginBottom: '1rem', letterSpacing: '-1px' }}>Initialize Session</h2>
                <form onSubmit={handleCreateRoom}>
                  <div style={{ marginBottom: '1.5rem' }}>
                    <label style={{ display: 'block', color: '#94a3b8', fontSize: '0.8rem', fontWeight: '900', textTransform: 'uppercase', marginBottom: '0.75rem' }}>Hall Name</label>
                    <input type="text" required value={newRoomName} onChange={(e) => setNewRoomName(e.target.value)} placeholder="e.g. CS202 Midterm Sprint" 
                      style={{ width: '100%', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '18px', padding: '1.25rem', color: '#fff' }} 
                    />
                  </div>
                  <div style={{ marginBottom: '2rem' }}>
                    <div 
                      onClick={() => setIsPrivate(!isPrivate)}
                      style={{ 
                        padding: '1.25rem', borderRadius: '18px', border: '1px solid rgba(255,255,255,0.1)', 
                        background: isPrivate ? 'rgba(59, 130, 246, 0.05)' : 'rgba(255,255,255,0.02)', 
                        cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                        transition: 'all 0.3s ease'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                        <div style={{ width: '48px', height: '48px', background: isPrivate ? '#3b82f6' : 'rgba(255,255,255,0.05)', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}>
                          <Shield size={20} />
                        </div>
                        <div>
                          <p style={{ margin: 0, fontWeight: '800', color: isPrivate ? '#fff' : '#94a3b8' }}>Private Session</p>
                          <p style={{ margin: 0, fontSize: '0.7rem', color: '#64748b' }}>Only invited students can join</p>
                        </div>
                      </div>
                      <div style={{ width: '24px', height: '24px', borderRadius: '50%', border: '2px solid', borderColor: isPrivate ? '#3b82f6' : 'rgba(255,255,255,0.2)', position: 'relative' }}>
                        {isPrivate && <div style={{ position: 'absolute', top: '4px', left: '4px', width: '12px', height: '12px', borderRadius: '50%', background: '#3b82f6' }}></div>}
                      </div>
                    </div>
                  </div>
                  <button type="submit" style={{ width: '100%', background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)', color: '#fff', border: 'none', padding: '1.5rem', borderRadius: '18px', fontWeight: '900', cursor: 'pointer' }}>Activate Hall</button>
                </form>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default StudyHall;
