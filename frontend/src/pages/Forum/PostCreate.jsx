import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Paperclip, Save, Send, Link as LinkIcon } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import PageHeader from '../../components/ui/PageHeader';
import RichTextEditor from '../../components/ui/RichTextEditor';
import { COMMUNITY_CATEGORIES } from './components/CommunityCategories';

const DRAFT_KEY = 'zyllabus-post-draft';

const PostCreate = () => {
  const { communityName = 'general' } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [community, setCommunity] = useState(null);
  const [communities, setCommunities] = useState([]);
  const [postType, setPostType] = useState('text');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [category, setCategory] = useState('Study Help');
  const [tags, setTags] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [fileToUpload, setFileToUpload] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const draft = localStorage.getItem(DRAFT_KEY);
    if (draft) {
      try {
        const parsed = JSON.parse(draft);
        if (parsed.title) setTitle(parsed.title);
        if (parsed.body) setBody(parsed.body);
        if (parsed.category) setCategory(parsed.category);
        if (parsed.tags) setTags(parsed.tags);
      } catch {}
    }

    api.get(`/forum/communities/${communityName}`)
      .then((res) => setCommunity(res.data))
      .catch(() => {});

    api.get('/forum/communities')
      .then((res) => {
        const list = res.data || [];
        setCommunities(list);
        if (!community && list.length > 0) setCommunity(list[0]);
      })
      .catch(() => {});
  }, [communityName]);

  const handleSaveDraft = () => {
    localStorage.setItem(DRAFT_KEY, JSON.stringify({ title, body, category, tags }));
    toast('Draft saved locally', 'info');
  };

  const uploadToS3 = async (file) => {
    const res = await api.get(
      `/s3/presigned-url?fileName=${encodeURIComponent(file.name)}&fileType=${encodeURIComponent(file.type)}&folder=forum_media`
    );
    const { presignedUrl, publicUrl } = res.data;
    const uploadRes = await fetch(presignedUrl, {
      method: 'PUT',
      headers: { 'Content-Type': file.type },
      body: file,
    });
    if (!uploadRes.ok) throw new Error('Failed to upload attachment');
    return publicUrl;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      toast('Please enter a discussion title', 'warning');
      return;
    }

    setLoading(true);
    try {
      let uploadedMediaUrl = '';
      if (fileToUpload) {
        uploadedMediaUrl = await uploadToS3(fileToUpload);
      }

      const targetCommunityId = community?._id || communities[0]?._id;
      const payload = {
        communityId: targetCommunityId,
        title: title.trim(),
        body: postType !== 'link' ? body : '',
        category,
        tags: tags.split(',').map((t) => t.trim()).filter(Boolean),
        type: uploadedMediaUrl ? 'media' : postType,
        linkUrl: postType === 'link' ? linkUrl : '',
        mediaUrl: uploadedMediaUrl,
      };

      const res = await api.post('/forum/posts', payload);
      localStorage.removeItem(DRAFT_KEY);
      toast('Discussion published!', 'success');
      navigate(`/forum/c/${community?.name || communityName}/p/${res.data._id}`);
    } catch (err) {
      toast(err.response?.data?.message || err.message || 'Failed to publish discussion', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="main-content" style={{ maxWidth: 820 }}>
      <div style={{ marginBottom: '1rem' }}>
        <Link to="/forum" className="zy-btn zy-btn-ghost zy-btn-sm" style={{ paddingLeft: 0 }}>
          <ArrowLeft size={16} /> Back to Common Room
        </Link>
      </div>

      <PageHeader
        title="Start a Discussion"
        description="Ask a question, share insights, or start a study thread with your peers."
      />

      <form onSubmit={handleSubmit} className="zy-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
        <div className="zy-grid-2">
          <div className="input-group" style={{ marginBottom: 0 }}>
            <label className="input-label">Category</label>
            <select className="zy-select" value={category} onChange={(e) => setCategory(e.target.value)}>
              {COMMUNITY_CATEGORIES.filter((c) => c !== 'All Discussions').map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div className="input-group" style={{ marginBottom: 0 }}>
            <label className="input-label">Community</label>
            <select
              className="zy-select"
              value={community?._id || ''}
              onChange={(e) => setCommunity(communities.find((c) => c._id === e.target.value) || null)}
            >
              {communities.map((c) => (
                <option key={c._id} value={c._id}>{c.displayName || c.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="input-group" style={{ marginBottom: 0 }}>
          <label className="input-label">Discussion Title</label>
          <input
            type="text"
            className="zy-input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Best strategy for DBMS normalization & indexing questions?"
            required
          />
        </div>

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            type="button"
            className={`zy-btn zy-btn-sm ${postType === 'text' ? 'zy-btn-soft' : 'zy-btn-secondary'}`}
            onClick={() => setPostType('text')}
          >
            Rich Text
          </button>
          <button
            type="button"
            className={`zy-btn zy-btn-sm ${postType === 'link' ? 'zy-btn-soft' : 'zy-btn-secondary'}`}
            onClick={() => setPostType('link')}
          >
            <LinkIcon size={14} /> Link
          </button>
        </div>

        {postType === 'link' ? (
          <div className="input-group" style={{ marginBottom: 0 }}>
            <label className="input-label">Reference URL</label>
            <input
              type="url"
              className="zy-input"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              placeholder="https://..."
              required
            />
          </div>
        ) : (
          <div className="input-group" style={{ marginBottom: 0 }}>
            <label className="input-label">Content</label>
            <RichTextEditor
              value={body}
              onChange={setBody}
              placeholder="Explain your question or share your notes..."
              minHeight={210}
            />
          </div>
        )}

        <div className="zy-grid-2">
          <div className="input-group" style={{ marginBottom: 0 }}>
            <label className="input-label">Tags (comma separated)</label>
            <input
              type="text"
              className="zy-input"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="e.g., dbms, exams, sem6"
            />
          </div>

          <div className="input-group" style={{ marginBottom: 0 }}>
            <label className="input-label">Optional Attachment</label>
            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.55rem 0.85rem',
                border: '1px dashed var(--border-strong)',
                borderRadius: 'var(--radius-sm)',
                cursor: 'pointer',
                fontSize: '0.84rem',
                color: 'var(--text-secondary)',
              }}
            >
              <Paperclip size={15} />
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {fileToUpload ? fileToUpload.name : 'Attach image or PDF'}
              </span>
              <input type="file" hidden onChange={(e) => setFileToUpload(e.target.files[0] || null)} />
            </label>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', paddingTop: '0.5rem', borderTop: '1px solid var(--border)' }}>
          <button type="button" className="zy-btn zy-btn-secondary" onClick={handleSaveDraft}>
            <Save size={15} /> Save Draft
          </button>
          <button type="submit" className="zy-btn zy-btn-primary" disabled={loading}>
            <Send size={15} /> {loading ? 'Publishing...' : 'Publish Discussion'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default PostCreate;
