import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { User, Lock } from 'lucide-react';

const AdminSettings = () => {
  const { user, token, logout } = useAuth();
  
  const [profileForm, setProfileForm] = useState({
    name: user?.name || ''
  });
  
  const [passwordForm, setPasswordForm] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const API = 'http://localhost:5000/api';

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');

    try {
      const res = await fetch(`${API}/auth/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(profileForm)
      });
      const data = await res.json();
      if (res.ok) {
        setMessage('Profile updated successfully.');
      } else {
        setError(data.message || 'Profile update failed.');
      }
    } catch (err) {
      setError('An error occurred while updating profile.');
    }
  };

  const handlePasswordUpdate = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setError('New passwords do not match.');
      return;
    }

    try {
      const res = await fetch(`${API}/auth/change-password`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ 
          oldPassword: passwordForm.oldPassword, 
          newPassword: passwordForm.newPassword 
        })
      });
      const data = await res.json();
      if (res.ok) {
        setMessage('Password changed successfully.');
        setPasswordForm({ oldPassword: '', newPassword: '', confirmPassword: '' });
      } else {
        setError(data.message || 'Password update failed.');
      }
    } catch (err) {
      setError('An error occurred while updating password.');
    }
  };

  return (
    <div style={{ maxWidth: '800px' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Admin Settings</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Manage your administrator profile and security</p>
      </div>

      {message && <div style={{ padding: '0.85rem', background: '#e6f4ec', color: '#057642', borderRadius: '6px', marginBottom: '1.5rem', fontSize: '0.9rem', fontWeight: 500 }}>{message}</div>}
      {error && <div style={{ padding: '0.85rem', background: '#fce8e8', color: '#cc1016', borderRadius: '6px', marginBottom: '1.5rem', fontSize: '0.9rem', fontWeight: 500 }}>{error}</div>}

      <div style={{ display: 'grid', gap: '2rem' }}>
        {/* Profile Settings */}
        <div className="glass-card">
          <h2 style={{ fontSize: '1.1rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <User size={18} /> Profile Information
          </h2>
          <form onSubmit={handleProfileUpdate}>
            <div className="form-group">
              <label>Administrator Name</label>
              <input 
                type="text" 
                className="input-field" 
                value={profileForm.name} 
                onChange={e => setProfileForm({...profileForm, name: e.target.value})}
                required
              />
            </div>
            <div className="form-group">
              <label>Email Address</label>
              <input 
                type="email" 
                className="input-field" 
                value={user?.email || ''} 
                disabled
                style={{ background: '#f8fafc', color: 'var(--text-muted)' }}
              />
              <p style={{ fontSize: '0.75rem', color: 'var(--text-light)', marginTop: '0.4rem' }}>Email cannot be changed.</p>
            </div>
            <button type="submit" className="btn btn-primary">Update Profile</button>
          </form>
        </div>

        {/* Security Settings */}
        <div className="glass-card">
          <h2 style={{ fontSize: '1.1rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Lock size={18} /> Change Password
          </h2>
          <form onSubmit={handlePasswordUpdate}>
            <div className="form-group">
              <label>Current Password</label>
              <input 
                type="password" 
                className="input-field" 
                value={passwordForm.oldPassword} 
                onChange={e => setPasswordForm({...passwordForm, oldPassword: e.target.value})}
                required
              />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label>New Password</label>
                <input 
                  type="password" 
                  className="input-field" 
                  value={passwordForm.newPassword} 
                  onChange={e => setPasswordForm({...passwordForm, newPassword: e.target.value})}
                  required
                />
              </div>
              <div className="form-group">
                <label>Confirm New Password</label>
                <input 
                  type="password" 
                  className="input-field" 
                  value={passwordForm.confirmPassword} 
                  onChange={e => setPasswordForm({...passwordForm, confirmPassword: e.target.value})}
                  required
                />
              </div>
            </div>
            <button type="submit" className="btn btn-outline">Change Password</button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AdminSettings;
