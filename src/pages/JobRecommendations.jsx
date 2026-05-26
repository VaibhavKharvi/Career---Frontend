import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Briefcase, Search, Star, ExternalLink, Bookmark, Loader, AlertTriangle } from 'lucide-react';

const JobRecommendations = () => {
  const { user, token } = useAuth();
  
  const [jobs, setJobs] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [savedJobsIds, setSavedJobsIds] = useState([]);

  // Active inspected Job details modal state
  const [selectedJob, setSelectedJob] = useState(null);

  const API_BASE = 'http://localhost:5000/api';

  useEffect(() => {
    fetchRecommendations();
  }, [token]);

  // Track user's saved jobs array
  useEffect(() => {
    if (user && user.savedJobs) {
      // populate from profile
      setSavedJobsIds(user.savedJobs.map(j => j._id || j));
    }
  }, [user]);

  const fetchRecommendations = async () => {
    if (!token) return;

    setLoading(true);
    setErrorMsg('');

    try {
      const response = await fetch(`${API_BASE}/jobs/recommendations`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch job recommendations.');
      }

      setJobs(data);
    } catch (error) {
      console.error('Error fetching jobs recommendations:', error);
      setErrorMsg(error.message || 'Failed to populate job boards.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = async (e) => {
    e.preventDefault();
    if (!token) return;

    setLoading(true);
    setErrorMsg('');

    try {
      const queryStr = search ? `?search=${encodeURIComponent(search)}` : '';
      const response = await fetch(`${API_BASE}/jobs${queryStr}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Job search failed.');
      }

      // Map match percentages to standard lists since search might bypass direct recom engine
      const userSkills = user ? user.skills.map(s => s.toLowerCase().trim()) : [];
      const updated = data.map(job => {
        const matching = job.requiredSkills.filter(skill =>
          userSkills.some(us => us.includes(skill.toLowerCase()) || skill.toLowerCase().includes(us))
        );
        const matchPct = job.requiredSkills.length ? Math.round((matching.length / job.requiredSkills.length) * 100) : 40;
        return {
          ...job,
          matchPercentage: Math.max(matchPct, 10)
        };
      });

      updated.sort((a, b) => b.matchPercentage - a.matchPercentage);
      setJobs(updated);
    } catch (error) {
      console.error('Error executing job search:', error);
      setErrorMsg(error.message || 'Failed to run search queries.');
    } finally {
      setLoading(false);
    }
  };

  const toggleSaveJob = async (jobId) => {
    try {
      const response = await fetch(`${API_BASE}/jobs/save/${jobId}`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const data = await response.json();

      if (response.ok) {
        if (data.saved) {
          setSavedJobsIds(prev => [...prev, jobId]);
        } else {
          setSavedJobsIds(prev => prev.filter(id => id !== jobId));
        }
      }
    } catch (error) {
      console.error('Failed to toggle bookmark saved job:', error);
    }
  };

  return (
    <div className="page-wrapper animate-fade-in">
      <div style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: 800 }}>Job Recommendations</h1>
          <p style={{ color: 'var(--text-muted)' }}>Target opportunities matching your ATS keywords and declared capabilities.</p>
        </div>

        {/* Search bar */}
        <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: '0.5rem', width: '350px' }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <Search size={18} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-light)' }} />
            <input 
              type="text" 
              placeholder="Search title, skills..." 
              className="input-field" 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ paddingLeft: '2.25rem', paddingRight: '1rem' }}
            />
          </div>
          <button type="submit" className="btn btn-primary" style={{ padding: '0.65rem 1.25rem' }}>
            Find
          </button>
        </form>
      </div>

      {errorMsg && (
        <div style={{ padding: '1rem', backgroundColor: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', borderRadius: '8px', color: '#ef4444', marginBottom: '1.5rem', display: 'flex', gap: '0.5rem' }}>
          <AlertTriangle /> <span>{errorMsg}</span>
        </div>
      )}

      {loading && (
        <div className="glass-card" style={{ padding: '5rem 2rem', textAlign: 'center' }}>
          <Loader className="animate-spin" size={48} style={{ color: 'var(--primary)', margin: '0 auto 2rem' }} />
          <h3 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '0.5rem' }}>Loading Openings</h3>
          <p style={{ color: 'var(--text-muted)' }}>Evaluating profile skills against database records...</p>
        </div>
      )}

      {/* Main split layout */}
      {!loading && (
        <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'flex-start' }}>
          
          {/* Job listings array column */}
          <div style={{ flex: selectedJob ? '0 0 45%' : '1', display: 'flex', flexDirection: 'column', gap: '1rem', transition: 'all 0.3s ease' }}>
            {jobs.length === 0 ? (
              <div className="glass-card" style={{ padding: '4rem 2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                No jobs matching your declared skills checklist found. Try editing your profile skills!
              </div>
            ) : (
              jobs.map((job) => {
                const isSaved = savedJobsIds.includes(job._id);
                const isSelected = selectedJob?._id === job._id;
                
                return (
                  <div 
                    key={job._id}
                    className="glass-card hover-glow"
                    style={{ 
                      padding: '1.5rem', 
                      cursor: 'pointer', 
                      border: isSelected ? '2px solid var(--primary)' : '1px solid var(--border-color)', 
                      borderLeft: isSaved ? '4px solid var(--accent)' : isSelected ? '4px solid var(--primary)' : '1px solid var(--border-color)',
                      transition: 'all 0.2s ease'
                    }}
                    onClick={() => setSelectedJob(job)}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                      <div>
                        <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '0.25rem' }}>{job.title}</h3>
                        <p style={{ fontSize: '0.95rem', color: 'var(--text-muted)' }}>{job.company} • {job.location}</p>
                      </div>
                      <button 
                        onClick={(e) => { e.stopPropagation(); toggleSaveJob(job._id); }} 
                        style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '0.25rem' }}
                      >
                        <Bookmark fill={isSaved ? 'var(--accent)' : 'transparent'} color={isSaved ? 'var(--accent)' : 'var(--text-light)'} size={22} />
                      </button>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1.25rem' }}>
                      <span style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--secondary)' }}>
                        💰 {job.salaryRange}
                      </span>
                      <span className="badge badge-accent" style={{ fontSize: '0.75rem' }}>🔥 {job.matchPercentage}% Fit</span>
                      <span className="badge badge-secondary" style={{ fontSize: '0.75rem', textTransform: 'capitalize' }}>📍 {job.type}</span>
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                      {job.requiredSkills.map((sk, idx) => (
                        <span key={idx} style={{ fontSize: '0.75rem', padding: '0.25rem 0.6rem', background: '#f1f5f9', color: '#475569', borderRadius: '4px', fontWeight: 500 }}>
                          {sk}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Sliding inspected Job details column */}
          {selectedJob && (
            <div className="glass-card animate-slide-in" style={{ flex: '1', padding: '2rem', height: 'calc(100vh - 120px)', overflowY: 'auto', position: 'sticky', top: '2rem', display: 'flex', flexDirection: 'column' }}>
              
              {/* Details Header */}
              <div style={{ marginBottom: '2rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <h2 style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '0.5rem', lineHeight: 1.2 }}>{selectedJob.title}</h2>
                    <p style={{ fontSize: '1.1rem', color: 'var(--primary)', fontWeight: 600 }}>{selectedJob.company}</p>
                  </div>
                  <button onClick={() => setSelectedJob(null)} className="btn btn-outline" style={{ padding: '0.4rem 0.75rem' }}>✕</button>
                </div>
                
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '1.5rem', marginTop: '1.5rem', borderTop: '1px solid var(--border-color)', borderBottom: '1px solid var(--border-color)', padding: '1.25rem 0' }}>
                  <div>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-light)', marginBottom: '0.2rem', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 600 }}>Location</p>
                    <p style={{ fontWeight: 600, color: 'var(--text-main)' }}>{selectedJob.location} ({selectedJob.type})</p>
                  </div>
                  <div>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-light)', marginBottom: '0.2rem', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 600 }}>Salary</p>
                    <p style={{ fontWeight: 700, color: 'var(--secondary)' }}>{selectedJob.salaryRange}</p>
                  </div>
                  <div>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-light)', marginBottom: '0.2rem', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 600 }}>Match Fit</p>
                    <p style={{ fontWeight: 700, color: 'var(--accent)' }}>{selectedJob.matchPercentage}% Compatible</p>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', gap: '1rem', marginBottom: '2.5rem' }}>
                <a href={selectedJob.externalApplyLink} target="_blank" rel="noopener noreferrer" className="btn btn-primary" style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '0.85rem' }}>
                  Apply Now <ExternalLink size={18} style={{ marginLeft: '0.5rem' }} />
                </a>
                <button onClick={() => toggleSaveJob(selectedJob._id)} className="btn btn-outline" style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '0.85rem' }}>
                  <Bookmark fill={savedJobsIds.includes(selectedJob._id) ? 'var(--accent)' : 'transparent'} color={savedJobsIds.includes(selectedJob._id) ? 'var(--accent)' : 'var(--text-main)'} size={18} style={{ marginRight: '0.5rem' }} />
                  {savedJobsIds.includes(selectedJob._id) ? 'Saved to Bookmarks' : 'Save for Later'}
                </button>
              </div>

              {/* Skills Analysis */}
              <div style={{ marginBottom: '2.5rem' }}>
                <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '1rem', color: 'var(--text-main)' }}>Skills Match Analysis</h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
                  {selectedJob.requiredSkills.map((sk, idx) => {
                    const userSkills = user ? user.skills.map(s => s.toLowerCase().trim()) : [];
                    const hasSkill = userSkills.some(us => us.includes(sk.toLowerCase()) || sk.toLowerCase().includes(us));
                    return (
                      <span key={idx} style={{ 
                        fontSize: '0.85rem', padding: '0.4rem 0.85rem', borderRadius: '20px', fontWeight: 500, display: 'inline-flex', alignItems: 'center', gap: '0.35rem',
                        background: hasSkill ? '#dcfce7' : '#f8fafc',
                        color: hasSkill ? '#166534' : '#64748b',
                        border: `1px solid ${hasSkill ? '#bbf7d0' : '#e2e8f0'}`
                      }}>
                        {hasSkill ? '✓' : '•'} {sk}
                      </span>
                    );
                  })}
                </div>
              </div>

              {/* Description */}
              <div style={{ flex: 1 }}>
                <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '1rem', color: 'var(--text-main)' }}>About the Role</h3>
                <div style={{ fontSize: '0.95rem', color: 'var(--text-muted)', lineHeight: 1.7, whiteSpace: 'pre-wrap', background: '#f8fafc', padding: '1.5rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                  {selectedJob.description}
                </div>
              </div>
              
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default JobRecommendations;
