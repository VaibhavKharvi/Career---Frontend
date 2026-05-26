import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Compass, Sparkles, AlertCircle, Loader, DollarSign, TrendingUp, Briefcase } from 'lucide-react';

const CareerRecommendations = () => {
  const { user, token, updateProfile } = useAuth();
  const navigate = useNavigate();

  const [education, setEducation] = useState('');
  const [skills, setSkills] = useState('');
  const [interests, setInterests] = useState('');
  const [experienceLevel, setExperienceLevel] = useState('');
  const [preferredWorkType, setPreferredWorkType] = useState('remote');
  
  const [loading, setLoading] = useState(false);
  const [paths, setPaths] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const API_BASE = 'http://localhost:5000/api';

  // Synchronize initial input fields from AuthContext user profile
  useEffect(() => {
    if (user) {
      setEducation(user.education || '');
      setSkills(user.skills ? user.skills.join(', ') : '');
      setExperienceLevel(user.experienceLevel || '');
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);
    setPaths(null);

    try {
      const response = await fetch(`${API_BASE}/career/recommend`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          education,
          skills,
          interests,
          experienceLevel,
          preferredWorkType
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Recommendations fetch failed.');
      }

      setPaths(data);

      // Save declared fields to user profile database proactively!
      const skillsArray = skills.split(',').map(s => s.trim()).filter(Boolean);
      await updateProfile({
        education,
        skills: skillsArray,
        experienceLevel,
        // Auto-fill targetRole with the top-matching career if not set!
        targetRole: user && !user.targetRole && data.length > 0 ? data[0].pathName : user.targetRole
      });
    } catch (error) {
      console.error('Error fetching recommendations:', error);
      setErrorMsg(error.message || 'Failed to calculate career pathways. Try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleInspectGap = (pathName) => {
    navigate('/skill-gap', { state: { targetRole: pathName, userSkills: skills } });
  };

  const handleInspectRoadmap = (pathName) => {
    navigate('/roadmap', { state: { targetRole: pathName } });
  };

  return (
    <div className="page-wrapper animate-fade-in">
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 800 }}>AI Career Recommendations</h1>
        <p style={{ color: 'var(--text-muted)' }}>Map your professional profile against high-growth modern tech and creative industries.</p>
      </div>

      {errorMsg && (
        <div style={{ padding: '1rem', backgroundColor: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', borderRadius: '8px', color: '#ef4444', marginBottom: '1.5rem', display: 'flex', gap: '0.5rem' }}>
          <AlertCircle /> <span>{errorMsg}</span>
        </div>
      )}

      {/* Form Input Deck */}
      {!paths && !loading && (
        <div className="glass-card">
          <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
            <div className="form-group" style={{ gridColumn: 'span 2' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.5rem' }}>Declare Your Profile Parameters</h3>
              <p style={{ color: 'var(--text-light)', fontSize: '0.85rem' }}>These parameters feed the skill-mapping recommendations matching engines.</p>
            </div>

            <div className="form-group">
              <label>Highest Education Level & Field</label>
              <input 
                type="text" 
                placeholder="e.g. B.S. in Computer Science" 
                className="input-field" 
                value={education}
                onChange={(e) => setEducation(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Experience Level</label>
              <select 
                className="input-field" 
                value={experienceLevel} 
                onChange={(e) => setExperienceLevel(e.target.value)}
                required
              >
                <option value="">Select Level...</option>
                <option value="0-2 years">Entry-Level (0-2 years)</option>
                <option value="3-5 years">Mid-Level (3-5 years)</option>
                <option value="5-10 years">Senior-Level (5-10 years)</option>
                <option value="10+ years">Principal (10+ years)</option>
              </select>
            </div>

            <div className="form-group" style={{ gridColumn: 'span 2' }}>
              <label>Current Skills (comma-separated)</label>
              <textarea 
                placeholder="e.g. JavaScript, React, HTML, CSS, Git, Adobe Photoshop" 
                className="input-field" 
                value={skills}
                onChange={(e) => setSkills(e.target.value)}
                rows={3}
                required
              />
            </div>

            <div className="form-group" style={{ gridColumn: 'span 2' }}>
              <label>Interests & Goals (comma-separated)</label>
              <textarea 
                placeholder="e.g. coding, interface design, data analysis, product management, security audits" 
                className="input-field" 
                value={interests}
                onChange={(e) => setInterests(e.target.value)}
                rows={3}
                required
              />
            </div>

            <div className="form-group">
              <label>Preferred Work Setup</label>
              <select 
                className="input-field" 
                value={preferredWorkType} 
                onChange={(e) => setPreferredWorkType(e.target.value)}
              >
                <option value="remote">Remote Work</option>
                <option value="hybrid">Hybrid Work</option>
                <option value="onsite">On-Site Work</option>
              </select>
            </div>

            <div style={{ gridColumn: 'span 2', marginTop: '1.5rem' }}>
              <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '0.85rem' }}>
                <Compass size={18} /> Compute Career Recommendations
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Loading animation screen */}
      {loading && (
        <div className="glass-card" style={{ padding: '5rem 2rem', textAlign: 'center' }}>
          <Loader className="animate-spin" size={48} style={{ color: 'var(--primary)', margin: '0 auto 2rem' }} />
          <h3 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '0.5rem' }}>Evaluating Parameters</h3>
          <p style={{ color: 'var(--text-muted)' }}>Executing comparative matching equations against 6 high-growth domains...</p>
        </div>
      )}

      {/* Recommendations Output Results */}
      {paths && !loading && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
            <button onClick={() => setPaths(null)} className="btn btn-outline" style={{ display: 'inline-flex' }}>
              ← Recalculate Profile
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            {paths.map((path, index) => (
              <div key={index} className="glass-card" style={{ borderLeft: index === 0 ? '6px solid var(--primary)' : '1px solid var(--border-color)', animationDelay: `${index * 0.1}s` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1.5rem', marginBottom: '1.5rem' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                      <span className="badge badge-accent" style={{ fontSize: '0.9rem', padding: '0.35rem 0.75rem' }}>
                        Rank #{index + 1} Recommendation
                      </span>
                      <span className="badge badge-secondary" style={{ fontSize: '0.85rem' }}>
                        Demand: {path.industryDemand}
                      </span>
                    </div>
                    <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-main)' }}>{path.pathName}</h2>
                  </div>

                  <div className="circle-progress" style={{ width: '90px', height: '90px' }}>
                    <svg>
                      <circle className="circle-progress-bg" cx="45" cy="45" r="35" />
                      <circle 
                        className="circle-progress-fill" 
                        cx="45" 
                        cy="45" 
                        r="35" 
                        strokeDasharray={2 * Math.PI * 35}
                        strokeDashoffset={2 * Math.PI * 35 - (path.matchPercentage / 100) * (2 * Math.PI * 35)}
                      />
                    </svg>
                    <div className="circle-progress-text" style={{ fontSize: '1.15rem' }}>{path.matchPercentage}%</div>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.5rem', marginBottom: '2rem', borderTop: '1px solid var(--border-color)', borderBottom: '1px solid var(--border-color)', padding: '1.5rem 0' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <DollarSign size={24} style={{ color: 'var(--secondary)' }} />
                    <div>
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-light)' }}>Salary Bounds Estimate</p>
                      <p style={{ fontSize: '1rem', fontWeight: 700 }}>{path.salaryRange} / yr</p>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <TrendingUp size={24} style={{ color: 'var(--accent)' }} />
                    <div>
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-light)' }}>Career Projections Scope</p>
                      <p style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-muted)' }}>High Growth Trajectory</p>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <Briefcase size={24} style={{ color: 'var(--primary)' }} />
                    <div>
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-light)' }}>Recommended Start Roles</p>
                      <p style={{ fontSize: '0.85rem', fontWeight: 600 }}>{path.recommendedTitles[0]} & others</p>
                    </div>
                  </div>
                </div>

                <div style={{ marginBottom: '2rem' }}>
                  <h4 style={{ fontWeight: 700, fontSize: '1rem', marginBottom: '0.5rem', color: 'var(--primary)' }}>Role Growth Outlook</h4>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>{path.growthOutlook}</p>
                </div>

                <div style={{ marginBottom: '2rem' }}>
                  <h4 style={{ fontWeight: 700, fontSize: '1rem', marginBottom: '0.5rem', color: 'var(--text-main)' }}>Recommended Job Titles</h4>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                    {path.recommendedTitles.map((title, idx) => (
                      <span key={idx} className="badge badge-primary" style={{ fontSize: '0.8rem', padding: '0.35rem 0.65rem' }}>
                        {title}
                      </span>
                    ))}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                  <button 
                    onClick={() => handleInspectGap(path.pathName)} 
                    className="btn btn-primary"
                    style={{ display: 'inline-flex' }}
                  >
                    Expose Skills Gap
                  </button>
                  <button 
                    onClick={() => handleInspectRoadmap(path.pathName)} 
                    className="btn btn-secondary"
                    style={{ display: 'inline-flex' }}
                  >
                    Generate Week Syllabus
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default CareerRecommendations;
