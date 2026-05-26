import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { Speech, Sparkles, Send, Award, CheckCircle, RefreshCw, AlertCircle, Loader, MessageSquareCode } from 'lucide-react';

const InterviewPrep = () => {
  const { user, token, updateProfile } = useAuth();
  
  const [sessionActive, setSessionActive] = useState(false);
  const [prepType, setPrepType] = useState('HR'); // HR or Technical
  const [targetRole, setTargetRole] = useState('');
  
  const [questions, setQuestions] = useState([]);
  const [currentQIdx, setCurrentQIdx] = useState(0);
  const [loadingQuestions, setLoadingQuestions] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Conversation & chat state
  const [messages, setMessages] = useState([]);
  const [userInput, setUserInput] = useState('');
  const [submittingAnswer, setSubmittingAnswer] = useState(false);
  
  // Scoring parameters
  const [scores, setScores] = useState([]);
  const [feedbacks, setFeedbacks] = useState([]);
  const [improvements, setImprovements] = useState([]);

  // Historical session list
  const [history, setHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(true);

  const messagesEndRef = useRef(null);

  const API_BASE = 'http://localhost:5000/api';

  const careerOptions = [
    "Software Engineer (Full Stack)",
    "Data Scientist",
    "UI/UX Designer",
    "DevOps Engineer"
  ];

  useEffect(() => {
    if (user && user.targetRole) {
      setTargetRole(user.targetRole);
    } else {
      setTargetRole(careerOptions[0]);
    }
    fetchHistory();
  }, [user]);

  // Scroll to bottom of chat
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const fetchHistory = async () => {
    if (!token) return;
    try {
      const response = await fetch(`${API_BASE}/interview/history`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setHistory(data);
      }
    } catch (error) {
      console.error('Failed to load interview history:', error);
    } finally {
      setLoadingHistory(false);
    }
  };

  const startInterview = async () => {
    setErrorMsg('');
    setLoadingQuestions(true);
    setScores([]);
    setFeedbacks([]);
    setImprovements([]);
    
    try {
      const roleQuery = prepType === 'Technical' ? `&role=${encodeURIComponent(targetRole)}` : '';
      const response = await fetch(`${API_BASE}/interview/questions?type=${prepType}${roleQuery}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch questions.');
      }

      const qList = data.questions;
      setQuestions(qList);
      setCurrentQIdx(0);
      setSessionActive(true);

      // Seed initial AI greeting
      setMessages([
        { sender: 'ai', text: `Hello! Welcome to your AI mock interview session. I will act as your recruiter. Let's begin with our first question:\n\n**${qList[0]}**` }
      ]);
    } catch (error) {
      console.error('Error starting mock prep:', error);
      setErrorMsg(error.message || 'Failed to initialize session. Try again.');
    } finally {
      setLoadingQuestions(false);
    }
  };

  const handleSendAnswer = async (e) => {
    e.preventDefault();
    if (!userInput.trim() || submittingAnswer) return;

    setErrorMsg('');
    const answerText = userInput;
    setUserInput('');
    setSubmittingAnswer(true);

    // Add user answer bubble
    setMessages(prev => [...prev, { sender: 'user', text: answerText }]);

    try {
      // Fetch score evaluation from backend router
      const response = await fetch(`${API_BASE}/interview/evaluate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          question: questions[currentQIdx],
          answer: answerText
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to evaluate answer.');
      }

      setScores(prev => [...prev, data.score]);
      setFeedbacks(prev => [...prev, data.feedback]);
      if (data.improvements) {
        setImprovements(prev => [...prev, ...data.improvements]);
      }

      // Add feedback bubble
      setMessages(prev => [
        ...prev, 
        { sender: 'ai', text: `**[Answer Score: ${data.score}/10]**\n\n*Feedback:* ${data.feedback}\n\n*Suggested Improvement:* ${data.improvements ? data.improvements[0] : 'Try elaborating further.'}` }
      ]);

      // Move to next question or complete session
      // For demonstration, mock session completes after 3 questions to avoid taking too long!
      const limit = Math.min(questions.length, 3);
      const nextIdx = currentQIdx + 1;

      if (nextIdx < limit) {
        setCurrentQIdx(nextIdx);
        // Add next question bubble after brief delay
        setTimeout(() => {
          setMessages(prev => [...prev, { sender: 'ai', text: `Here is the next question:\n\n**${questions[nextIdx]}**` }]);
        }, 1200);
      } else {
        // Wrap up session
        setTimeout(() => {
          completeInterview(nextIdx, [...scores, data.score], [...feedbacks, data.feedback]);
        }, 1200);
      }
    } catch (error) {
      console.error('Error submitting answer:', error);
      setErrorMsg(error.message || 'Could not analyze response. Retry.');
    } finally {
      setSubmittingAnswer(false);
    }
  };

  const completeInterview = async (questionsAnsweredCount, finalScores, finalFeedbacks) => {
    const avgScore = Math.round(finalScores.reduce((a, b) => a + b, 0) / finalScores.length);
    
    // Add completion AI bubble
    setMessages(prev => [
      ...prev, 
      { sender: 'ai', text: `### 🎉 Mock Interview Completed!\n\n**Aggregate Score: ${avgScore}/10**\n\nThank you for practicing today. Your session report has been securely saved to your history timeline.` }
    ]);

    try {
      // Save session in database collections
      const response = await fetch(`${API_BASE}/interview/save`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          roleType: prepType === 'HR' ? 'HR Behavioral' : targetRole,
          score: avgScore,
          conversation: messages,
          feedback: `Completed a mock interview consisting of ${questionsAnsweredCount} sessions. Demonstrated solid foundational concepts.`,
          improvements: improvements.slice(0, 3)
        })
      });

      const data = await response.json();
      if (response.ok) {
        fetchHistory();
        // Update user readiness score globally in context
        await updateProfile({ readinessScore: data.updatedReadinessScore });
      }
    } catch (error) {
      console.error('Error saving session report:', error);
    }
  };

  return (
    <div className="page-wrapper animate-fade-in">
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 800 }}>AI Interview Preparation</h1>
        <p style={{ color: 'var(--text-muted)' }}>Attempt behavioral and technical mock interviews to track and optimize your verbal scoreboards.</p>
      </div>

      {errorMsg && (
        <div style={{ padding: '1rem', backgroundColor: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', borderRadius: '8px', color: '#ef4444', marginBottom: '1.5rem', display: 'flex', gap: '0.5rem' }}>
          <AlertCircle /> <span>{errorMsg}</span>
        </div>
      )}

      {/* Select Setup Pane */}
      {!sessionActive && (
        <div className="dashboard-grid">
          {/* Settings panel */}
          <div className="db-col-6 glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <h3 style={{ fontWeight: 700, fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--primary)' }}>
              <Speech /> Initialize Mock Practice Drill
            </h3>

            <div className="form-group">
              <label>Practice Drill Type</label>
              <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
                <button 
                  onClick={() => setPrepType('HR')} 
                  className={`btn ${prepType === 'HR' ? 'btn-primary' : 'btn-outline'}`}
                  style={{ flex: 1 }}
                >
                  HR Behavioral
                </button>
                <button 
                  onClick={() => setPrepType('Technical')} 
                  className={`btn ${prepType === 'Technical' ? 'btn-primary' : 'btn-outline'}`}
                  style={{ flex: 1 }}
                >
                  Technical Core
                </button>
              </div>
            </div>

            {prepType === 'Technical' && (
              <div className="form-group animate-fade-in">
                <label>Technical Role Focus</label>
                <select 
                  value={targetRole} 
                  onChange={(e) => setTargetRole(e.target.value)}
                  className="input-field"
                >
                  {careerOptions.map((opt, idx) => (
                    <option key={idx} value={opt}>{opt}</option>
                  ))}
                </select>
              </div>
            )}

            <button 
              onClick={startInterview} 
              className="btn btn-secondary" 
              style={{ width: '100%', padding: '0.85rem', marginTop: '1rem' }}
              disabled={loadingQuestions}
            >
              {loadingQuestions ? <Loader className="animate-spin" size={18} /> : 'Begin Interview Session'}
            </button>
          </div>

          {/* Historical sessions list */}
          <div className="db-col-6 glass-card">
            <h3 style={{ fontWeight: 700, fontSize: '1.15rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Award style={{ color: 'var(--accent)' }} /> Historic Performance Logs
            </h3>

            {loadingHistory ? (
              <div style={{ display: 'flex', justifyContent: 'center', padding: '2rem' }}>
                <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Loading history cards...</span>
              </div>
            ) : history.length === 0 ? (
              <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-light)' }}>
                No mock records found. Attempt your first practice!
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxHeight: '300px', overflowY: 'auto' }}>
                {history.map((h, idx) => (
                  <div key={idx} className="glass-card" style={{ padding: '1rem', background: 'rgba(255, 255, 255, 0.01)', border: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <h4 style={{ fontWeight: 700, fontSize: '0.95rem' }}>{h.roleType}</h4>
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-light)', marginTop: '0.25rem' }}>
                        Attempted: {new Date(h.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <span className="badge badge-secondary" style={{ fontSize: '0.9rem', padding: '0.35rem 0.65rem' }}>
                      Score: {h.score}/10
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Chat Bot panel */}
      {sessionActive && (
        <div className="glass-card chat-window animate-fade-in" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <MessageSquareCode size={22} style={{ color: 'var(--secondary)' }} />
              <div>
                <h3 style={{ fontWeight: 700, fontSize: '1rem' }}>Recruiter AI ({prepType} Drill)</h3>
                {scores.length < 3 && (
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-light)' }}>
                    Question {scores.length + 1} of 3
                  </p>
                )}
              </div>
            </div>

            <button onClick={() => setSessionActive(false)} className="btn btn-outline" style={{ padding: '0.4rem 0.85rem', fontSize: '0.8rem' }}>
              Quit Session
            </button>
          </div>

          {/* Scrolling messages feed */}
          <div className="chat-messages" style={{ margin: '1rem 0' }}>
            {messages.map((msg, idx) => (
              <div 
                key={idx} 
                className={`chat-bubble ${msg.sender === 'ai' ? 'ai' : 'user'}`}
                style={{ whiteSpace: 'pre-line' }}
              >
                {/* Simulated Markdown renderer for headers/bolding */}
                {msg.text.split('\n\n').map((para, pIdx) => {
                  if (para.startsWith('**[Answer Score:')) {
                    return (
                      <p key={pIdx} style={{ color: 'var(--secondary)', fontWeight: 'bold', marginBottom: '0.5rem' }}>
                        {para}
                      </p>
                    );
                  }
                  if (para.startsWith('###')) {
                    return (
                      <h4 key={pIdx} style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '0.5rem' }}>
                        {para.replace('### ', '')}
                      </h4>
                    );
                  }
                  return <p key={pIdx} style={{ marginBottom: '0.5rem' }}>{para}</p>;
                })}
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          {/* Action bottom typing row */}
          {scores.length < 3 ? (
            <form onSubmit={handleSendAnswer} className="chat-input-area">
              <input 
                type="text" 
                placeholder="Type your response here..." 
                className="input-field"
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                disabled={submittingAnswer}
                required
              />
              <button 
                type="submit" 
                className="btn btn-primary"
                disabled={submittingAnswer || !userInput.trim()}
              >
                {submittingAnswer ? <Loader className="animate-spin" size={18} /> : <Send size={18} />}
              </button>
            </form>
          ) : (
            <div style={{ textAlign: 'center', padding: '1rem 0 0' }}>
              <button onClick={() => setSessionActive(false)} className="btn btn-secondary" style={{ padding: '0.75rem 2rem' }}>
                <RefreshCw size={16} /> Return to Options
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default InterviewPrep;
