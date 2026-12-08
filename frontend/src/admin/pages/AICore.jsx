import React from 'react';
import { motion } from 'framer-motion';
import { Cpu, Zap, Activity, Shield, Brain, Server, Terminal as TerminalIcon } from 'lucide-react';

const AICore = () => {
  return (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="module-container">
      <div className="module-header">
        <div className="header-titles">
          <h2>AI Services Control</h2>
          <p>Monitor LLM performance, token usage, and voice synthesis status</p>
        </div>
        <div className="nexus-badge secure"><Brain size={14} /> System Stability: 100%</div>
      </div>

      <div className="detail-grid" style={{ gridTemplateColumns: '1fr 400px' }}>
        {/* Main Performance Display */}
        <div className="performance-display-panel">
          <div className="card" style={{ height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '3rem' }}>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', height: '60px', alignItems: 'center' }}>
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => (
                <motion.div 
                  key={i}
                  animate={{ height: [20, 40, 20] }}
                  transition={{ repeat: Infinity, duration: 1 + i * 0.1, ease: "easeInOut" }}
                  style={{ width: '8px', background: 'var(--admin-primary)', borderRadius: '4px', opacity: 0.6 }}
                />
              ))}
            </div>
            
            <div style={{ marginTop: '3rem', textAlign: 'center' }}>
               <p style={{ color: 'var(--admin-primary)', fontSize: '1rem', fontWeight: '600' }}>
                 Processing AI Workloads...
               </p>
               <p style={{ color: 'var(--admin-text-dim)', fontSize: '0.85rem', marginTop: '0.5rem' }}>
                 Real-time ingestion nominal. Tokens processed: 142.8M this cycle.
               </p>
            </div>
          </div>
        </div>

        {/* AI Stats/Config */}
        <div className="ai-config-panel">
          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <div className="section-heading"><Server size={18} color="var(--admin-primary)" /> Service Status</div>
            <div className="orchestrator-list" style={{ marginTop: '1rem' }}>
               <div className="info-item">
                 <span className="label">Primary Model</span>
                 <span className="value" style={{ color: 'var(--admin-primary)' }}>openai/gpt-oss-20b</span>
               </div>
               <div className="info-item">
                 <span className="label">Voice Engine</span>
                 <span className="value" style={{ color: '#8b5cf6' }}>ElevenLabs v2</span>
               </div>
               <div className="info-item">
                 <span className="label">Context Window</span>
                 <span className="value">128K Tokens</span>
               </div>
            </div>
          </div>

          <div className="nexus-stats-grid" style={{ gridTemplateColumns: '1fr', gap: '1rem' }}>
            <div className="card stat-card">
               <div className="stat-card-lbl">Processing Speed</div>
               <div className="stat-card-val">1,482 <span style={{ fontSize: '0.85rem', color: 'var(--admin-text-dim)' }}>tok/sec</span></div>
               <div className="stat-trend up">Optimal Throughput</div>
            </div>
            <div className="card stat-card">
               <div className="stat-card-lbl">Synthesis Fidelity</div>
               <div className="stat-card-val">94.1%</div>
               <div className="stat-trend up">High Quality</div>
            </div>
          </div>

          <div className="card" style={{ marginTop: '1.5rem', background: 'rgba(59, 130, 246, 0.05)' }}>
             <div className="section-heading" style={{ borderBottom: 'none' }}><TerminalIcon size={16} /> Operational Logs</div>
             <div style={{ fontSize: '0.75rem', color: 'var(--admin-text-dim)', lineHeight: '1.6' }}>
                <div>[20:42:01] Voice synthesis service synchronized.</div>
                <div>[20:42:03] Resource block #42 Approved.</div>
                <div>[20:42:05] Automated memory sweep completed.</div>
             </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default AICore;
