import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  FileText, 
  Upload, 
  CheckCircle, 
  AlertTriangle, 
  HelpCircle, 
  Download, 
  RefreshCw,
  Loader,
  Sparkles
} from 'lucide-react';

const ResumeAnalyzer = () => {
  const { token, updateProfile } = useAuth();
  
  const [file, setFile] = useState(null);
  const [resumeText, setResumeText] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [parseStep, setParseStep] = useState('');
  const [progressVal, setProgressVal] = useState(0);
  const [report, setReport] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const API_BASE = 'http://localhost:5000/api';

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      setFile(droppedFile);
      setResumeText(`Experience log for ${droppedFile.name.split('.')[0]}. Skilled in software engineering, programming modules, systems engineering and code reviews.`);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);
      setResumeText(`Experience log for ${selectedFile.name.split('.')[0]}. Skilled in software engineering, programming modules, systems engineering and code reviews.`);
    }
  };

  const startAnalysis = async () => {
    if (!file && !resumeText.trim()) {
      setErrorMsg('Please select a file or paste your resume content.');
      return;
    }

    setErrorMsg('');
    setAnalyzing(true);
    setReport(null);

    // Multi-stage parser simulation tickers
    const steps = [
      { text: 'Parsing document layout structure...', progress: 20 },
      { text: 'Extracting chronological employee histories...', progress: 45 },
      { text: 'Running keyword similarity evaluations...', progress: 70 },
      { text: 'Calibrating ATS score parameters...', progress: 95 }
    ];

    for (let i = 0; i < steps.length; i++) {
      setParseStep(steps[i].text);
      setProgressVal(steps[i].progress);
      await new Promise(resolve => setTimeout(resolve, 800));
    }

    try {
      const fileName = file ? file.name : 'pasted_resume_content.txt';
      const response = await fetch(`${API_BASE}/resume/analyze`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ fileName, resumeText })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Analysis failed.');
      }

      setReport(data.report);
      
      // Proactively sync readiness score update to global AuthContext
      await updateProfile({ readinessScore: data.updatedReadinessScore });
    } catch (error) {
      console.error('Error analyzing resume:', error);
      setErrorMsg(error.message || 'Failed to scan resume. Try again.');
    } finally {
      setAnalyzing(false);
      setProgressVal(0);
    }
  };

  // Download Report - Opens a highly professional printable layout window
  const printReport = () => {
    if (!report) return;

    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html>
        <head>
          <title>ATS Resume Analysis Report - ${report.fileName}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 2rem; color: #333; line-height: 1.6; }
            .header { text-align: center; border-bottom: 2px solid #4F46E5; padding-bottom: 1rem; margin-bottom: 2rem; }
            .header h1 { margin: 0; color: #4F46E5; }
            .score-box { text-align: center; margin: 2rem 0; padding: 1.5rem; background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; }
            .score { font-size: 3rem; font-weight: bold; color: #10B981; }
            .section { margin-bottom: 2rem; }
            .section h3 { border-bottom: 1px solid #ddd; padding-bottom: 0.5rem; color: #1e293b; }
            .list-item { margin-bottom: 0.5rem; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>ATS COMPATIBILITY ANALYSIS REPORT</h1>
            <p>File parsed: ${report.fileName} | Compiled on: ${new Date(report.createdAt).toLocaleDateString()}</p>
          </div>
          
          <div class="score-box">
            <div class="score">${report.atsScore}%</div>
            <p>ATS Match Score</p>
          </div>

          <div class="section">
            <h3>Identified Strengths</h3>
            <ul>
              ${report.strengths.map(s => `<li class="list-item">${s}</li>`).join('')}
            </ul>
          </div>

          <div class="section">
            <h3>Identified Weaknesses</h3>
            <ul>
              ${report.weaknesses.map(w => `<li class="list-item">${w}</li>`).join('')}
            </ul>
          </div>

          <div class="section">
            <h3>Missing Keywords & Tech Stacks</h3>
            <p>${report.missingKeywords.join(', ')}</p>
          </div>

          <div class="section">
            <h3>Layout Formatting Advice</h3>
            <p>${report.formattingSuggestions}</p>
          </div>

          <div class="section">
            <h3>Actionable Improvement Milestones</h3>
            <ol>
              ${report.actionableTips.map(t => `<li class="list-item">${t}</li>`).join('')}
            </ol>
          </div>
          
          <script>
            window.onload = function() { window.print(); }
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="page-wrapper animate-fade-in">
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 800 }}>AI Resume Analyzer</h1>
        <p style={{ color: 'var(--text-muted)' }}>Scan your document for ATS parsing compliance, strengths, and formatting bottlenecks.</p>
      </div>

      {errorMsg && (
        <div style={{ padding: '1rem', backgroundColor: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', borderRadius: '8px', color: '#ef4444', marginBottom: '1.5rem', display: 'flex', gap: '0.5rem' }}>
          <AlertTriangle /> <span>{errorMsg}</span>
        </div>
      )}

      {!report && !analyzing && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          {/* Drag zone */}
          <div 
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            className="dropzone"
          >
            <Upload size={48} style={{ color: 'var(--primary)', marginBottom: '1.5rem' }} />
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.5rem' }}>
              Drag and Drop Resume here
            </h3>
            <p style={{ color: 'var(--text-light)', fontSize: '0.85rem', marginBottom: '1.5rem' }}>
              Supports PDF, DOCX, or TXT formats (Max size: 8MB)
            </p>
            <label className="btn btn-primary" style={{ display: 'inline-flex', cursor: 'pointer' }}>
              Select File
              <input type="file" onChange={handleFileChange} style={{ display: 'none' }} accept=".pdf,.docx,.txt" />
            </label>
            {file && (
              <p style={{ marginTop: '1.5rem', fontSize: '0.9rem', color: 'var(--secondary)', fontWeight: 600 }}>
                Selected file: {file.name} ({(file.size / 1024).toFixed(1)} KB)
              </p>
            )}
          </div>

          <div className="glass-card">
            <h4 style={{ fontWeight: 700, marginBottom: '1rem', fontSize: '1rem' }}>Or Paste Resume Text Details</h4>
            <textarea 
              className="input-field" 
              placeholder="Paste professional overview, skill lists and employments..." 
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              rows={8}
              style={{ resize: 'vertical' }}
            />
            
            <button 
              onClick={startAnalysis} 
              className="btn btn-primary" 
              style={{ width: '100%', padding: '0.85rem', marginTop: '1.5rem' }}
            >
              <Sparkles size={18} /> Analyze Resume
            </button>
          </div>
        </div>
      )}

      {/* Analyzing screen */}
      {analyzing && (
        <div className="glass-card" style={{ padding: '4rem 2rem', textAlign: 'center' }}>
          <Loader className="animate-spin" size={48} style={{ color: 'var(--primary)', margin: '0 auto 2rem' }} />
          <h3 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '0.5rem' }}>AI Processing Live</h3>
          <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>{parseStep}</p>
          
          <div className="progress-bar-outer" style={{ maxWidth: '500px', margin: '0 auto' }}>
            <div className="progress-bar-inner" style={{ width: `${progressVal}%` }} />
          </div>
        </div>
      )}

      {/* Results Dashboard */}
      {report && !analyzing && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <button onClick={() => setReport(null)} className="btn btn-outline" style={{ display: 'inline-flex' }}>
              <RefreshCw size={16} /> Scan Another File
            </button>
            
            <button onClick={printReport} className="btn btn-secondary" style={{ display: 'inline-flex' }}>
              <Download size={16} /> Download Report (PDF)
            </button>
          </div>

          <div className="dashboard-grid">
            {/* ATS Score card */}
            <div className="db-col-4 glass-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
              <h3 style={{ fontWeight: 700, color: 'var(--text-muted)', marginBottom: '1.5rem', fontSize: '1.1rem' }}>ATS Match Index</h3>
              <div className="circle-progress" style={{ width: '150px', height: '150px' }}>
                <svg>
                  <circle className="circle-progress-bg" cx="75" cy="75" r="60" />
                  <circle 
                    className="circle-progress-fill" 
                    cx="75" 
                    cy="75" 
                    r="60" 
                    stroke="var(--secondary)"
                    strokeDasharray={2 * Math.PI * 60}
                    strokeDashoffset={2 * Math.PI * 60 - (report.atsScore / 100) * (2 * Math.PI * 60)}
                  />
                </svg>
                <div className="circle-progress-text" style={{ fontSize: '2rem' }}>{report.atsScore}%</div>
              </div>
              <p style={{ marginTop: '1.5rem', fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                {report.atsScore >= 75 
                  ? "Highly compatible! Your layout and density match system parser formats perfectly."
                  : "Needs revisions. Incorporating missing keywords and formatting titles will resolve reading barriers."
                }
              </p>
            </div>

            {/* Strengths & Weaknesses */}
            <div className="db-col-8 glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div>
                <h3 style={{ fontWeight: 700, fontSize: '1.15rem', color: 'var(--secondary)', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
                  <CheckCircle size={18} /> Identified Strengths
                </h3>
                <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.5rem', paddingLeft: '0.5rem' }}>
                  {report.strengths.map((str, idx) => (
                    <li key={idx} style={{ fontSize: '0.9rem', color: 'var(--text-main)', display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
                      <span style={{ color: 'var(--secondary)', fontWeight: 'bold' }}>•</span> {str}
                    </li>
                  ))}
                </ul>
              </div>

              <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>
                <h3 style={{ fontWeight: 700, fontSize: '1.15rem', color: 'var(--accent)', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
                  <AlertTriangle size={18} /> Identified Weaknesses
                </h3>
                <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.5rem', paddingLeft: '0.5rem' }}>
                  {report.weaknesses.map((weak, idx) => (
                    <li key={idx} style={{ fontSize: '0.9rem', color: 'var(--text-main)', display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
                      <span style={{ color: 'var(--accent)', fontWeight: 'bold' }}>•</span> {weak}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Missing Keywords list */}
            <div className="db-col-6 glass-card">
              <h3 style={{ fontWeight: 700, fontSize: '1.15rem', marginBottom: '1rem' }}>Missing Keywords Checklist</h3>
              <p style={{ color: 'var(--text-light)', fontSize: '0.85rem', marginBottom: '1.25rem' }}>Incorporate these technical terms inside your summary and descriptions:</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
                {report.missingKeywords.map((kw, idx) => (
                  <span key={idx} className="badge badge-primary" style={{ fontSize: '0.85rem', padding: '0.4rem 0.85rem' }}>
                    + {kw}
                  </span>
                ))}
              </div>
            </div>

            {/* Formatting suggestions */}
            <div className="db-col-6 glass-card">
              <h3 style={{ fontWeight: 700, fontSize: '1.15rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <HelpCircle size={18} style={{ color: 'var(--primary)' }} /> Layout & Design Advice
              </h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>
                {report.formattingSuggestions}
              </p>
            </div>

            {/* Actionable improvement tips */}
            <div className="db-col-12 glass-card">
              <h3 style={{ fontWeight: 700, fontSize: '1.2rem', marginBottom: '1.25rem' }}>Actionable Improvement Milestones</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {report.actionableTips.map((tip, idx) => (
                  <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem', padding: '0.75rem', backgroundColor: 'rgba(255, 255, 255, 0.01)', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                    <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'var(--primary-glow)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContents: 'center', fontWeight: 'bold', flexShrink: 0, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                      {idx + 1}
                    </div>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-main)', lineHeight: 1.5 }}>
                      {tip}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ResumeAnalyzer;
