import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  Sparkles, 
  FileText, 
  Speech, 
  Compass, 
  ListTodo, 
  TrendingUp, 
  Milestone,
  ArrowRight,
  UserCheck,
  Bell,
  Clock
} from 'lucide-react';

const Dashboard = () => {
  const { user, token } = useAuth();
  const [activities, setActivities] = useState([]);
  const [loadingFeeds, setLoadingFeeds] = useState(true);
  const [notifications, setNotifications] = useState([
    { text: "Welcome to your AI Counselor dashboard. Try uploading a resume first!", type: "info" }
  ]);

  const API_BASE = 'http://localhost:5000/api';

  useEffect(() => {
    const fetchDashboardFeeds = async () => {
      if (!token) return;

      try {
        const [resumesRes, interviewsRes] = await Promise.all([
          fetch(`${API_BASE}/resume/history`, { headers: { 'Authorization': `Bearer ${token}` } }),
          fetch(`${API_BASE}/interview/history`, { headers: { 'Authorization': `Bearer ${token}` } })
        ]);

        let compiledLogs = [];

        if (resumesRes.ok) {
          const resumes = await resumesRes.json();
          resumes.forEach(r => {
            compiledLogs.push({
              title: `Resume scanned: ${r.fileName}`,
              desc: `Calculated ATS index of ${r.atsScore}%. Strengths: ${r.strengths.slice(0,2).join(', ')}.`,
              date: new Date(r.createdAt),
              icon: FileText,
              color: 'var(--primary)'
            });
          });
        }

        if (interviewsRes.ok) {
          const interviews = await interviewsRes.json();
          interviews.forEach(i => {
            compiledLogs.push({
              title: `Mock Interview: ${i.roleType}`,
              desc: `Graded session feedback score of ${i.score}/10. Comments: ${i.feedback.substring(0, 75)}...`,
              date: new Date(i.createdAt),
              icon: Speech,
              color: 'var(--secondary)'
            });
          });
        }

        // Sort chronologically (newest first) and slice to top 5
        compiledLogs.sort((a, b) => b.date - a.date);
        setActivities(compiledLogs.slice(0, 5));

        // Add contextual notifications based on scores
        const newestAts = compiledLogs.find(log => log.title.startsWith("Resume"));
        if (newestAts) {
          const score = parseInt(newestAts.desc.match(/\d+/)[0]);
          if (score < 70) {
            setNotifications(prev => [
              ...prev, 
              { text: `Your latest resume ATS score (${score}%) is below recommended baselines. Tap Resume Analyzer to inspect improvements.`, type: "warning" }
            ]);
          }
        }
      } catch (error) {
        console.error('Error fetching dashboard log feeds:', error);
      } finally {
        setLoadingFeeds(false);
      }
    };

    fetchDashboardFeeds();
  }, [token]);

  // Compute SVG Circle dashoffset
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const scoreVal = user ? user.readinessScore : 30;
  const strokeDashoffset = circumference - (scoreVal / 100) * circumference;

  const quickActions = [
    { name: 'ATS Resume Scorer', desc: 'Scan document structures and resolve missing keywords.', path: '/resume-analyzer', icon: FileText, color: 'var(--primary)' },
    { name: 'Career Pathways', desc: 'Evaluate match levels against top industry roles.', path: '/career-recommendations', icon: Compass, color: 'var(--secondary)' },
    { name: 'Interview Drill Coach', desc: 'Grade behavioral STAR responses and technical definitions.', path: '/interview-prep', icon: Speech, color: 'var(--accent)' },
    { name: 'Master Roadmap', desc: 'Generate customized week-by-week upskilling milestones.', path: '/roadmap', icon: Milestone, color: 'rgba(79, 70, 229, 0.8)' }
  ];

  const tasks = [
    { text: "Update profile target roles & credentials", done: user && user.targetRole ? true : false },
    { text: "Run custom ATS scanner", done: activities.some(a => a.title.startsWith("Resume")) },
    { text: "Expose missing skills gaps & prioritize", done: user && user.skills.length > 3 ? true : false },
    { text: "Achieve mock interview rating score >= 7/10", done: activities.some(a => a.title.startsWith("Mock") && a.desc.includes("/10")) }
  ];

  return (
    <div className="page-wrapper animate-fade-in">
      {/* Title block */}
      <div className="dashboard-header">
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: 800 }}>Welcome Back, {user ? user.name : 'User'}!</h1>
          <p style={{ color: 'var(--text-muted)' }}>Here is your automated career readiness forecast today.</p>
        </div>
        
        {user && user.role === 'admin' && (
          <div className="badge badge-accent animate-pulse" style={{ fontSize: '0.85rem' }}>
            System Administrator Access
          </div>
        )}
      </div>

      {/* Notifications center */}
      {notifications.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '2rem' }}>
          {notifications.map((notif, index) => (
            <div key={index} className="glass-card" style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '1rem', 
              padding: '1rem', 
              borderLeft: notif.type === 'warning' ? '4px solid var(--accent)' : '4px solid var(--primary)',
              background: 'var(--bg-sidebar)'
            }}>
              <Bell size={20} style={{ color: notif.type === 'warning' ? 'var(--accent)' : 'var(--primary)' }} />
              <p style={{ fontSize: '0.9rem', color: 'var(--text-main)' }}>{notif.text}</p>
            </div>
          ))}
        </div>
      )}

      {/* Primary Analytics Grid */}
      <div className="dashboard-grid">
        {/* Left Column: Gauge and profile progress */}
        <div className="db-col-4 glass-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '2rem 1.5rem' }}>
          <h3 style={{ fontWeight: 700, marginBottom: '1.5rem', color: 'var(--text-muted)', fontSize: '1.1rem' }}>Career Readiness Score</h3>
          
          <div className="circle-progress">
            <svg>
              <circle className="circle-progress-bg" cx="60" cy="60" r={radius} />
              <circle 
                className="circle-progress-fill" 
                cx="60" 
                cy="60" 
                r={radius} 
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
              />
            </svg>
            <div className="circle-progress-text">{scoreVal}%</div>
          </div>

          <p style={{ marginTop: '1.5rem', fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
            {scoreVal >= 80 
              ? "Outstanding index! You are highly structured and ready to apply to premium job boards." 
              : scoreVal >= 60 
                ? "Good baseline. Refining your keywords and attempting technical interview practices will boost your readiness." 
                : "Initial stage. Upload your resume and declare skills to generate custom targets."
            }
          </p>
        </div>

        {/* Center Column: Quick Action Cards */}
        <div className="db-col-8" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <h3 style={{ fontWeight: 700, color: 'var(--text-main)', fontSize: '1.2rem' }}>Quick Portals</h3>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem' }}>
            {quickActions.map((act, index) => {
              const Icon = act.icon;
              return (
                <Link key={index} to={act.path} className="glass-card hover-glow" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', padding: '1.25rem' }}>
                  <div style={{ 
                    width: '38px', 
                    height: '38px', 
                    borderRadius: '8px', 
                    background: 'var(--bg-app)', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    color: act.color,
                    border: '1px solid var(--border-color)'
                  }}>
                    <Icon size={18} />
                  </div>
                  <h4 style={{ fontWeight: 700, fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    {act.name} <ArrowRight size={14} />
                  </h4>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-light)', lineHeight: 1.4 }}>{act.desc}</p>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Lower Left: Upcoming milestones checklist */}
        <div className="db-col-6 glass-card">
          <h3 style={{ fontWeight: 700, fontSize: '1.15rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <ListTodo size={20} style={{ color: 'var(--secondary)' }} />
            Upcoming Milestones
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {tasks.map((task, index) => (
              <div key={index} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <input 
                  type="checkbox" 
                  checked={task.done} 
                  readOnly 
                  style={{ width: '18px', height: '18px', accentColor: 'var(--secondary)', cursor: 'default' }}
                />
                <span style={{ 
                  fontSize: '0.9rem', 
                  color: task.done ? 'var(--text-light)' : 'var(--text-main)', 
                  textDecoration: task.done ? 'line-through' : 'none' 
                }}>
                  {task.text}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Lower Right: Activity Timeline */}
        <div className="db-col-6 glass-card">
          <h3 style={{ fontWeight: 700, fontSize: '1.15rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Clock size={20} style={{ color: 'var(--primary)' }} />
            Recent Activity Feed
          </h3>

          {loadingFeeds ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '2rem' }}>
              <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Loading timeline records...</span>
            </div>
          ) : activities.length === 0 ? (
            <div style={{ padding: '2rem', textAlign: 'center' }}>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No recent activities logged.</p>
              <p style={{ color: 'var(--text-light)', fontSize: '0.8rem', marginTop: '0.5rem' }}>Run a resume analysis or mock interview drill to see history!</p>
            </div>
          ) : (
            <div className="timeline">
              {activities.map((act, index) => {
                const Icon = act.icon;
                return (
                  <div key={index} className="timeline-item">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                      <h4 style={{ fontWeight: 700, fontSize: '0.95rem' }}>{act.title}</h4>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-light)' }}>
                        {act.date.toLocaleDateString()}
                      </span>
                    </div>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.25rem', lineHeight: 1.4 }}>
                      {act.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
