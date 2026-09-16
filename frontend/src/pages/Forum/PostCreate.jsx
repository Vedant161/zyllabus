import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AlignLeft, Link as LinkIcon, Image as ImageIcon } from 'lucide-react';
import api from '../../services/api';
const PostCreate = () => {
  const { communityName } = useParams();
  const navigate = useNavigate();
  const [community, setCommunity] = useState(null);
  
  const [postType, setPostType] = useState('text'); // text, link, media
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [fileToUpload, setFileToUpload] = useState(null);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    // Fetch community to get its ID
    const fetchCommunity = async () => {
      try {
        const res = await api.get(`/forum/communities/${communityName}`);
        setCommunity(res.data);
      } catch (err) {
        setError('Community not found');
      }
    };
    fetchCommunity();
  }, [communityName]);

  const handleFileChange = (e) => {
    setFileToUpload(e.target.files[0]);
  };

  const uploadToS3 = async (file) => {
    const res = await api.get(`/s3/presigned-url?fileName=${encodeURIComponent(file.name)}&fileType=${encodeURIComponent(file.type)}&folder=forum_media`);
    const { presignedUrl, publicUrl } = res.data;

    const uploadRes = await fetch(presignedUrl, {
      method: 'PUT',
      headers: {
        'Content-Type': file.type,
      },
      body: file
    });

    if (!uploadRes.ok) {
      throw new Error('Failed to upload file to S3');
    }

    return publicUrl;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!community) return;

    setLoading(true);
    setError('');

    try {
      let uploadedMediaUrl = '';

      if (postType === 'media') {
        if (!fileToUpload) throw new Error('Please select an image/file');
        uploadedMediaUrl = await uploadToS3(fileToUpload);
      }

      const payload = {
        communityId: community._id,
        title,
        body: postType !== 'link' ? body : '',
        type: postType,
        linkUrl: postType === 'link' ? linkUrl : '',
        mediaUrl: uploadedMediaUrl
      };

      const res = await api.post('/forum/posts', payload);
      navigate(`/forum/c/${community.name}/p/${res.data._id}`);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to create post');
    } finally {
      setLoading(false);
    }
  };

  if (!community && !error) return <div style={{ paddingTop: '8rem', textAlign: 'center', color: 'var(--text-muted)' }}>Loading...</div>;
  if (error && !community) return <div style={{ paddingTop: '8rem', textAlign: 'center', color: '#ef4444' }}>{error}</div>;

  return (
    <div style={{ paddingTop: '6rem', paddingBottom: '6rem', minHeight: '100vh', background: 'var(--bg-main)' }}>
      <div className="container" style={{ maxWidth: '800px' }}>
        <h1 style={{ fontSize: '1.8rem', fontWeight: '800', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          Create a post in <span style={{ color: 'var(--primary-color)' }}>c/{community.name}</span>
        </h1>

        <div className="card" style={{ padding: '0', overflow: 'hidden' }}>
          {/* Tabs */}
          <div style={{ display: 'flex', borderBottom: '1px solid var(--glass-border)' }}>
            <button 
              type="button"
              onClick={() => setPostType('text')}
              style={{ flex: 1, padding: '1rem', background: postType === 'text' ? 'var(--bg-glass-strong)' : 'transparent', border: 'none', borderBottom: postType === 'text' ? '2px solid var(--primary-color)' : '2px solid transparent', color: postType === 'text' ? 'var(--primary-color)' : 'var(--text-muted)', fontWeight: 'bold', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', cursor: 'pointer' }}
            >
              <AlignLeft size={18} /> Post
            </button>
            <button 
              type="button"
              onClick={() => setPostType('media')}
              style={{ flex: 1, padding: '1rem', background: postType === 'media' ? 'var(--bg-glass-strong)' : 'transparent', border: 'none', borderBottom: postType === 'media' ? '2px solid var(--primary-color)' : '2px solid transparent', color: postType === 'media' ? 'var(--primary-color)' : 'var(--text-muted)', fontWeight: 'bold', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', cursor: 'pointer' }}
            >
              <ImageIcon size={18} /> Image & Video
            </button>
            <button 
              type="button"
              onClick={() => setPostType('link')}
              style={{ flex: 1, padding: '1rem', background: postType === 'link' ? 'var(--bg-glass-strong)' : 'transparent', border: 'none', borderBottom: postType === 'link' ? '2px solid var(--primary-color)' : '2px solid transparent', color: postType === 'link' ? 'var(--primary-color)' : 'var(--text-muted)', fontWeight: 'bold', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', cursor: 'pointer' }}
            >
              <LinkIcon size={18} /> Link
            </button>
          </div>

          <form onSubmit={handleSubmit} style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {error && <div style={{ color: '#ef4444', padding: '0.75rem', background: 'rgba(239, 68, 68, 0.1)', borderRadius: '8px' }}>{error}</div>}

            <div>
              <input 
                type="text" 
                required 
                maxLength={300}
                placeholder="Title" 
                className="input-field" 
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                style={{ width: '100%', boxSizing: 'border-box', fontWeight: 'bold', fontSize: '1.1rem' }}
              />
            </div>

            {(postType === 'text' || postType === 'media') && (
              <div>
                <textarea 
                  placeholder="Text (optional)"
                  className="input-field"
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  style={{ width: '100%', minHeight: '150px', resize: 'vertical', boxSizing: 'border-box' }}
                />
              </div>
            )}

            {postType === 'link' && (
              <div>
                <input 
                  type="url" 
                  required 
                  placeholder="Url" 
                  className="input-field" 
                  value={linkUrl}
                  onChange={(e) => setLinkUrl(e.target.value)}
                  style={{ width: '100%', boxSizing: 'border-box' }}
                />
              </div>
            )}

            {postType === 'media' && (
              <div style={{ border: '1px dashed var(--glass-border)', padding: '2rem', borderRadius: '12px', textAlign: 'center' }}>
                <input type="file" required onChange={handleFileChange} accept="image/*,video/*" style={{ color: 'var(--text-primary)' }} />
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
              <button type="button" onClick={() => navigate(-1)} className="btn btn-secondary">Cancel</button>
              <button type="submit" disabled={loading || !title} className="btn btn-primary">
                {loading ? 'Posting...' : 'Post'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default PostCreate;
