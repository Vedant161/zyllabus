import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  Download,
  Bookmark,
  Eye,
  Sparkles,
  ExternalLink,
  Calendar,
} from 'lucide-react';
import api from '../../services/api';
import { getFilePath } from '../../utils/fileUrl';
import { useToast } from '../../context/ToastContext';

const ResourceCard = ({
  file,
  isBookmarked: initialBookmarked = false,
  onBookmarkToggle,
  onPreview,
}) => {
  const { toast } = useToast();
  const [bookmarked, setBookmarked] = useState(initialBookmarked);
  const [downloading, setDownloading] = useState(false);

  const handleBookmark = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      const res = await api.post(`/auth/bookmarks/${file._id}`);
      const next = res.data?.bookmarked ?? !bookmarked;
      setBookmarked(next);
      toast(next ? 'Saved to Bookmarks' : 'Removed from Bookmarks', 'success');
      if (onBookmarkToggle) onBookmarkToggle(file._id, next);
    } catch {
      toast('Could not update bookmark', 'error');
    }
  };

  const handleDownload = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDownloading(true);
    try {
      await api.post(`/files/${file._id}/download`).catch(() => {});
      if (file.fileUrl) {
        window.open(file.fileUrl, '_blank', 'noopener,noreferrer');
      } else {
        toast('File URL unavailable', 'warning');
      }
    } finally {
      setDownloading(false);
    }
  };

  const subjectCode = file.subject?.code || file.subjectCode;
  const uploadDate = file.createdAt
    ? new Date(file.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
    : '';
  const hasAiSummary = Boolean(file.aiSummary || file.summary);

  return (
    <div
      className="zy-card zy-card-interactive"
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '0.8rem',
        height: '100%',
      }}
    >
      {/* Top Row: Category & Subject */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
          <span className="zy-badge zy-badge-blue">{file.fileType || 'Resource'}</span>
          {subjectCode && (
            <span className="zy-badge" style={{ fontFamily: 'var(--font-mono)' }}>{subjectCode}</span>
          )}
          {file.semester && (
            <span className="zy-badge">Sem {file.semester}</span>
          )}
        </div>
        {hasAiSummary && (
          <span className="zy-badge zy-badge-purple" title="AI Summary Available">
            <Sparkles size={12} /> AI Summary
          </span>
        )}
      </div>

      {/* Title & Description */}
      <Link to={getFilePath(file)} style={{ textDecoration: 'none' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.65rem' }}>
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: '10px',
              backgroundColor: 'var(--bg-secondary)',
              color: 'var(--primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              marginTop: '0.1rem',
            }}
          >
            <FileText size={18} />
          </div>
          <div style={{ minWidth: 0 }}>
            <h3
              style={{
                fontSize: '1rem',
                fontWeight: 700,
                color: 'var(--text-primary)',
                marginBottom: '0.25rem',
                lineHeight: 1.35,
              }}
            >
              {file.title}
            </h3>
            <p
              style={{
                fontSize: '0.82rem',
                color: 'var(--text-secondary)',
                margin: 0,
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
              }}
            >
              {file.aiSummary || file.description || 'Verified academic study material.'}
            </p>
          </div>
        </div>
      </Link>

      {/* Metadata */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '0.75rem',
          fontSize: '0.76rem',
          color: 'var(--text-muted)',
          marginTop: 'auto',
        }}
      >
        <span>By {file.uploader?.name || file.uploadedBy?.name || 'Faculty'}</span>
        {uploadDate && (
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
            <Calendar size={12} /> {uploadDate}
          </span>
        )}
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', marginLeft: 'auto' }}>
          <Eye size={13} /> {file.views || 0}
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
          <Download size={13} /> {file.downloads || 0}
        </span>
      </div>

      {/* Actions */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.45rem',
          paddingTop: '0.7rem',
          borderTop: '1px solid var(--border)',
        }}
      >
        <Link to={getFilePath(file)} className="zy-btn zy-btn-soft zy-btn-sm" style={{ flex: 1 }}>
          View Details
        </Link>
        {onPreview && (
          <button
            type="button"
            className="zy-btn zy-btn-secondary zy-btn-sm"
            onClick={() => onPreview(file)}
            title="Quick Preview"
          >
            <ExternalLink size={14} /> Preview
          </button>
        )}
        <button
          type="button"
          className="zy-icon-btn"
          style={{ width: 32, height: 32 }}
          onClick={handleDownload}
          disabled={downloading}
          title="Download"
          aria-label="Download resource"
        >
          <Download size={15} />
        </button>
        <button
          type="button"
          className="zy-icon-btn"
          style={{
            width: 32,
            height: 32,
            color: bookmarked ? 'var(--primary)' : 'var(--text-secondary)',
            backgroundColor: bookmarked ? 'var(--bg-secondary)' : 'var(--surface)',
          }}
          onClick={handleBookmark}
          title={bookmarked ? 'Remove bookmark' : 'Bookmark'}
          aria-label="Bookmark resource"
        >
          <Bookmark size={15} fill={bookmarked ? 'currentColor' : 'none'} />
        </button>
      </div>
    </div>
  );
};

export default ResourceCard;
