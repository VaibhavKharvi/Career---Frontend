import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Settings, Lock, CheckCircle, AlertTriangle, Loader } from 'lucide-react';

const ProfileSettings = () => {
  const { user, updateProfile, changePassword } = useAuth();

  const [name, setName] = useState('');
  const [bio, setBio] = useState('');
  const [education, setEducation] = useState('');
  const [skills, setSkills] = useState('');
  
  // Password states
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Notifications
  const [profileSuccess, setProfileSuccess] = useState('');
  const [profileError, setProfileError] = useState('');
  const [pwdSuccess, setPwdSuccess] = useState('');
  const [pwdError, setPwdError] = useState('');

  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPwd, setSavingPwd] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setBio(user.bio || '');
      setEducation(user.education || '');
      setSkills(user.skills ? user.skills.join(', ') : '');
    }
  }, [user]);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setProfileSuccess('');
    setProfileError('');
    setSavingProfile(true);

    const skillsArray = skills.split(',').map(s => s.trim()).filter(Boolean);
    const result = await updateProfile({
      name,
      bio,
      education,
      skills: skillsArray
    });

    if (result.success) {
      setProfileSuccess('Profile metadata synchronized successfully.');
    } else {
      setProfileError(result.error || 'Failed to update profile settings.');
    }
    setSavingProfile(false);
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    setPwdSuccess('');
    setPwdError('');

    if (newPassword !== confirmPassword) {
      setPwdError('Passwords do not match.');
      return;
    }

    setSavingPwd(true);
    const result = await changePassword(oldPassword, newPassword);

    if (result.success) {
      setPwdSuccess('Security password updated successfully.');
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } else {
      setPwdError(result.error || 'Incorrect old password.');
    }
    setSavingPwd(false);
  };

  return (
    <div className="page-wrapper animate-fade-in">
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 800 }}>Profile Settings</h1>
        <p style={{ color: 'var(--text-muted)' }}>Manage your personal details, career goals, and security profiles.</p>
      </div>

      <div className="dashboard-grid">
        {/* Profile Info Form */}
        <div className="db-col-6 glass-card">
          <h3 style={{ fontWeight: 700, fontSize: '1.15rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--primary)' }}>
            <Settings /> Personal Details
          </h3>

          {profileSuccess && (
            <div style={{ padding: '0.75rem', backgroundColor: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.2)', borderRadius: '8px', color: '#10b981', fontSize: '0.85rem', marginBottom: '1rem', display: 'flex', gap: '0.5rem' }}>
              <CheckCircle /> <span>{profileSuccess}</span>
            </div>
          )}
          {profileError && (
            <div style={{ padding: '0.75rem', backgroundColor: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', borderRadius: '8px', color: '#ef4444', fontSize: '0.85rem', marginBottom: '1rem', display: 'flex', gap: '0.5rem' }}>
              <AlertTriangle /> <span>{profileError}</span>
            </div>
          )}

          <form onSubmit={handleUpdateProfile}>
            <div className="form-group">
              <label>Full Name</label>
              <input 
                type="text" 
                className="input-field" 
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Highest Education</label>
              <input 
                type="text" 
                className="input-field" 
                value={education}
                onChange={(e) => setEducation(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>Declared Skills (comma-separated)</label>
              <textarea 
                className="input-field" 
                value={skills}
                onChange={(e) => setSkills(e.target.value)}
                rows={3}
              />
            </div>

            <div className="form-group">
              <label>Short Bio</label>
              <textarea 
                className="input-field" 
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                rows={4}
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '0.75rem', marginTop: '1rem' }} disabled={savingProfile}>
              {savingProfile ? <Loader className="animate-spin" size={18} /> : 'Save Profile Changes'}
            </button>
          </form>
        </div>

        {/* Change Password Form */}
        <div className="db-col-6 glass-card">
          <h3 style={{ fontWeight: 700, fontSize: '1.15rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent)' }}>
            <Lock /> Password Security
          </h3>

          {pwdSuccess && (
            <div style={{ padding: '0.75rem', backgroundColor: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.2)', borderRadius: '8px', color: '#10b981', fontSize: '0.85rem', marginBottom: '1rem', display: 'flex', gap: '0.5rem' }}>
              <CheckCircle /> <span>{pwdSuccess}</span>
            </div>
          )}
          {pwdError && (
            <div style={{ padding: '0.75rem', backgroundColor: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', borderRadius: '8px', color: '#ef4444', fontSize: '0.85rem', marginBottom: '1rem', display: 'flex', gap: '0.5rem' }}>
              <AlertTriangle /> <span>{pwdError}</span>
            </div>
          )}

          <form onSubmit={handleUpdatePassword}>
            <div className="form-group">
              <label>Current Password</label>
              <input 
                type="password" 
                placeholder="Enter current password" 
                className="input-field" 
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>New Password</label>
              <input 
                type="password" 
                placeholder="Enter new password" 
                className="input-field" 
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Confirm New Password</label>
              <input 
                type="password" 
                placeholder="Confirm new password" 
                className="input-field" 
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="btn btn-accent" style={{ width: '100%', padding: '0.75rem', marginTop: '1rem' }} disabled={savingPwd}>
              {savingPwd ? <Loader className="animate-spin" size={18} /> : 'Update Password Credentials'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ProfileSettings;
