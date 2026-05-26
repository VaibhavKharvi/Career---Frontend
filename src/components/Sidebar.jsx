import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  FileText, 
  Compass, 
  TrendingUp, 
  Milestone, 
  Speech, 
  MessageSquare, 
  Briefcase, 
  Settings, 
  LogOut, 
  ChevronLeft, 
  ChevronRight,
  Sparkles
} from 'lucide-react';

const Sidebar = ({ isCollapsed, setIsCollapsed }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Resume Analyzer', path: '/resume-analyzer', icon: FileText },
    { name: 'Career Recommendations', path: '/career-recommendations', icon: Compass },
    { name: 'Skill Gap Analysis', path: '/skill-gap', icon: TrendingUp },
    { name: 'Learning Roadmap', path: '/roadmap', icon: Milestone },
    { name: 'Interview Prep', path: '/interview-prep', icon: Speech },
    { name: 'Chat Assistant', path: '/chat-assistant', icon: MessageSquare },
    { name: 'Job Recommendations', path: '/jobs', icon: Briefcase },
    { name: 'Profile Settings', path: '/profile', icon: Settings },
  ];

  return (
    <aside className={`sidebar ${isCollapsed ? 'collapsed' : ''}`}>
      <div className="sidebar-header">
        {!isCollapsed && (
          <div className="sidebar-logo">
            <Sparkles size={22} />
            <span>CAREER AI</span>
          </div>
        )}
        {isCollapsed && (
          <div className="sidebar-logo" style={{ justifyContent: 'center', width: '100%' }}>
            <Sparkles size={22} />
          </div>
        )}
        <button 
          onClick={() => setIsCollapsed(!isCollapsed)} 
          style={{ background: 'transparent', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', color: 'var(--text-muted)' }}
        >
          {isCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
      </div>

      <nav style={{ flex: 1 }}>
        <ul className="sidebar-menu">
          {navItems.map((item, index) => {
            const Icon = item.icon;
            return (
              <li key={index}>
                <NavLink 
                  to={item.path} 
                  className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                >
                  <Icon size={19} />
                  {!isCollapsed && <span>{item.name}</span>}
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="sidebar-footer">
        {!isCollapsed && user && (
          <div style={{ marginBottom: '0.75rem', padding: '0 0.5rem' }}>
            <p style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-main)' }}>{user.name}</p>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-light)' }}>{user.email}</p>
          </div>
        )}
        
        <button 
          onClick={handleLogout} 
          className="sidebar-link" 
          style={{ width: '100%', border: 'none', background: 'transparent', cursor: 'pointer', textAlign: 'left', color: 'var(--danger)' }}
        >
          <LogOut size={19} />
          {!isCollapsed && <span>Sign Out</span>}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
