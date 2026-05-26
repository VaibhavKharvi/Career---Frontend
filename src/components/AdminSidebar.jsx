import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  Users, 
  Briefcase, 
  Activity, 
  Settings, 
  LogOut, 
  ShieldCheck
} from 'lucide-react';

const AdminSidebar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = () => {
    logout();
    navigate('/admin');
  };

  const navItems = [
    { name: 'Dashboard', path: '/admin', icon: LayoutDashboard, end: true },
    { name: 'Users', path: '/admin/users', icon: Users },
    { name: 'Jobs', path: '/admin/jobs', icon: Briefcase },
    { name: 'Activity', path: '/admin/activity', icon: Activity },
    { name: 'Settings', path: '/admin/settings', icon: Settings },
  ];

  return (
    <aside className="admin-sidebar">
      <div className="admin-sidebar-header">
        <div className="admin-sidebar-logo">
          <ShieldCheck size={22} />
          <span>Admin Panel</span>
        </div>
      </div>

      <nav style={{ flex: 1 }}>
        <ul className="admin-sidebar-menu">
          {navItems.map((item, index) => {
            const Icon = item.icon;
            return (
              <li key={index}>
                <NavLink 
                  to={item.path}
                  end={item.end || false}
                  className={({ isActive }) => `admin-sidebar-link ${isActive ? 'active' : ''}`}
                >
                  <Icon size={18} />
                  <span>{item.name}</span>
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="admin-sidebar-footer">
        {user && (
          <div style={{ marginBottom: '0.75rem', padding: '0 0.5rem' }}>
            <p style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-main)' }}>{user.name}</p>
            <p style={{ fontSize: '0.72rem', color: 'var(--text-light)', fontWeight: 500 }}>Administrator</p>
          </div>
        )}
        <button 
          onClick={handleSignOut} 
          className="admin-sidebar-link"
          style={{ width: '100%', border: 'none', background: 'transparent', cursor: 'pointer', textAlign: 'left', color: 'var(--danger)' }}
        >
          <LogOut size={18} />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
};

export default AdminSidebar;
