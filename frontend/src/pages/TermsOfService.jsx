import React from 'react';
import { motion } from 'framer-motion';
import { FileText, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

const TermsOfService = () => {
  return (
    <div style={{ minHeight: '100vh', background: '#020205', color: '#ffffff', padding: '6rem 2rem' }}>
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        <Link to="/" style={{ color: '#3b82f6', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '2rem' }}>
          <ArrowLeft size={16} /> Back to Zyllabus
        </Link>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 style={{ fontSize: '3rem', fontWeight: '800', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <FileText size={40} color="#f59e0b" /> Terms of Service
          </h1>
          <p style={{ color: '#a1a1aa', fontSize: '1.1rem', marginBottom: '3rem' }}>Effective date: April 15, 2026</p>

          <section style={{ marginBottom: '3rem' }}>
            <h2 style={{ color: '#f59e0b', marginBottom: '1rem' }}>1. User Responsibilities</h2>
            <p style={{ color: '#d1d1d6', lineHeight: '1.8' }}>
              By using Zyllabus, you agree to upload only academic-related content. Spamming, offensive material, or copyright-violating uploads are strictly prohibited and will result in immediate account termination.
            </p>
          </section>

          <section style={{ marginBottom: '3rem' }}>
            <h2 style={{ color: '#f59e0b', marginBottom: '1rem' }}>2. Academic Integrity</h2>
            <p style={{ color: '#d1d1d6', lineHeight: '1.8' }}>
              Zyllabus is a learning aid. Users are responsible for ensuring that their use of shared materials complies with their university's academic integrity policies.
            </p>
          </section>

          <section style={{ marginBottom: '3rem' }}>
            <h2 style={{ color: '#f59e0b', marginBottom: '1rem' }}>3. Service Availability</h2>
            <p style={{ color: '#d1d1d6', lineHeight: '1.8' }}>
              We strive for 99.9% uptime, but we do not guarantee uninterrupted access to the platform during scheduled maintenance or unforeseen technical issues.
            </p>
          </section>
        </motion.div>
      </div>
    </div>
  );
};

export default TermsOfService;
