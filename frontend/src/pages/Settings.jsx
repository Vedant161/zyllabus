import React, { useContext, useState } from 'react';
import { User, Bell, Shield, Palette, KeyRound } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import PageHeader from '../components/ui/PageHeader';
import CategoryTabs from '../components/ui/CategoryTabs';

const Settings = () => {
  const { user, updateProfile } = useContext(AuthContext);
  const { theme, setTheme } = useTheme();
  const { toast } = useToast();
  const [tab, setTab] = useState('account');

  const [name, setName] = useState(user?.name || '');
  const [course, setCourse] = useState(user?.course || 'B.Tech CSE');
  const [semester, setSemester] = useState(user?.semester || '6');
  const [password, setPassword] = useState('');
  const [saving, setSaving] = useState(false);

  const [prefs, setPrefs] = useState({
    emailDigest: true,
    forumReplies: true,
    eventReminders: true,
    publicProfile: true,
  });

  const handleSaveAccount = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile({ name, course, semester });
      toast('Account settings saved', 'success');
    } catch {
      toast('Failed to save settings', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    if (password.length < 6) {
      toast('Password must be at least 6 characters', 'warning');
      return;
    }
    setSaving(true);
    try {
      await updateProfile({ password });
      setPassword('');
      toast('Password updated', 'success');
    } catch {
      toast('Could not update password', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="main-content" style={{ maxWidth: 880 }}>
      <PageHeader
        title="Settings"
        description="Manage your account, notifications, privacy, and appearance preferences."
      />

      <div className="zy-card" style={{ padding: '0.7rem 1rem', marginBottom: '1.5rem' }}>
        <CategoryTabs
          tabs={[
            { id: 'account', label: 'Account', icon: User },
            { id: 'notifications', label: 'Notifications', icon: Bell },
            { id: 'privacy', label: 'Privacy', icon: Shield },
            { id: 'theme', label: 'Appearance', icon: Palette },
            { id: 'password', label: 'Password', icon: KeyRound },
          ]}
          activeTab={tab}
          onChange={setTab}
        />
      </div>

      {tab === 'account' && (
        <form onSubmit={handleSaveAccount} className="zy-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <h3 style={{ margin: 0 }}>Account & Academic Profile</h3>
          <div className="input-group" style={{ marginBottom: 0 }}>
            <label className="input-label">Full Name</label>
            <input className="zy-input" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div className="zy-grid-2">
            <div className="input-group" style={{ marginBottom: 0 }}>
              <label className="input-label">Course</label>
              <input className="zy-input" value={course} onChange={(e) => setCourse(e.target.value)} />
            </div>
            <div className="input-group" style={{ marginBottom: 0 }}>
              <label className="input-label">Semester</label>
              <input className="zy-input" value={semester} onChange={(e) => setSemester(e.target.value)} />
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button type="submit" className="zy-btn zy-btn-primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      )}

      {tab === 'notifications' && (
        <div className="zy-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <h3 style={{ margin: 0 }}>Notification Preferences</h3>
          {[
            { key: 'emailDigest', label: 'Weekly academic resource digest' },
            { key: 'forumReplies', label: 'Replies to my Common Room discussions' },
            { key: 'eventReminders', label: 'Upcoming workshop and event reminders' },
          ].map((item) => (
            <label key={item.key} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.65rem 0', borderBottom: '1px solid var(--border)' }}>
              <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>{item.label}</span>
              <input
                type="checkbox"
                checked={prefs[item.key]}
                onChange={(e) => {
                  setPrefs({ ...prefs, [item.key]: e.target.checked });
                  toast('Preference updated', 'info');
                }}
              />
            </label>
          ))}
        </div>
      )}

      {tab === 'privacy' && (
        <div className="zy-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <h3 style={{ margin: 0 }}>Privacy Settings</h3>
          <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>Show my profile on the Top Contributors leaderboard</span>
            <input
              type="checkbox"
              checked={prefs.publicProfile}
              onChange={(e) => {
                setPrefs({ ...prefs, publicProfile: e.target.checked });
                toast('Privacy setting updated', 'info');
              }}
            />
          </label>
        </div>
      )}

      {tab === 'theme' && (
        <div className="zy-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <h3 style={{ margin: 0 }}>Theme Preferences</h3>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button
              type="button"
              className={`zy-btn ${theme === 'light' ? 'zy-btn-primary' : 'zy-btn-secondary'}`}
              onClick={() => setTheme('light')}
            >
              Light Mode
            </button>
            <button
              type="button"
              className={`zy-btn ${theme === 'dark' ? 'zy-btn-primary' : 'zy-btn-secondary'}`}
              onClick={() => setTheme('dark')}
            >
              Dark Mode
            </button>
          </div>
        </div>
      )}

      {tab === 'password' && (
        <form onSubmit={handleUpdatePassword} className="zy-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <h3 style={{ margin: 0 }}>Update Password</h3>
          <div className="input-group" style={{ marginBottom: 0 }}>
            <label className="input-label">New Password</label>
            <input
              type="password"
              className="zy-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              required
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button type="submit" className="zy-btn zy-btn-primary" disabled={saving}>
              Update Password
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

export default Settings;
