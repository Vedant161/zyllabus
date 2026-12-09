import React from 'react';
import { ExternalLink, FileText } from 'lucide-react';

const OFFICE_EXTS = ['doc', 'docx', 'ppt', 'pptx', 'xls', 'xlsx'];
const IMAGE_EXTS = ['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg'];

function getExtension(url = '', title = '') {
  const cleanUrl = url.split('?')[0].split('#')[0];
  const fromUrl = cleanUrl.includes('.') ? cleanUrl.split('.').pop().toLowerCase() : '';
  if (fromUrl) return fromUrl;
  return title.includes('.') ? title.split('.').pop().toLowerCase() : '';
}

const DocumentPreview = ({ fileUrl, previewPdfUrl, title = 'Document', height = '560px', fallbackText }) => {
  if (!fileUrl) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
        <FileText size={28} style={{ marginBottom: '0.5rem', opacity: 0.5 }} />
        <p style={{ margin: 0 }}>{fallbackText || 'No preview available for this resource.'}</p>
      </div>
    );
  }

  const activeUrl = previewPdfUrl || fileUrl;
  const ext = getExtension(activeUrl, title);
  const isOffice = !previewPdfUrl && OFFICE_EXTS.includes(ext);
  const isImage = !previewPdfUrl && IMAGE_EXTS.includes(ext);
  const isPdf = Boolean(previewPdfUrl) || ext === 'pdf';

  if (isImage) {
    return (
      <div
        style={{
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-sm)',
          backgroundColor: 'var(--bg)',
          padding: '1rem',
          display: 'flex',
          justifyContent: 'center',
        }}
      >
        <img
          src={activeUrl}
          alt={title}
          style={{ maxWidth: '100%', maxHeight: height, objectFit: 'contain', borderRadius: '8px' }}
        />
      </div>
    );
  }

  const iframeSrc = isOffice
    ? `https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(activeUrl)}`
    : isPdf
      ? `${activeUrl.split('#')[0]}#toolbar=0&navpanes=0&scrollbar=0`
      : activeUrl;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
      <iframe
        src={iframeSrc}
        title={title}
        style={{
          width: '100%',
          height,
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-sm)',
          backgroundColor: '#FFFFFF',
        }}
      />
      {isOffice && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
          <span>Rendered via Office Document Viewer ({ext.toUpperCase()})</span>
          <a
            href={fileUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: 'var(--primary)', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '0.25rem', textDecoration: 'none' }}
          >
            Open original <ExternalLink size={12} />
          </a>
        </div>
      )}
    </div>
  );
};

export default DocumentPreview;
