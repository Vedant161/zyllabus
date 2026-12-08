import React, { useContext, useEffect, useState } from 'react';
import { FileText, ShieldAlert } from 'lucide-react';
import { AuthContext } from '../../context/AuthContext';

const OFFICE_EXTS = ['doc', 'docx', 'ppt', 'pptx', 'xls', 'xlsx'];
const IMAGE_EXTS = ['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg'];

function getExtension(url = '', title = '') {
  const cleanUrl = url.split('?')[0].split('#')[0];
  const fromUrl = cleanUrl.includes('.') ? cleanUrl.split('.').pop().toLowerCase() : '';
  if (fromUrl) return fromUrl;
  return title.includes('.') ? title.split('.').pop().toLowerCase() : '';
}

const DocumentPreview = ({ fileUrl, previewPdfUrl, title = 'Document', height = '560px', fallbackText }) => {
  const { user } = useContext(AuthContext);
  const [obscured, setObscured] = useState(false);

  useEffect(() => {
    const handleBlur = () => setObscured(true);
    const handleFocus = () => setObscured(false);
    const handleVisibility = () => setObscured(document.hidden);

    const handleKeyDown = (e) => {
      const key = e.key?.toLowerCase();
      if (
        e.key === 'PrintScreen' ||
        ((e.ctrlKey || e.metaKey) && (key === 'p' || key === 's')) ||
        ((e.ctrlKey || e.metaKey) && e.shiftKey && (key === 's' || key === '3' || key === '4' || key === '5'))
      ) {
        e.preventDefault();
        setObscured(true);
        setTimeout(() => setObscured(false), 1800);
      }
    };

    window.addEventListener('blur', handleBlur);
    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('keydown', handleKeyDown, true);

    return () => {
      window.removeEventListener('blur', handleBlur);
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('keydown', handleKeyDown, true);
    };
  }, []);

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

  const iframeSrc = isOffice
    ? `https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(activeUrl)}&wdPrint=0&wdEmbedCode=0`
    : isPdf
      ? `${activeUrl}#toolbar=0&navpanes=0`
      : activeUrl;

  const watermarkText = `${user?.name || 'Zyllabus'} • ${user?.email || 'Protected Preview'}`;

  return (
    <div
      onContextMenu={(e) => e.preventDefault()}
      style={{
        position: 'relative',
        userSelect: 'none',
        WebkitUserSelect: 'none',
        borderRadius: 'var(--radius-sm)',
        overflow: 'hidden',
        border: '1px solid var(--border)',
        backgroundColor: 'var(--bg)',
      }}
    >
      {isImage ? (
        <div style={{ padding: '1rem', display: 'flex', justifyContent: 'center' }}>
          <img
            src={fileUrl}
            alt={title}
            draggable={false}
            style={{
              maxWidth: '100%',
              maxHeight: height,
              objectFit: 'contain',
              borderRadius: '8px',
              filter: obscured ? 'blur(18px)' : 'none',
              transition: 'filter 0.15s ease',
            }}
          />
        </div>
      ) : (
        <iframe
          src={iframeSrc}
          title={title}
          sandbox="allow-scripts allow-same-origin"
          style={{
            width: '100%',
            height,
            border: 'none',
            display: 'block',
            backgroundColor: '#FFFFFF',
            filter: obscured ? 'blur(18px)' : 'none',
            transition: 'filter 0.15s ease',
          }}
        />
      )}

      {/* Subtle diagonal user watermark to deter unauthorized screenshots */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            transform: 'rotate(-24deg)',
            fontSize: '0.95rem',
            fontWeight: 700,
            letterSpacing: '0.08em',
            color: 'rgba(20, 33, 61, 0.08)',
            whiteSpace: 'nowrap',
            userSelect: 'none',
          }}
        >
          {watermarkText}
        </div>
      </div>

      {/* Focus-loss privacy curtain */}
      {obscured && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.72)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.5rem',
            color: '#FFFFFF',
            textAlign: 'center',
            padding: '1.5rem',
            zIndex: 5,
          }}
        >
          <ShieldAlert size={28} color="#F59E0B" />
          <div style={{ fontWeight: 700, fontSize: '1rem' }}>Preview Protected</div>
          <div style={{ fontSize: '0.84rem', color: 'rgba(255,255,255,0.8)', maxWidth: 340 }}>
            Document preview is hidden while the window is unfocused or capture shortcuts are pressed. Click back inside to resume.
          </div>
        </div>
      )}
    </div>
  );
};

export default DocumentPreview;
