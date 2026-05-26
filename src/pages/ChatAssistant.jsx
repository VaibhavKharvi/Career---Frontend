import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { Send, Bot, User, Loader, Sparkles, Trash2, HelpCircle } from 'lucide-react';

const ChatAssistant = () => {
  const { token } = useAuth();
  
  const [messages, setMessages] = useState(() => {
    const saved = localStorage.getItem('career_chat_history');
    return saved ? JSON.parse(saved) : [
      { sender: 'ai', text: `### 👋 Hello! I am your AI Career Counselor Coach\n\nI can guide you across resume parsing formats, STAR interview techniques, technical concepts, or learning roadmaps. Ask me any career questions today!` }
    ];
  });
  
  const [userInput, setUserInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [streamingText, setStreamingText] = useState('');

  const messagesEndRef = useRef(null);
  const API_BASE = 'http://localhost:5000/api';

  useEffect(() => {
    localStorage.setItem('career_chat_history', JSON.stringify(messages));
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!userInput.trim() || loading) return;

    const queryText = userInput;
    setUserInput('');
    setLoading(true);

    // Append User message
    setMessages(prev => [...prev, { sender: 'user', text: queryText }]);

    try {
      const response = await fetch(`${API_BASE}/chat/query`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ query: queryText })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Chat query failed.');
      }

      // Dynamic streaming characters simulator!
      const rawText = data.response;
      let currentIndex = 0;
      setStreamingText('');

      const interval = setInterval(() => {
        setStreamingText(prev => prev + rawText[currentIndex]);
        currentIndex++;
        
        if (currentIndex >= rawText.length) {
          clearInterval(interval);
          // Commit to state once stream completes
          setMessages(prev => [...prev, { sender: 'ai', text: rawText }]);
          setStreamingText('');
          setLoading(false);
        }
      }, 5); // 5ms per character for clean, rapid printing flow!

    } catch (error) {
      console.error('Error fetching chat response:', error);
      setMessages(prev => [...prev, { sender: 'ai', text: `❌ *Error:* Failed to load AI response. Try again.` }]);
      setLoading(false);
    }
  };

  const clearChat = () => {
    const initialMsg = [{ sender: 'ai', text: `### 👋 Hello! I am your AI Career Counselor Coach\n\nI can guide you across resume parsing formats, STAR interview techniques, technical concepts, or learning roadmaps. Ask me any career questions today!` }];
    setMessages(initialMsg);
    localStorage.removeItem('career_chat_history');
  };

  // Simple Markdown & Code Syntax Highlighting parser
  const renderMarkdown = (text) => {
    return text.split('\n\n').map((block, idx) => {
      // Code blocks syntax highlighter
      if (block.startsWith('```')) {
        const lines = block.split('\n');
        const codeLines = lines.slice(1, lines.length - 1).join('\n');
        return (
          <pre key={idx}>
            <code style={{ color: '#a78bfa' }}>{codeLines}</code>
          </pre>
        );
      }

      // Headers ###
      if (block.startsWith('### ')) {
        return (
          <h3 key={idx}>
            <Sparkles size={16} style={{ marginRight: '0.4rem', color: 'var(--primary)', verticalAlign: 'middle' }} />
            {block.replace('### ', '')}
          </h3>
        );
      }

      // Lists
      if (block.includes('* ') || block.includes('- ')) {
        const items = block.split('\n');
        return (
          <ul key={idx} style={{ paddingLeft: '1.25rem', marginBottom: '1rem' }}>
            {items.map((item, iIdx) => {
              const cleaned = item.replace(/^[\s*-]+/, '').trim();
              if (cleaned.startsWith('❌')) {
                return <li key={iIdx} style={{ listStyleType: 'none', marginLeft: '-1rem', color: '#ef4444' }}>{cleaned}</li>;
              }
              if (cleaned.startsWith('✓')) {
                return <li key={iIdx} style={{ listStyleType: 'none', marginLeft: '-1rem', color: '#10b981' }}>{cleaned}</li>;
              }
              return <li key={iIdx} style={{ marginBottom: '0.25rem' }}>{cleaned}</li>;
            })}
          </ul>
        );
      }

      // Ordered Lists
      if (/^\d+\./.test(block)) {
        const items = block.split('\n');
        return (
          <ol key={idx} style={{ paddingLeft: '1.25rem', marginBottom: '1rem' }}>
            {items.map((item, iIdx) => (
              <li key={iIdx} style={{ marginBottom: '0.25rem' }}>
                {item.replace(/^\d+\.\s*/, '').trim()}
              </li>
            ))}
          </ol>
        );
      }

      return <p key={idx} style={{ marginBottom: '0.75rem', lineHeight: 1.6 }}>{block}</p>;
    });
  };

  const sampleQueries = [
    "Give me layout guidelines for an ATS resume.",
    "Explain the event loop in NodeJS.",
    "Tell me about the STAR technique for mock prep."
  ];

  return (
    <div className="page-wrapper animate-fade-in">
      <div style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: 800 }}>AI Chat Assistant</h1>
          <p style={{ color: 'var(--text-muted)' }}>Interact with your personal AI coach for quick tutorials and career advice.</p>
        </div>

        <button onClick={clearChat} className="btn btn-outline" style={{ display: 'inline-flex', borderColor: '#ef4444', color: '#ef4444', padding: '0.5rem 1rem' }}>
          <Trash2 size={16} /> Clear Chat
        </button>
      </div>

      <div className="glass-card chat-window" style={{ padding: '1.5rem' }}>
        {/* Messages Feed */}
        <div className="chat-messages" style={{ height: '100%' }}>
          {messages.map((msg, idx) => (
            <div 
              key={idx} 
              className={`chat-bubble ${msg.sender === 'ai' ? 'ai' : 'user'}`}
            >
              <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                {msg.sender === 'ai' ? (
                  <Bot size={18} style={{ color: 'var(--primary)', flexShrink: 0, marginTop: '4px' }} />
                ) : (
                  <User size={18} style={{ color: 'var(--secondary)', flexShrink: 0, marginTop: '4px' }} />
                )}
                <div className="markdown-body" style={{ flex: 1 }}>
                  {renderMarkdown(msg.text)}
                </div>
              </div>
            </div>
          ))}

          {/* Streaming Text Output Bubble */}
          {loading && streamingText && (
            <div className="chat-bubble ai">
              <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                <Bot size={18} style={{ color: 'var(--primary)', flexShrink: 0, marginTop: '4px' }} />
                <div className="markdown-body" style={{ flex: 1 }}>
                  {renderMarkdown(streamingText)}
                </div>
              </div>
            </div>
          )}

          {/* Static Loader when fetching */}
          {loading && !streamingText && (
            <div className="chat-bubble ai" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Loader className="animate-spin" size={16} style={{ color: 'var(--primary)' }} />
              <span style={{ fontSize: '0.85rem', color: 'var(--text-light)' }}>AI Coach is thinking...</span>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>

        {/* Dynamic sample helpers */}
        {messages.length <= 1 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', padding: '1rem 0' }}>
            <p style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-light)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              <HelpCircle size={14} /> Quick-Start Prompts:
            </p>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              {sampleQueries.map((query, idx) => (
                <button 
                  key={idx} 
                  onClick={() => setUserInput(query)}
                  className="btn btn-outline" 
                  style={{ fontSize: '0.8rem', padding: '0.4rem 0.85rem' }}
                >
                  {query}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input area */}
        <form onSubmit={handleSend} className="chat-input-area" style={{ borderTop: 'none' }}>
          <input 
            type="text" 
            placeholder="Ask me how to improve resumes, prepare behavioral questions..." 
            className="input-field"
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            disabled={loading}
            required
          />
          <button 
            type="submit" 
            className="btn btn-primary"
            disabled={loading || !userInput.trim()}
          >
            <Send size={18} />
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatAssistant;
