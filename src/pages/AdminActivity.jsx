import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { FileText, Speech } from 'lucide-react';

const AdminActivity = () => {
  const { token } = useAuth();
  const [resumes, setResumes] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const API = 'http://localhost:5000/api';

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [resumesRes, interviewsRes] = await Promise.all([
        fetch(`${API}/admin/resumes`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${API}/admin/interviews`, { headers: { Authorization: `Bearer ${token}` } })
      ]);
      if (resumesRes.ok) setResumes(await resumesRes.json());
      if (interviewsRes.ok) setInterviews(await interviewsRes.json());
    } catch (err) {
      console.error('Fetch activity error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Activity Logs</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Monitor resume scans and interview sessions across all candidates</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        {/* Resumes Table */}
        <div className="admin-table-wrap">
          <div className="admin-table-header">
            <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <FileText size={18} style={{ color: 'var(--accent)' }} /> 
              Resume Scans
            </h2>
          </div>
          <table className="admin-table">
            <thead>
              <tr>
                <th>Candidate</th>
                <th>File Name</th>
                <th>ATS Score</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="4" style={{ textAlign: 'center', padding: '2rem' }}>Loading...</td></tr>
              ) : resumes.length > 0 ? (
                resumes.map(r => (
                  <tr key={r._id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{r.userId?.name || 'Unknown'}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{r.userId?.email}</div>
                    </td>
                    <td>{r.fileName}</td>
                    <td><span className="badge badge-accent">{r.atsScore}%</span></td>
                    <td style={{ fontSize: '0.8rem' }}>{new Date(r.createdAt).toLocaleString()}</td>
                  </tr>
                ))
              ) : (
                <tr><td colSpan="4" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-light)' }}>No resume scans found</td></tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Interviews Table */}
        <div className="admin-table-wrap">
          <div className="admin-table-header">
            <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Speech size={18} style={{ color: 'var(--primary)' }} /> 
              Interview Sessions
            </h2>
          </div>
          <table className="admin-table">
            <thead>
              <tr>
                <th>Candidate</th>
                <th>Role Context</th>
                <th>Score</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="4" style={{ textAlign: 'center', padding: '2rem' }}>Loading...</td></tr>
              ) : interviews.length > 0 ? (
                interviews.map(i => (
                  <tr key={i._id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{i.userId?.name || 'Unknown'}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{i.userId?.email}</div>
                    </td>
                    <td style={{ textTransform: 'capitalize' }}>{i.roleType}</td>
                    <td><span className="badge badge-primary">{i.score}/10</span></td>
                    <td style={{ fontSize: '0.8rem' }}>{new Date(i.createdAt).toLocaleString()}</td>
                  </tr>
                ))
              ) : (
                <tr><td colSpan="4" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-light)' }}>No interview sessions found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminActivity;
