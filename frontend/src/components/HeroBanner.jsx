import React, { useState, useEffect, useRef } from 'react';
import { Search, FileText, FlaskConical, GraduationCap, Bookmark } from 'lucide-react';

const HeroBanner = () => {
  const [isMac, setIsMac] = useState(false);
  const searchInputRef = useRef(null);

  useEffect(() => {
    // Detect if the user is on a Mac
    setIsMac(navigator.userAgent.toUpperCase().indexOf('MAC') >= 0);

    const handleKeyDown = (e) => {
      // Check for Ctrl+K or Cmd+K
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div style={{
      backgroundColor: '#EEF4FF',
      borderRadius: '24px',
      padding: '3.5rem 4rem',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      position: 'relative',
      overflow: 'hidden',
      marginBottom: '3rem'
    }}>
      <div style={{ maxWidth: '650px', zIndex: 10 }}>
        {/* Cursive text */}
        <div style={{
          color: '#64748B',
          fontFamily: '"Caveat", cursive, sans-serif',
          fontSize: '1.4rem',
          transform: 'rotate(-5deg)',
          marginBottom: '1rem',
          display: 'flex',
          alignItems: 'flex-start',
          gap: '0.5rem',
        }}>
          <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.1 }}>
            <span>Your</span>
            <span>Academic Companion</span>
          </div>
          <svg width="30" height="30" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ transform: 'rotate(10deg)', marginTop: '15px', marginLeft: '-5px' }}>
            <path d="M10 30 C 15 15, 25 15, 35 25" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" fill="none"/>
            <path d="M25 25 L 35 25 L 35 15" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
          </svg>
        </div>
        
        {/* Main Heading */}
        <h1 style={{ 
          fontSize: '3.5rem', 
          fontWeight: '900', 
          color: '#0F172A',
          lineHeight: 1.15,
          marginBottom: '1rem',
          letterSpacing: '-0.02em'
        }}>
          Find the <span style={{ color: '#2563EB' }}>right resources,</span><br/>for every step of your journey.
        </h1>
        
        {/* Sub Heading */}
        <p style={{ fontSize: '1.1rem', color: '#475569', lineHeight: 1.6, maxWidth: '550px', marginBottom: '2.5rem' }}>
          Access verified notes, lab manuals, previous year papers, and curated study material — all in one place.
        </p>
        
        {/* Search Bar */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          backgroundColor: '#FFFFFF',
          borderRadius: '16px',
          padding: '0.5rem 0.5rem 0.5rem 1.25rem',
          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)',
          marginBottom: '2.5rem',
          border: '1px solid #E2E8F0',
          width: '100%',
          maxWidth: '650px',
          transition: 'border-color 0.2s ease',
        }}
        onFocus={(e) => e.currentTarget.style.borderColor = '#3b82f6'}
        onBlur={(e) => e.currentTarget.style.borderColor = '#E2E8F0'}
        >
          <Search size={22} color="#94A3B8" style={{ minWidth: '22px' }} />
          <input
            ref={searchInputRef}
            type="text"
            placeholder="Search subjects, topics, notes or uploads..."
            style={{
              flex: 1,
              border: 'none',
              outline: 'none',
              padding: '0.75rem 1rem',
              fontSize: '1rem',
              color: '#0F172A',
              backgroundColor: 'transparent'
            }}
          />
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#F8FAFC',
            color: '#64748B',
            padding: '0.4rem 0.75rem',
            borderRadius: '8px',
            fontSize: '0.85rem',
            fontWeight: '600',
            marginLeft: '0.5rem',
            border: '1px solid #E2E8F0',
            whiteSpace: 'nowrap',
            boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
          }}>
            {isMac ? '⌘ K' : 'Ctrl K'}
          </div>
        </div>
        
        {/* Feature Chips */}
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <FeatureChip 
            icon={<FileText size={20} color="#2563EB" />} 
            bgColor="#EFF6FF" 
            title="Notes & PDFs" 
            subtitle="Study smarter" 
          />
          <FeatureChip 
            icon={<FlaskConical size={20} color="#16A34A" />} 
            bgColor="#F0FDF4" 
            title="Lab Manuals" 
            subtitle="Hands-on learning" 
          />
          <FeatureChip 
            icon={<GraduationCap size={20} color="#9333EA" />} 
            bgColor="#FAF5FF" 
            title="Previous Papers" 
            subtitle="Be exam ready" 
          />
          <FeatureChip 
            icon={<Bookmark size={20} color="#DC2626" />} 
            bgColor="#FEF2F2" 
            title="Curated Content" 
            subtitle="Quality resources" 
          />
        </div>
      </div>
      
      {/* Right Image Container */}
      <div style={{ position: 'absolute', right: '0', bottom: '0', height: '100%', width: '50%', zIndex: 1, pointerEvents: 'none' }}>
        <img 
          src="/hero-illustration.jpg" 
          alt="Student Studying" 
          style={{ 
            height: '100%', 
            width: '100%',
            objectFit: 'cover',
            objectPosition: 'left center',
            mixBlendMode: 'multiply'
          }} 
        />
      </div>
    </div>
  );
};

const FeatureChip = ({ icon, bgColor, title, subtitle }) => (
  <div style={{
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    backgroundColor: '#FFFFFF',
    padding: '0.5rem 1.25rem 0.5rem 0.5rem',
    borderRadius: '16px',
    border: '1px solid #E2E8F0',
    boxShadow: '0 1px 2px rgba(0,0,0,0.02)',
  }}>
    <div style={{
      backgroundColor: bgColor,
      width: '40px',
      height: '40px',
      borderRadius: '12px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    }}>
      {icon}
    </div>
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      <span style={{ fontSize: '0.85rem', fontWeight: '700', color: '#0F172A', lineHeight: 1.2 }}>{title}</span>
      <span style={{ fontSize: '0.75rem', color: '#64748B', marginTop: '0.1rem' }}>{subtitle}</span>
    </div>
  </div>
);

export default HeroBanner;
