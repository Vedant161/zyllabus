import React, { useState, useEffect } from 'react';
import api from '../services/api';
import FileCard from '../components/FileCard';
import { ArrowRight, Loader } from 'lucide-react';
import { Link } from 'react-router-dom';

const GenericFileList = ({ title, subtitle, apiEndpoint, emptyMessage }) => {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchFiles = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await api.get(apiEndpoint);
        setFiles(res.data.files || res.data || []);
      } catch (err) {
        console.error('Failed to fetch files:', err);
        setError('Failed to load resources.');
      } finally {
        setLoading(false);
      }
    };
    fetchFiles();
  }, [apiEndpoint]);

  return (
    <div className="main-content" style={{ padding: '2rem 1rem' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: '800', color: '#0F172A', marginBottom: '0.5rem' }}>
          {title}
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1rem' }}>
          {subtitle}
        </p>
      </div>

      {loading ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)' }}>
          <Loader size={20} className="animate-spin" /> Loading files...
        </div>
      ) : error ? (
        <div style={{ color: '#EF4444' }}>{error}</div>
      ) : files.length === 0 ? (
        <div style={{
          backgroundColor: '#F8FAFC',
          border: '1px dashed #CBD5E1',
          borderRadius: '16px',
          padding: '3rem',
          textAlign: 'center'
        }}>
          <p style={{ color: '#64748B', marginBottom: '1rem' }}>{emptyMessage || "No files found."}</p>
          <Link to="/upload" style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            backgroundColor: '#3B82F6',
            color: '#FFF',
            padding: '0.75rem 1.5rem',
            borderRadius: '8px',
            textDecoration: 'none',
            fontWeight: '600'
          }}>
            Upload Something <ArrowRight size={16} />
          </Link>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1.5rem' }}>
          {files.map(file => (
            <FileCard key={file._id} file={file} />
          ))}
        </div>
      )}
    </div>
  );
};

export default GenericFileList;
