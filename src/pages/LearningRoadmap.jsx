import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Milestone, Calendar, Award, Code, BookOpen, ChevronRight, Loader, AlertTriangle } from 'lucide-react';

const LearningRoadmap = () => {
  const { user, token } = useAuth();
  const location = useLocation();

  const [targetRole, setTargetRole] = useState('');
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [activeWeek, setActiveWeek] = useState(1);

  const API_BASE = 'http://localhost:5000/api';

  const careerOptions = [
    "Software Engineer (Full Stack)",
    "Data Scientist",
    "UI/UX Designer",
    "DevOps Engineer",
    "Product Manager",
    "Cybersecurity Analyst"
  ];

  useEffect(() => {
    if (location.state && location.state.targetRole) {
      setTargetRole(location.state.targetRole);
      triggerRoadmap(location.state.targetRole);
    } else if (user && user.targetRole) {
      setTargetRole(user.targetRole);
      triggerRoadmap(user.targetRole);
    } else {
      setTargetRole(careerOptions[0]);
      triggerRoadmap(careerOptions[0]);
    }
  }, [location.state, user]);

  const triggerRoadmap = async (roleName) => {
    if (!token) return;

    setLoading(true);
    setErrorMsg('');
    setReport(null);

    try {
      const response = await fetch(`${API_BASE}/career/roadmap`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ targetRole: roleName })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Roadmap generation failed.');
      }

      setReport(data);
      setActiveWeek(1);
    } catch (error) {
      console.error('Error generating roadmap:', error);
      setErrorMsg(error.message || 'Failed to generate learning path.');
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = (e) => {
    const nextRole = e.target.value;
    setTargetRole(nextRole);
    triggerRoadmap(nextRole);
  };

  return (
    <div className="page-wrapper animate-fade-in">
      <div style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: 800 }}>AI Learning Roadmap</h1>
          <p style={{ color: 'var(--text-muted)' }}>Follow structured week-by-week upskilling milestones compiled by AI.</p>
        </div>

        {/* Dropdown Selector */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <label style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-light)' }}>Change Focus Track:</label>
          <select 
            value={targetRole} 
            onChange={handleRoleChange}
            className="input-field"
            style={{ width: '280px', padding: '0.65rem' }}
          >
            {careerOptions.map((opt, idx) => (
              <option key={idx} value={opt}>{opt}</option>
            ))}
          </select>
        </div>
      </div>

      {errorMsg && (
        <div style={{ padding: '1rem', backgroundColor: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', borderRadius: '8px', color: '#ef4444', marginBottom: '1.5rem', display: 'flex', gap: '0.5rem' }}>
          <AlertTriangle /> <span>{errorMsg}</span>
        </div>
      )}

      {loading && (
        <div className="glass-card" style={{ padding: '5rem 2rem', textAlign: 'center' }}>
          <Loader className="animate-spin" size={48} style={{ color: 'var(--primary)', margin: '0 auto 2rem' }} />
          <h3 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '0.5rem' }}>Compiling Timeline</h3>
          <p style={{ color: 'var(--text-muted)' }}>Structuring weekly modules, study hours, and resource references...</p>
        </div>
      )}

      {report && !loading && (
        <div className="dashboard-grid">
          {/* Timeline side tracker */}
          <div className="db-col-4 glass-card" style={{ height: 'fit-content' }}>
            <h3 style={{ fontWeight: 700, fontSize: '1.1rem', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Calendar size={18} style={{ color: 'var(--primary)' }} />
              Upskilling Milestones
            </h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {report.roadmap.map((weekItem) => (
                <button 
                  key={weekItem.week}
                  onClick={() => setActiveWeek(weekItem.week)}
                  className={`btn ${activeWeek === weekItem.week ? 'btn-primary' : 'btn-outline'}`}
                  style={{ 
                    width: '100%', 
                    justifyContent: 'flex-start', 
                    fontSize: '0.85rem',
                    padding: '0.65rem 1rem',
                    border: activeWeek === weekItem.week ? 'none' : '1px solid var(--border-color)',
                    background: activeWeek === weekItem.week ? '' : 'transparent'
                  }}
                >
                  <span style={{ 
                    width: '20px', 
                    height: '20px', 
                    borderRadius: '50%', 
                    background: activeWeek === weekItem.week ? '#ffffff' : 'var(--border-color)', 
                    color: activeWeek === weekItem.week ? 'var(--primary)' : 'var(--text-muted)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '0.75rem',
                    fontWeight: 'bold',
                    flexShrink: 0
                  }}>
                    {weekItem.week}
                  </span>
                  <span style={{ textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                    Week {weekItem.week} Objectives
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Details Content pane */}
          <div className="db-col-8 glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {(() => {
              const weekData = report.roadmap.find(w => w.week === activeWeek);
              if (!weekData) return null;
              return (
                <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                  <div style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '1.25rem' }}>
                    <div className="badge badge-accent" style={{ marginBottom: '0.5rem' }}>
                      Milestone {weekData.week} of {report.weeksCount}
                    </div>
                    <h2 style={{ fontSize: '1.5rem', fontWeight: 800 }}>{weekData.title}</h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginTop: '0.5rem', lineHeight: 1.5 }}>
                      {weekData.objective}
                    </p>
                  </div>

                  {/* Daily recommended activities */}
                  <div>
                    <h3 style={{ fontWeight: 700, fontSize: '1.1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--primary)' }}>
                      <Calendar size={18} /> Recommended Daily Routine
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                      {weekData.dailyTasks.map((task, idx) => (
                        <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', padding: '0.75rem', background: 'rgba(255, 255, 255, 0.01)', border: '1px solid var(--border-color)', borderRadius: '8px' }}>
                          <ChevronRight size={18} style={{ color: 'var(--secondary)', flexShrink: 0, marginTop: '2px' }} />
                          <span style={{ fontSize: '0.9rem', color: 'var(--text-main)', lineHeight: 1.5 }}>{task}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Reference Course node links */}
                  <div>
                    <h3 style={{ fontWeight: 700, fontSize: '1.1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--secondary)' }}>
                      <BookOpen size={18} /> Direct Reference Channels
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                      {weekData.resources.map((res, idx) => (
                        <a 
                          key={idx} 
                          href={res.link} 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="glass-card hover-glow" 
                          style={{ 
                            display: 'flex', 
                            justifyContent: 'space-between', 
                            alignItems: 'center', 
                            padding: '0.75rem 1rem', 
                            fontSize: '0.9rem',
                            border: '1px solid var(--border-color)',
                            borderRadius: '8px'
                          }}
                        >
                          <div>
                            <span className="badge badge-primary" style={{ fontSize: '0.7rem', padding: '0.15rem 0.4rem', marginRight: '0.75rem' }}>{res.type}</span>
                            <strong>{res.name}</strong>
                          </div>
                          <span style={{ color: 'var(--primary)', fontSize: '0.8rem', fontWeight: 600 }}>Access Resources &rarr;</span>
                        </a>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>

          {/* Portfolio Projects ideas */}
          <div className="db-col-8 glass-card">
            <h3 style={{ fontWeight: 700, fontSize: '1.2rem', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--primary)' }}>
              <Code size={20} /> Customized Portfolio Project Ideas
            </h3>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem' }}>
              {report.projectIdeas.map((proj, idx) => (
                <div key={idx} className="glass-card" style={{ background: 'rgba(255, 255, 255, 0.01)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '1.25rem' }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                      <h4 style={{ fontWeight: 800, fontSize: '1.05rem', color: 'var(--text-main)' }}>{proj.name}</h4>
                      <span className="badge badge-secondary" style={{ fontSize: '0.7rem' }}>Complexity: {proj.complexity}</span>
                    </div>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>{proj.desc}</p>
                  </div>
                  <span style={{ fontSize: '0.8rem', color: 'var(--primary)', fontWeight: 600, marginTop: '1.25rem', cursor: 'pointer', display: 'inline-block' }}>
                    View Code Template guidelines &rarr;
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Industry Credentials & Sandbox boards */}
          <div className="db-col-4 glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div>
              <h3 style={{ fontWeight: 700, fontSize: '1.1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Award size={18} style={{ color: 'var(--accent)' }} /> Certifications
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {report.certifications.map((cert, idx) => (
                  <a 
                    key={idx} 
                    href={cert.link} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'flex', justifyContents: 'space-between', textDecoration: 'underline' }}
                  >
                    • {cert.name}
                  </a>
                ))}
              </div>
            </div>

            <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>
              <h3 style={{ fontWeight: 700, fontSize: '1.1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Code size={18} style={{ color: 'var(--primary)' }} /> Practice Sandboxes
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {report.practicePlatforms.map((plat, idx) => (
                  <a 
                    key={idx} 
                    href={plat.link} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'flex', justifyContents: 'space-between', textDecoration: 'underline' }}
                  >
                    • {plat.name}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LearningRoadmap;
