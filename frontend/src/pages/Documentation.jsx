import React from 'react';
import { motion } from 'framer-motion';
import { Book, Shield, FileText, HelpCircle, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

const Documentation = () => {
  return (
    <div style={{ minHeight: '100vh', background: '#020205', color: '#ffffff', padding: '6rem 2rem' }}>
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        <Link to="/" style={{ color: '#3b82f6', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '2rem' }}>
          <ArrowLeft size={16} /> Back to Zyllabus
        </Link>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 style={{ fontSize: '3rem', fontWeight: '800', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <Book size={40} color="#3b82f6" /> Documentation
          </h1>
          <p style={{ color: '#a1a1aa', fontSize: '1.2rem', lineHeight: '1.6', marginBottom: '3rem' }}>
            Learn how to master Zyllabus and optimize your academic workflow with our comprehensive guides.
          </p>

          <section style={{ marginBottom: '3rem' }}>
            <h2 style={{ color: '#3b82f6', marginBottom: '1rem' }}>1. Getting Started</h2>
            <p style={{ color: '#d1d1d6', lineHeight: '1.8' }}>
              Zyllabus is designed to be plug-and-play. Once you register with your university email, you can immediately start uploading documents to your department's repository.
            </p>
          </section>

          <section style={{ marginBottom: '3rem' }}>
            <h2 style={{ color: '#3b82f6', marginBottom: '1rem' }}>2. AI Synthesis</h2>
            <p style={{ color: '#d1d1d6', lineHeight: '1.8' }}>
              Our AI engine automatically scans every PDF and text file you upload. It extracts key terms, generates a concise summary, and finds relevant YouTube tutorials so you don't have to.
            </p>
          </section>

          <section style={{ marginBottom: '3rem' }}>
            <h2 style={{ color: '#3b82f6', marginBottom: '1rem' }}>3. Peer Collaboration</h2>
            <p style={{ color: '#d1d1d6', lineHeight: '1.8' }}>
              Sharing is the core of Zyllabus. You can see notes from other students in your specific batch. Verified university domains ensure that the content is always relevant to your curriculum.
            </p>
          </section>
        </motion.div>
      </div>
    </div>
  );
};

export default Documentation;
