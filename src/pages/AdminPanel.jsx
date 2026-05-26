import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { Users, Briefcase, FileText, Speech, TrendingUp, ArrowRight, Loader } from 'lucide-react';

const AdminPanel = () => {
  const { token } = useAuth();
  const [stats, setStats] = useState(null);
  const [activity, setActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  const API = 'http://localhost:5000/api';

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const [statsRes, activityRes] = await Promise.all([
        fetch(`${API}/admin/stats`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${API}/admin/recent-activity`, { headers: { Authorization: `Bearer ${token}` } })
      ]);
      if (statsRes.ok) setStats(await statsRes.json());
      if (activityRes.ok) setActivity(await activityRes.json());
    } catch (err) {
      console.error('Dashboard fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
        <Loader className="animate-float" size={28} style={{ color: 'var(--primary)' }} />
      </div>
    );
  }

  const statCards = stats ? [
    { label: 'Total Users', value: stats.totalUsers, icon: Users, bg: '#e8f3ff', color: '#0a66c2' },
    { label: 'Total Jobs', value: stats.totalJobs, icon: Briefcase, bg: '#e6f4ec', color: '#057642' },
    { label: 'Resume Scans', value: stats.totalResumes, icon: FileText, bg: '#fef3ec', color: '#e16b2e' },
    { label: 'Interviews', value: stats.totalInterviews, icon: Speech, bg: '#f3e8ff', color: '#7c3aed' },
    { label: 'Avg Readiness', value: `${stats.avgReadiness}%`, icon: TrendingUp, bg: '#fce8e8', color: '#cc1016' },
  ] : [];

  return (
    <div>
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Dashboard</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Platform overview and recent activity</p>
      </div>

      {/* Stats Grid */}
      <div className="admin-stats-grid">
        {statCards.map((card, i) => {
          const Icon = card.icon;
          return (
            <div key={i} className="admin-stat-card">
              <div className="admin-stat-icon" style={{ background: card.bg, color: card.color }}>
                <Icon size={20} />
              </div>
              <div className="admin-stat-info">
                <h3>{card.value}</h3>
                <p>{card.label}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
        {/* Recent Users */}
        <div className="admin-table-wrap">
          <div className="admin-table-header">
            <h2>Recent Users</h2>
            <Link to="/admin/users" style={{ fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
              View all <ArrowRight size={14} />
            </Link>
          </div>
          <table className="admin-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Joined</th>
              </tr>
            </thead>
            <tbody>
              {stats?.recentUsers?.length > 0 ? stats.recentUsers.map((u, i) => (
                <tr key={i}>
                  <td style={{ fontWeight: 600, color: 'var(--text-main)' }}>{u.name}</td>
                  <td>{u.email}</td>
                  <td style={{ fontSize: '0.8rem', color: 'var(--text-light)' }}>{new Date(u.createdAt).toLocaleDateString()}</td>
                </tr>
              )) : (
                <tr><td colSpan="3" style={{ textAlign: 'center', color: 'var(--text-light)', padding: '2rem' }}>No users yet</td></tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Recent Activity */}
        <div className="admin-table-wrap">
          <div className="admin-table-header">
            <h2>Recent Activity</h2>
            <Link to="/admin/activity" style={{ fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
              View all <ArrowRight size={14} />
            </Link>
          </div>
          <table className="admin-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Type</th>
                <th>Detail</th>
              </tr>
            </thead>
            <tbody>
              {activity.length > 0 ? activity.slice(0, 5).map((a, i) => (
                <tr key={i}>
                  <td style={{ fontWeight: 600, color: 'var(--text-main)' }}>{a.user}</td>
                  <td>
                    <span className={`badge ${a.type === 'resume' ? 'badge-accent' : 'badge-primary'}`}>
                      {a.type === 'resume' ? 'Resume' : 'Interview'}
                    </span>
                  </td>
                  <td style={{ fontSize: '0.82rem' }}>{a.detail}</td>
                </tr>
              )) : (
                <tr><td colSpan="3" style={{ textAlign: 'center', color: 'var(--text-light)', padding: '2rem' }}>No activity yet</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;
