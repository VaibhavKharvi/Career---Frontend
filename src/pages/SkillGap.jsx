import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { TrendingUp, AlertTriangle, Compass, Clock, Award, Loader } from 'lucide-react';

const SkillGap = () => {
  const { user, token } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [targetRole, setTargetRole] = useState('');
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const API_BASE = 'http://localhost:5000/api';

  const careerOptions = [
    "Software Engineer (Full Stack)",
    "Data Scientist",
    "UI/UX Designer",
    "DevOps Engineer",
    "Product Manager",
    "Cybersecurity Analyst"
  ];

  // Initialize target role from route state, user profile, or first option
  useEffect(() => {
    if (location.state && location.state.targetRole) {
      setTargetRole(location.state.targetRole);
      triggerAnalysis(location.state.targetRole, location.state.userSkills);
    } else if (user && user.targetRole) {
      setTargetRole(user.targetRole);
      triggerAnalysis(user.targetRole);
    } else {
      setTargetRole(careerOptions[0]);
      triggerAnalysis(careerOptions[0]);
    }
  }, [location.state, user]);

  const triggerAnalysis = async (roleName, customSkills = null) => {
    if (!token) return;

    setLoading(true);
    setErrorMsg('');
    setReport(null);

    try {
      const skillsPayload = customSkills || (user && user.skills ? user.skills.join(',') : '');
      const response = await fetch(`${API_BASE}/career/skill-gap`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          targetRole: roleName,
          userSkills: skillsPayload
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Skill gap evaluation failed.');
      }

      setReport(data);
    } catch (error) {
      console.error('Error in skill-gap evaluation:', error);
      setErrorMsg(error.message || 'Failed to parse skill gap levels.');
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = (e) => {
    const nextRole = e.target.value;
    setTargetRole(nextRole);
    triggerAnalysis(nextRole);
  };

  const handleGenerateRoadmap = () => {
    navigate('/roadmap', { state: { targetRole } });
  };

  return (
    <div className="page-wrapper animate-fade-in">
      <div style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: 800 }}>Skill Gap Analyzer</h1>
          <p style={{ color: 'var(--text-muted)' }}>Expose missing capabilities and track technical upskilling progress.</p>
        </div>

        {/* Dropdown Selector */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <label style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-light)' }}>Analyze Target Track:</label>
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
          <h3 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '0.5rem' }}>Parsing Capabilities</h3>
          <p style={{ color: 'var(--text-muted)' }}>Evaluating skills checklists against {targetRole} standards...</p>
        </div>
      )}

      {report && !loading && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <div className="dashboard-grid">
            {/* Visual Circular Gauge */}
            <div className="db-col-4 glass-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
              <h3 style={{ fontWeight: 700, color: 'var(--text-muted)', marginBottom: '1.5rem', fontSize: '1.1rem' }}>Capability Match Rate</h3>
              <div className="circle-progress" style={{ width: '130px', height: '130px' }}>
                <svg>
                  <circle className="circle-progress-bg" cx="65" cy="65" r="50" />
                  <circle 
                    className="circle-progress-fill" 
                    cx="65" 
                    cy="65" 
                    r="50" 
                    stroke="var(--secondary)"
                    strokeDasharray={2 * Math.PI * 50}
                    strokeDashoffset={2 * Math.PI * 50 - (report.skillReadinessScore / 100) * (2 * Math.PI * 50)}
                  />
                </svg>
                <div className="circle-progress-text" style={{ fontSize: '1.75rem' }}>{report.skillReadinessScore}%</div>
              </div>
              <p style={{ marginTop: '1.5rem', fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                {report.skillReadinessScore >= 80 
                  ? "Highly competitive! You possess the vast majority of required core skills."
                  : "Bridgeable gap. Prioritizing the high-priority missing items will complete your profile."
                }
              </p>
            </div>

            {/* Visual Skill Matrix Comparison Cards */}
            <div className="db-col-8 glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <h3 style={{ fontWeight: 700, fontSize: '1.2rem', marginBottom: '0.5rem' }}>Capability Index Matrix</h3>
              
              <div>
                <h4 style={{ fontWeight: 600, color: 'var(--secondary)', fontSize: '0.95rem', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  ✓ Matched Capabilities ({report.matchedSkills.length})
                </h4>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  {report.matchedSkills.length === 0 ? (
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-light)' }}>No matching core skills identified yet.</span>
                  ) : (
                    report.matchedSkills.map((sk, idx) => (
                      <span key={idx} className="badge badge-secondary" style={{ padding: '0.35rem 0.65rem', fontSize: '0.8rem' }}>{sk}</span>
                    ))
                  )}
                </div>
              </div>

              <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>
                <h4 style={{ fontWeight: 600, color: 'var(--accent)', fontSize: '0.95rem', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  ✗ Missing Target Capabilities ({report.missingSkills.length})
                </h4>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  {report.missingSkills.length === 0 ? (
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-light)' }}>No missing core skills! You match 100%.</span>
                  ) : (
                    report.missingSkills.map((sk, idx) => (
                      <span key={idx} className="badge badge-accent" style={{ padding: '0.35rem 0.65rem', fontSize: '0.8rem' }}>{sk}</span>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Prioritized Upskilling Board */}
            <div className="db-col-12 glass-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
                <h3 style={{ fontWeight: 700, fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <TrendingUp size={22} style={{ color: 'var(--primary)' }} /> Prioritized Upskilling Action Items
                </h3>

                <button onClick={handleGenerateRoadmap} className="btn btn-primary" style={{ display: 'inline-flex', padding: '0.6rem 1.25rem' }}>
                  Build Weekly Roadmap →
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                {report.priorityRanking.length === 0 ? (
                  <p style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>You already master all target capabilities!</p>
                ) : (
                  report.priorityRanking.map((item, idx) => (
                    <div 
                      key={idx} 
                      className="glass-card" 
                      style={{ 
                        padding: '1.25rem', 
                        borderLeft: item.priority === 'High' ? '4px solid var(--accent)' : '4px solid var(--primary)', 
                        background: 'rgba(255, 255, 255, 0.01)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '0.5rem'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                        <h4 style={{ fontWeight: 800, fontSize: '1.1rem', color: 'var(--text-main)' }}>{item.skill}</h4>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <span className={`badge ${item.priority === 'High' ? 'badge-accent' : 'badge-primary'}`} style={{ fontSize: '0.75rem' }}>
                            Priority: {item.priority}
                          </span>
                          <span className="badge badge-outline" style={{ fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                            <Clock size={12} /> {item.timeEstimate}
                          </span>
                        </div>
                      </div>

                      <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                        <strong>Upskilling strategy:</strong> {item.recommendation}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SkillGap;
