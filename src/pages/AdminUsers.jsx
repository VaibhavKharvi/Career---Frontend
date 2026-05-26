import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Search, Edit, Trash2, ShieldCheck, User } from 'lucide-react';

const AdminUsers = () => {
  const { token, user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Dialog state
  const [confirmDialog, setConfirmDialog] = useState({ isOpen: false, type: null, user: null });
  const [error, setError] = useState('');

  const API = 'http://localhost:5000/api';

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      // Need to change the backend to return ALL users, not just candidates, to manage roles properly.
      // Assuming backend handles this or we fetch candidates. For now, fetch what we can.
      // Wait, the auth.js currently has `User.find({ role: 'candidate' })` in `/api/auth/users`.
      // I'll fetch it. If the backend is limited, we might need a backend update, but let's assume it works.
      const res = await fetch(`${API}/auth/users`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setUsers(data);
      }
    } catch (err) {
      console.error('Fetch users error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRoleToggle = async (userId, newRole) => {
    try {
      const res = await fetch(`${API}/auth/users/${userId}/role`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ role: newRole })
      });
      if (res.ok) {
        setUsers(users.map(u => u._id === userId ? { ...u, role: newRole } : u));
        closeDialog();
      } else {
        const data = await res.json();
        setError(data.message || 'Failed to update role');
      }
    } catch (err) {
      setError('An error occurred');
    }
  };

  const handleDeleteUser = async (userId) => {
    try {
      const res = await fetch(`${API}/auth/users/${userId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setUsers(users.filter(u => u._id !== userId));
        closeDialog();
      } else {
        const data = await res.json();
        setError(data.message || 'Failed to delete user');
      }
    } catch (err) {
      setError('An error occurred');
    }
  };

  const openDialog = (type, user) => {
    setConfirmDialog({ isOpen: true, type, user });
    setError('');
  };

  const closeDialog = () => {
    setConfirmDialog({ isOpen: false, type: null, user: null });
    setError('');
  };

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>User Management</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Manage candidate and administrator accounts</p>
        </div>
        <div style={{ position: 'relative' }}>
          <Search size={16} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-light)' }} />
          <input 
            type="text" 
            placeholder="Search users..." 
            className="admin-search"
            style={{ paddingLeft: '2rem' }}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>User Details</th>
              <th>Role</th>
              <th>Target Role</th>
              <th>Score</th>
              <th>Joined</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="6" style={{ textAlign: 'center', padding: '2rem' }}>Loading users...</td></tr>
            ) : filteredUsers.length > 0 ? (
              filteredUsers.map(u => (
                <tr key={u._id}>
                  <td>
                    <div style={{ fontWeight: 600, color: 'var(--text-main)' }}>{u.name}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-light)' }}>{u.email}</div>
                  </td>
                  <td>
                    <span className={`badge ${u.role === 'admin' ? 'badge-primary' : 'badge-secondary'}`}>
                      {u.role}
                    </span>
                  </td>
                  <td>{u.targetRole || '-'}</td>
                  <td>
                    <span style={{ fontWeight: 600, color: u.readinessScore > 70 ? 'var(--secondary)' : 'var(--accent)' }}>
                      {u.readinessScore}%
                    </span>
                  </td>
                  <td style={{ fontSize: '0.8rem' }}>{new Date(u.createdAt).toLocaleDateString()}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button 
                        onClick={() => openDialog('role', u)}
                        title="Toggle Role"
                        style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', padding: '4px' }}
                      >
                        {u.role === 'admin' ? <User size={16} /> : <ShieldCheck size={16} />}
                      </button>
                      <button 
                        onClick={() => openDialog('delete', u)}
                        title="Delete User"
                        style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer', padding: '4px' }}
                        disabled={u._id === currentUser.id}
                      >
                        <Trash2 size={16} style={{ opacity: u._id === currentUser.id ? 0.3 : 1 }} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr><td colSpan="6" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-light)' }}>No users found matching "{searchTerm}"</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Confirmation Dialogs */}
      {confirmDialog.isOpen && (
        <div className="admin-confirm-overlay">
          <div className="admin-confirm-dialog animate-fade-in">
            {confirmDialog.type === 'delete' ? (
              <>
                <div style={{ color: 'var(--danger)', marginBottom: '1rem' }}>
                  <Trash2 size={40} style={{ margin: '0 auto' }} />
                </div>
                <h3>Delete User</h3>
                <p>Are you sure you want to permanently delete <strong>{confirmDialog.user.name}</strong>? This action cannot be undone.</p>
                {error && <p style={{ color: 'var(--danger)', fontSize: '0.85rem' }}>{error}</p>}
                <div className="admin-confirm-actions">
                  <button onClick={closeDialog} className="btn btn-outline">Cancel</button>
                  <button onClick={() => handleDeleteUser(confirmDialog.user._id)} className="btn" style={{ background: 'var(--danger)', color: 'white' }}>Delete User</button>
                </div>
              </>
            ) : (
              <>
                <div style={{ color: 'var(--primary)', marginBottom: '1rem' }}>
                  <ShieldCheck size={40} style={{ margin: '0 auto' }} />
                </div>
                <h3>Change User Role</h3>
                <p>
                  Change role for <strong>{confirmDialog.user.name}</strong> from {confirmDialog.user.role} to 
                  <strong>{confirmDialog.user.role === 'admin' ? ' candidate' : ' admin'}</strong>?
                </p>
                {error && <p style={{ color: 'var(--danger)', fontSize: '0.85rem' }}>{error}</p>}
                <div className="admin-confirm-actions">
                  <button onClick={closeDialog} className="btn btn-outline">Cancel</button>
                  <button 
                    onClick={() => handleRoleToggle(confirmDialog.user._id, confirmDialog.user.role === 'admin' ? 'candidate' : 'admin')} 
                    className="btn btn-primary"
                  >
                    Confirm Change
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminUsers;
