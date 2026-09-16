import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { AuthContext } from '../../context/AuthContext';
import { motion } from 'framer-motion';
import { 
  Globe, Building, Key, XCircle, Search, Plus, 
  ExternalLink, ArrowUpRight, ShieldAlert, Users, Cpu
} from 'lucide-react';

const B2BProvisioning = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [institutions, setInstitutions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [instForm, setInstForm] = useState({ 
    name: '', domain: '', licenseTier: 'Department License', 
    maxStudents: 500, aiSummaryLimit: 50000,
    contactEmail: '', address: '', isVerified: false
  });

  const fetchData = async () => {
    try {
      const { data } = await api.get('/admin/institutions');
      setInstitutions(data);
      setLoading(false);
    } catch (err) {
      console.error('Failed to fetch institutions', err);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateInstitution = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/institutions', instForm);
      setInstForm({ 
        name: '', domain: '', licenseTier: 'Department License', 
        maxStudents: 500, aiSummaryLimit: 50000,
        contactEmail: '', address: '', isVerified: false
      });
      fetchData();
    } catch (err) { 
      console.error(err); 
      alert('Error creating institution: ' + err.response?.data?.message); 
    }
  };

  const handleDeleteInst = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm('WARNING: Irreversible deprovisioning. Proceed?')) return;
    try {
      await api.delete(`/admin/institutions/${id}`);
      fetchData();
    } catch (err) { console.error(err); }
  };

  const filteredInstitutions = institutions.filter(inst => 
    inst.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    inst.domain.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return (
    <div className="nexus-loading">
      <div className="nexus-pulse-glow"><Globe size={48} /></div>
      <div className="loading-text">LOADING_INSTITUTIONS</div>
    </div>
  );

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="module-container">
      <div className="module-header">
        <div className="header-titles">
          <h2>B2B Provisioning Hub</h2>
          <p>Enterprise institutional management and multi-tenant domain provisioning</p>
        </div>
        <div className="header-actions" style={{ display: 'flex', gap: '1rem' }}>
          <div className="nexus-badge secure" style={{ padding: '0.6rem 1rem' }}>
             <Globe size={14} />
             <span>{institutions.length} PARTNERS CONNECTED</span>
          </div>
        </div>
      </div>

      <div className="nexus-stats-grid" style={{ marginBottom: '1rem' }}>
        <div className="card stat-card pulse">
          <div className="stat-card-lbl">Allocated Seats</div>
          <div className="stat-card-val">{institutions.reduce((acc, curr) => acc + curr.maxStudents, 0)}</div>
          <div className="stat-trend up">Total Capacity</div>
        </div>
        <div className="card stat-card">
          <div className="stat-card-lbl">AI Token Pool</div>
          <div className="stat-card-val">{(institutions.reduce((acc, curr) => acc + curr.aiSummaryLimit, 0) / 1000000).toFixed(1)}M</div>
          <div className="stat-trend up">Monthly Credits</div>
        </div>
        <div className="card stat-card">
          <div className="stat-card-lbl">Active Domains</div>
          <div className="stat-card-val">{institutions.length}</div>
          <div className="stat-trend up">Verified Gateways</div>
        </div>
        <div className="card stat-card">
          <div className="stat-card-lbl">Network Uptime</div>
          <div className="stat-card-val">99.98%</div>
          <div className="stat-trend up">Enterprise SLA</div>
        </div>
      </div>

      <div className="b2b-layout-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 400px', gap: '2rem' }}>
        {/* Left: Search and List */}
        <div className="b2b-content-main">
          <div className="card" style={{ background: 'transparent', border: 'none', padding: 0, marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
              <div className="cyber-input" style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0 1.25rem' }}>
                <Search size={18} color="var(--admin-text-dim)" />
                <input 
                  type="text" 
                  placeholder="Query by institution name or domain gateway..." 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={{ background: 'transparent', border: 'none', color: 'inherit', outline: 'none', width: '100%', padding: '0.9rem 0', fontSize: '0.95rem' }}
                />
              </div>
            </div>
          </div>

          <div className="b2b-grid">
            {filteredInstitutions.map(inst => (
              <div key={inst._id} className="card inst-license-card" onClick={() => navigate(`/admin/b2b/${inst._id}`)} style={{ position: 'relative', overflow: 'hidden' }}>
                <div className="card-glare"></div>
                <div className="inst-header">
                  <div className="inst-title">
                    <h3 style={{ fontSize: '1.2rem' }}>{inst.name}</h3>
                    <div className="inst-domain" style={{ opacity: 0.8 }}>{inst.domain}</div>
                  </div>
                  <div className={`inst-tier-badge ${
                    inst.licenseTier === 'Department License' ? 'tier-dept' : 
                    inst.licenseTier === 'Campus License' ? 'tier-campus' : 'tier-group'
                  }`}>
                    {inst.licenseTier}
                  </div>
                </div>

                <div className="inst-metrics" style={{ background: 'rgba(255,255,255,0.02)', margin: '1.5rem 0' }}>
                  <div className="metric-box">
                    <span className="label">Student Seats</span>
                    <span className="value" style={{ color: 'var(--admin-primary)' }}>{inst.maxStudents}</span>
                  </div>
                  <div className="metric-box">
                    <span className="label">AI Capacity</span>
                    <span className="value">{(inst.aiSummaryLimit / 1000).toFixed(0)}K</span>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto' }}>
                  <div className="user-id-cell">
                    <div className="user-avatar-mini" style={{ width: '28px', height: '28px' }}>
                      {inst.adminId?.name?.substring(0,1) || <ShieldAlert size={14} />}
                    </div>
                    <span style={{ fontSize: '0.8rem', color: 'var(--admin-text-dim)' }}>
                      {inst.adminId?.name || 'Root Not Set'}
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button onClick={(e) => { e.stopPropagation(); navigate(`/admin/b2b/${inst._id}`); }} className="cyber-btn" style={{ padding: '0.5rem', borderRadius: '8px' }}>
                      <ArrowUpRight size={14} />
                    </button>
                    {['Admin', 'SuperAdmin', 'System Root'].includes(user.role) && (
                      <button onClick={(e) => handleDeleteInst(inst._id, e)} className="cyber-btn danger" style={{ padding: '0.5rem', borderRadius: '8px' }}>
                        <XCircle size={14} />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}

            {filteredInstitutions.length === 0 && (
              <div className="card empty-state-card" style={{ gridColumn: '1 / -1', padding: '6rem 2rem', textAlign: 'center', borderStyle: 'dashed' }}>
                <div style={{ marginBottom: '1.5rem', opacity: 0.3 }}>
                  <Building size={64} />
                </div>
                <h3 style={{ color: 'var(--admin-text-dim)' }}>NO_INSTITUTIONS_MATCH_QUERY</h3>
                <p style={{ color: 'var(--admin-text-dim)', fontSize: '0.9rem', marginTop: '0.5rem' }}>
                  Verify your domain gateway search parameters or provision a new institutional partner.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Right: Registration Panel */}
        <div className="b2b-form-side">
          <div className="card" style={{ borderTop: '4px solid var(--admin-primary)', position: 'sticky', top: '2rem' }}>
            <div className="section-heading" style={{ marginBottom: '2rem' }}>
              <Plus size={18} color="var(--admin-primary)" /> Provision Partner
            </div>
            <form onSubmit={handleCreateInstitution} className="cyber-form" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div className="cyber-input-wrap">
                <label>Institution Identity</label>
                <input 
                  type="text" 
                  placeholder="Full Legal Name" 
                  required 
                  value={instForm.name} 
                  onChange={e => setInstForm({...instForm, name: e.target.value})} 
                  className="cyber-input" 
                />
              </div>

              <div className="cyber-input-wrap">
                <label>Domain Gateway</label>
                <input 
                  type="text" 
                  placeholder="domain.edu" 
                  required 
                  value={instForm.domain} 
                  onChange={e => setInstForm({...instForm, domain: e.target.value})} 
                  className="cyber-input" 
                />
              </div>

              <div className="cyber-input-wrap">
                <label>License Tier</label>
                <select 
                  value={instForm.licenseTier} 
                  onChange={e => setInstForm({...instForm, licenseTier: e.target.value})} 
                  className="cyber-input"
                >
                  <option value="Department License">Department License (Local)</option>
                  <option value="Campus License">Campus License (Wide)</option>
                  <option value="Institution Group">Institution Group (Enterprise)</option>
                </select>
              </div>

              <div className="form-row" style={{ display: 'flex', gap: '1rem' }}>
                <div className="cyber-input-wrap" style={{ flex: 1 }}>
                  <label>Student Seats</label>
                  <input 
                    type="number" 
                    required 
                    value={instForm.maxStudents} 
                    onChange={e => setInstForm({...instForm, maxStudents: Number(e.target.value)})} 
                    className="cyber-input" 
                  />
                </div>
                <div className="cyber-input-wrap" style={{ flex: 1 }}>
                  <label>AI Tokens</label>
                  <input 
                    type="number" 
                    required 
                    value={instForm.aiSummaryLimit} 
                    onChange={e => setInstForm({...instForm, aiSummaryLimit: Number(e.target.value)})} 
                    className="cyber-input" 
                  />
                </div>
              </div>

              <div className="card" style={{ background: 'rgba(59, 130, 246, 0.05)', padding: '1rem', border: '1px solid var(--admin-primary-glow)' }}>
                <p style={{ fontSize: '0.75rem', color: 'var(--admin-text-dim)', margin: 0, lineHeight: '1.4' }}>
                  <ShieldAlert size={12} style={{ marginRight: '0.4rem' }} />
                  Provisioning a new domain immediately enables white-listed authentication for all matching email signatures.
                </p>
              </div>

              <button type="submit" className="cyber-btn" style={{ marginTop: '0.5rem', width: '100%', padding: '1rem' }}>
                <Plus size={18} /> INITIALIZE_PROVISION
              </button>
            </form>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default B2BProvisioning;
