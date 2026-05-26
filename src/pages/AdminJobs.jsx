import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Search, Plus, Edit, Trash2, Briefcase } from 'lucide-react';

const AdminJobs = () => {
  const { token } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Dialog state
  const [formDialog, setFormDialog] = useState(false);
  const [confirmDialog, setConfirmDialog] = useState({ isOpen: false, job: null });
  const [error, setError] = useState('');
  
  // Form state
  const [formData, setFormData] = useState({
    _id: null, title: '', company: '', location: '', type: 'remote', 
    salaryRange: '', requiredSkills: '', description: '', externalApplyLink: ''
  });

  const API = 'http://localhost:5000/api';

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      const res = await fetch(`${API}/jobs`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setJobs(await res.json());
      }
    } catch (err) {
      console.error('Fetch jobs error:', err);
    } finally {
      setLoading(false);
    }
  };

  const openForm = (job = null) => {
    if (job) {
      setFormData({
        _id: job._id,
        title: job.title,
        company: job.company,
        location: job.location,
        type: job.type,
        salaryRange: job.salaryRange,
        requiredSkills: job.requiredSkills.join(', '),
        description: job.description,
        externalApplyLink: job.externalApplyLink || ''
      });
    } else {
      setFormData({
        _id: null, title: '', company: '', location: '', type: 'remote', 
        salaryRange: '', requiredSkills: '', description: '', externalApplyLink: ''
      });
    }
    setError('');
    setFormDialog(true);
  };

  const closeForm = () => {
    setFormDialog(false);
    setError('');
  };

  const handleSaveJob = async (e) => {
    e.preventDefault();
    setError('');
    const url = formData._id ? `${API}/jobs/${formData._id}` : `${API}/jobs`;
    const method = formData._id ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });
      
      if (res.ok) {
        fetchJobs();
        closeForm();
      } else {
        const data = await res.json();
        setError(data.message || 'Failed to save job');
      }
    } catch (err) {
      setError('An error occurred');
    }
  };

  const openConfirm = (job) => {
    setConfirmDialog({ isOpen: true, job });
    setError('');
  };

  const closeConfirm = () => {
    setConfirmDialog({ isOpen: false, job: null });
    setError('');
  };

  const handleDelete = async () => {
    try {
      const res = await fetch(`${API}/jobs/${confirmDialog.job._id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setJobs(jobs.filter(j => j._id !== confirmDialog.job._id));
        closeConfirm();
      } else {
        const data = await res.json();
        setError(data.message || 'Failed to delete job');
      }
    } catch (err) {
      setError('An error occurred');
    }
  };

  const filteredJobs = jobs.filter(j => 
    j.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    j.company.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Job Postings</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Manage the central job board listings</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <div style={{ position: 'relative' }}>
            <Search size={16} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-light)' }} />
            <input 
              type="text" 
              placeholder="Search jobs..." 
              className="admin-search"
              style={{ paddingLeft: '2rem' }}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button onClick={() => openForm()} className="btn btn-primary">
            <Plus size={16} /> Add Job
          </button>
        </div>
      </div>

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Job Info</th>
              <th>Location/Type</th>
              <th>Salary</th>
              <th>Posted</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="5" style={{ textAlign: 'center', padding: '2rem' }}>Loading jobs...</td></tr>
            ) : filteredJobs.length > 0 ? (
              filteredJobs.map(j => (
                <tr key={j._id}>
                  <td>
                    <div style={{ fontWeight: 600, color: 'var(--text-main)' }}>{j.title}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{j.company}</div>
                  </td>
                  <td>
                    <div>{j.location}</div>
                    <span className="badge badge-secondary" style={{ marginTop: '0.2rem', textTransform: 'capitalize' }}>{j.type}</span>
                  </td>
                  <td>{j.salaryRange}</td>
                  <td style={{ fontSize: '0.8rem' }}>{new Date(j.createdAt).toLocaleDateString()}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button onClick={() => openForm(j)} style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', padding: '4px' }}>
                        <Edit size={16} />
                      </button>
                      <button onClick={() => openConfirm(j)} style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer', padding: '4px' }}>
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr><td colSpan="5" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-light)' }}>No jobs found</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Form Dialog */}
      {formDialog && (
        <div className="admin-confirm-overlay" style={{ alignItems: 'flex-start', paddingTop: '4rem', overflowY: 'auto' }}>
          <div className="admin-confirm-dialog animate-fade-in" style={{ maxWidth: '600px', textAlign: 'left', marginBottom: '4rem' }}>
            <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Briefcase size={20} className="text-primary" /> 
              {formData._id ? 'Edit Job Posting' : 'Create New Job'}
            </h3>
            
            {error && (
              <div style={{ padding: '0.75rem', background: '#fce8e8', color: '#cc1016', borderRadius: '6px', marginBottom: '1rem', fontSize: '0.85rem' }}>
                {error}
              </div>
            )}

            <form onSubmit={handleSaveJob}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label>Job Title</label>
                  <input type="text" className="input-field" required value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} />
                </div>
                <div className="form-group">
                  <label>Company</label>
                  <input type="text" className="input-field" required value={formData.company} onChange={e => setFormData({...formData, company: e.target.value})} />
                </div>
                <div className="form-group">
                  <label>Location</label>
                  <input type="text" className="input-field" required value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} />
                </div>
                <div className="form-group">
                  <label>Work Type</label>
                  <select className="input-field" value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})}>
                    <option value="remote">Remote</option>
                    <option value="hybrid">Hybrid</option>
                    <option value="onsite">On-site</option>
                  </select>
                </div>
                <div className="form-group" style={{ gridColumn: 'span 2' }}>
                  <label>Salary Range</label>
                  <input type="text" className="input-field" required placeholder="$80,000 - $120,000" value={formData.salaryRange} onChange={e => setFormData({...formData, salaryRange: e.target.value})} />
                </div>
                <div className="form-group" style={{ gridColumn: 'span 2' }}>
                  <label>Required Skills (comma separated)</label>
                  <input type="text" className="input-field" placeholder="React, Node.js, MongoDB" value={formData.requiredSkills} onChange={e => setFormData({...formData, requiredSkills: e.target.value})} />
                </div>
                <div className="form-group" style={{ gridColumn: 'span 2' }}>
                  <label>External Apply Link (Optional)</label>
                  <input type="url" className="input-field" placeholder="https://..." value={formData.externalApplyLink} onChange={e => setFormData({...formData, externalApplyLink: e.target.value})} />
                </div>
                <div className="form-group" style={{ gridColumn: 'span 2' }}>
                  <label>Description</label>
                  <textarea className="input-field" required rows={5} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})}></textarea>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1rem' }}>
                <button type="button" onClick={closeForm} className="btn btn-outline">Cancel</button>
                <button type="submit" className="btn btn-primary">Save Job</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {confirmDialog.isOpen && (
        <div className="admin-confirm-overlay">
          <div className="admin-confirm-dialog animate-fade-in">
            <div style={{ color: 'var(--danger)', marginBottom: '1rem' }}>
              <Trash2 size={40} style={{ margin: '0 auto' }} />
            </div>
            <h3>Delete Job Posting</h3>
            <p>Are you sure you want to delete <strong>{confirmDialog.job.title}</strong> at {confirmDialog.job.company}? This cannot be undone.</p>
            {error && <p style={{ color: 'var(--danger)', fontSize: '0.85rem' }}>{error}</p>}
            <div className="admin-confirm-actions">
              <button onClick={closeConfirm} className="btn btn-outline">Cancel</button>
              <button onClick={handleDelete} className="btn" style={{ background: 'var(--danger)', color: 'white' }}>Delete Job</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminJobs;
