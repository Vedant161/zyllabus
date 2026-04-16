import React from 'react';
import { motion } from 'framer-motion';
import { HelpCircle, ArrowLeft, Mail, MessageSquare } from 'lucide-react';
import { Link } from 'react-router-dom';

const Support = () => {
  return (
    <div style={{ minHeight: '100vh', background: '#020205', color: '#ffffff', padding: '6rem 2rem' }}>
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        <Link to="/" style={{ color: '#3b82f6', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '2rem' }}>
          <ArrowLeft size={16} /> Back to Zyllabus
        </Link>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 style={{ fontSize: '3rem', fontWeight: '800', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <HelpCircle size={40} color="#ec4899" /> Support Desk
          </h1>
          <p style={{ color: '#a1a1aa', fontSize: '1.2rem', lineHeight: '1.6', marginBottom: '3rem' }}>
            Need help? Our team and community are here to support your academic journey.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
            <div style={{ padding: '2rem', background: 'rgba(255,255,255,0.02)', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.05)' }}>
              <Mail style={{ color: '#ec4899', marginBottom: '1rem' }} />
              <h3>Email Support</h3>
              <p style={{ color: '#71717a' }}>support@zyllabus.com</p>
            </div>
            <div style={{ padding: '2rem', background: 'rgba(255,255,255,0.02)', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.05)' }}>
              <MessageSquare style={{ color: '#ec4899', marginBottom: '1rem' }} />
              <h3>Community Chat</h3>
              <p style={{ color: '#71717a' }}>Join our Discord server</p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Support;
