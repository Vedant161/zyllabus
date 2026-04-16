import React from 'react';
import { motion } from 'framer-motion';
import { Shield, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

const PrivacyPolicy = () => {
  return (
    <div style={{ minHeight: '100vh', background: '#020205', color: '#ffffff', padding: '6rem 2rem' }}>
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        <Link to="/" style={{ color: '#3b82f6', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '2rem' }}>
          <ArrowLeft size={16} /> Back to Zyllabus
        </Link>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 style={{ fontSize: '3rem', fontWeight: '800', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <Shield size={40} color="#10b981" /> Privacy Policy
          </h1>
          <p style={{ color: '#a1a1aa', fontSize: '1.1rem', marginBottom: '3rem' }}>Last updated: April 2026</p>

          <section style={{ marginBottom: '3rem' }}>
            <h2 style={{ color: '#10b981', marginBottom: '1rem' }}>Data Collection</h2>
            <p style={{ color: '#d1d1d6', lineHeight: '1.8' }}>
              We collect your name, university email, and department info to provide a secure environment. Your uploaded documents are processed by our AI to generate metadata but remain your property.
            </p>
          </section>

          <section style={{ marginBottom: '3rem' }}>
            <h2 style={{ color: '#10b981', marginBottom: '1rem' }}>AI Processing</h2>
            <p style={{ color: '#d1d1d6', lineHeight: '1.8' }}>
              Our AI analysis is performed locally on our secure servers. We do not sell your academic data to third-party advertisers.
            </p>
          </section>

          <section style={{ marginBottom: '3rem' }}>
            <h2 style={{ color: '#10b981', marginBottom: '1rem' }}>Security</h2>
            <p style={{ color: '#d1d1d6', lineHeight: '1.8' }}>
              We use industry-standard encryption for all data transmissions. Access to department files is strictly limited to verified university members.
            </p>
          </section>
        </motion.div>
      </div>
    </div>
  );
};

export default PrivacyPolicy;
