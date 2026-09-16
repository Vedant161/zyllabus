import React, { useState } from 'react';
import { Calendar, UserPlus, Users, Edit2, ChevronDown, ChevronUp, Mail, Shield } from 'lucide-react';
import api from '../../services/api';

const CommunitySidebar = ({ community, onJoinToggle, isMember }) => {
  const [rulesExpanded, setRulesExpanded] = useState({});
  const [optionsExpanded, setOptionsExpanded] = useState(false);
  const [allRulesExpanded, setAllRulesExpanded] = useState(false);

  if (!community) return null;

  const toggleRule = (index) => {
    setRulesExpanded(prev => ({ ...prev, [index]: !prev[index] }));
  };

  const getRuleText = (rule) => typeof rule === 'object' ? rule : { title: rule, description: '' };

  // Generate mocked online count if not provided
  const onlineCount = community.onlineCount || Math.max(1, Math.floor(community.memberCount * 0.1));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      
      {/* About Community Card */}
      <div className="card" style={{ padding: '1rem' }}>
        <h3 style={{ fontSize: '0.85rem', marginBottom: '1rem', color: '#878A8C', fontWeight: '700', textTransform: 'uppercase' }}>
          About Community
        </h3>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
          <div style={{ width: '54px', height: '54px', borderRadius: '50%', background: '#10b981', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.75rem', fontWeight: 'bold' }}>
            {community.coverImage ? <img src={community.coverImage} alt="icon" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} /> : community.name.charAt(0).toUpperCase()}
          </div>
          <span style={{ fontWeight: '700', fontSize: '1.1rem', color: '#1c1c1c' }}>r/{community.name}</span>
        </div>

        <p style={{ fontSize: '0.9rem', color: '#1c1c1c', marginBottom: '1.5rem', lineHeight: '1.5' }}>
          {community.description}
        </p>

        <div style={{ display: 'flex', gap: '2rem', marginBottom: '1.5rem' }}>
          <div>
            <div style={{ fontWeight: '700', fontSize: '1rem', color: '#1c1c1c' }}>{community.memberCount >= 1000 ? (community.memberCount/1000).toFixed(1) + 'k' : community.memberCount}</div>
            <div style={{ fontSize: '0.75rem', color: '#878A8C' }}>Members</div>
          </div>
          <div>
            <div style={{ fontWeight: '700', fontSize: '1rem', color: '#1c1c1c', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981' }}></div>
              {onlineCount}
            </div>
            <div style={{ fontSize: '0.75rem', color: '#878A8C' }}>Online</div>
          </div>
        </div>

        <div style={{ borderTop: '1px solid #edeff1', paddingTop: '1rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#878A8C', fontSize: '0.85rem', fontWeight: '500' }}>
          <Calendar size={16} /> Created {new Date(community.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
        </div>

        <button 
          onClick={onJoinToggle}
          className={`btn ${isMember ? 'btn-secondary' : 'btn-primary'}`}
          style={{ width: '100%', marginBottom: '0.75rem', borderRadius: '9999px', fontWeight: '700' }}
        >
          {isMember ? 'Joined' : 'Join'}
        </button>

        <button 
          onClick={() => document.dispatchEvent(new CustomEvent('openCreatePostModal'))}
          className="btn btn-secondary"
          style={{ width: '100%', borderRadius: '9999px', fontWeight: '700' }}
        >
          Create Post
        </button>
      </div>

      {/* User Flair Preview */}
      <div className="card" style={{ padding: '0.75rem 1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ fontSize: '0.7rem', color: '#878A8C', textTransform: 'uppercase', fontWeight: '700', marginBottom: '0.5rem' }}>USER FLAIR PREVIEW</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
             <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: '#10b981', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: '700' }}>
                {JSON.parse(localStorage.getItem('user'))?.name?.charAt(0) || 'U'}
             </div>
             <span style={{ fontSize: '0.9rem', color: '#1c1c1c', fontWeight: '500' }}>{JSON.parse(localStorage.getItem('user'))?.name || 'User'}</span>
          </div>
        </div>
        <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#1c1c1c' }}>
          <Edit2 size={16} />
        </button>
      </div>

      {/* Community Options */}
      <div className="card" style={{ padding: '0' }}>
        <button 
          onClick={() => setOptionsExpanded(!optionsExpanded)}
          style={{ width: '100%', padding: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'transparent', border: 'none', color: '#1c1c1c', fontSize: '0.75rem', textTransform: 'uppercase', fontWeight: '700', cursor: 'pointer' }}
        >
          COMMUNITY OPTIONS
          {optionsExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
        {optionsExpanded && (
           <div style={{ padding: '0 1rem 1rem 1rem' }}>
              <div style={{ fontSize: '0.9rem', color: '#1c1c1c' }}>Community appearance</div>
           </div>
        )}
      </div>

      {/* Rules */}
      {community.rules && community.rules.length > 0 && (
        <div className="card" style={{ padding: '1rem' }}>
          <h3 style={{ fontSize: '1rem', marginBottom: '1rem', color: '#1c1c1c', fontWeight: '700' }}>
            r/{community.name} Rules
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>
            {community.rules.slice(0, allRulesExpanded ? undefined : 5).map((rule, idx) => {
              const ruleObj = getRuleText(rule);
              return (
                <div key={idx} style={{ borderBottom: idx !== community.rules.length - 1 ? '1px solid #edeff1' : 'none' }}>
                  <button 
                    onClick={() => toggleRule(idx)}
                    style={{ width: '100%', padding: '0.75rem 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'transparent', border: 'none', color: '#1c1c1c', fontSize: '0.9rem', fontWeight: '500', cursor: 'pointer', textAlign: 'left' }}
                  >
                    <span>{idx + 1}. {ruleObj.title}</span>
                    {rulesExpanded[idx] ? <ChevronUp size={16} color="#878A8C" /> : <ChevronDown size={16} color="#878A8C" />}
                  </button>
                  {rulesExpanded[idx] && ruleObj.description && (
                    <div style={{ paddingBottom: '0.75rem', fontSize: '0.85rem', color: '#4a4a4a', lineHeight: '1.4' }}>
                      {ruleObj.description}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          {community.rules.length > 5 && (
            <button 
              onClick={() => setAllRulesExpanded(!allRulesExpanded)}
              style={{ background: 'none', border: 'none', color: '#1c1c1c', fontWeight: '700', fontSize: '0.85rem', cursor: 'pointer', padding: '1rem 0 0 0' }}
            >
              {allRulesExpanded ? 'See less' : 'See more'}
            </button>
          )}
        </div>
      )}

      {/* Moderators */}
      <div className="card" style={{ padding: '1rem' }}>
        <h3 style={{ fontSize: '1rem', marginBottom: '1rem', color: '#1c1c1c', fontWeight: '700' }}>
          Moderators
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.5rem' }}>
           {community.moderators && community.moderators.map((mod, idx) => (
             <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem' }}>
                <div style={{ width: '20px', height: '20px', borderRadius: '50%', background: '#10b981', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.6rem', fontWeight: '700' }}>
                  {mod.name ? mod.name.charAt(0) : 'M'}
                </div>
                <span style={{ color: '#3b82f6', fontWeight: '500' }}>u/{mod.name || 'Mod'}</span>
                <span style={{ fontSize: '0.65rem', padding: '0.1rem 0.4rem', borderRadius: '4px', background: '#eef2ff', color: '#10b981', border: '1px solid rgba(16,185,129,0.3)', fontWeight: '700', marginLeft: 'auto' }}>Moderator</span>
             </div>
           ))}
           {/* Fallback */}
           {(!community.moderators || community.moderators.length === 0) && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem' }}>
                <div style={{ width: '20px', height: '20px', borderRadius: '50%', background: '#10b981', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.6rem', fontWeight: '700' }}>
                  {community.creator?.name ? community.creator.name.charAt(0) : 'C'}
                </div>
                <span style={{ color: '#3b82f6', fontWeight: '500' }}>u/{community.creator?.name || 'Creator'}</span>
                <span style={{ fontSize: '0.65rem', padding: '0.1rem 0.4rem', borderRadius: '4px', background: '#eef2ff', color: '#10b981', border: '1px solid rgba(16,185,129,0.3)', fontWeight: '700', marginLeft: 'auto' }}>Moderator</span>
             </div>
           )}
        </div>
        <button 
          className="btn btn-secondary"
          style={{ width: '100%', borderRadius: '9999px', fontSize: '0.9rem', display: 'flex', justifyContent: 'center', gap: '0.5rem', border: '1px solid #edeff1', color: '#1c1c1c' }}
        >
          <Mail size={16} /> Message the mods
        </button>
      </div>

    </div>
  );
};

export default CommunitySidebar;
