import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  Sparkles, 
  FileText, 
  Compass, 
  TrendingUp, 
  Milestone, 
  Speech, 
  MessageSquare, 
  Briefcase,
  ChevronDown, 
  ChevronUp,
  ArrowRight
} from 'lucide-react';

const Landing = () => {
  const { user } = useAuth();
  const [activeFaq, setActiveFaq] = useState(null);

  const features = [
    { name: 'AI Resume Analyzer', desc: 'Scan document structures and compute precise ATS scores alongside missing keywords.', icon: FileText },
    { name: 'Career Recommendation', desc: 'Map your background profile against top growth career sectors.', icon: Compass },
    { name: 'Skill Gap Radar', desc: 'Identify required capabilities and estimate learning times for specific target tracks.', icon: TrendingUp },
    { name: 'Learning Roadmap', desc: 'Generate customized week-by-week study syllabus nodes with resources.', icon: Milestone },
    { name: 'Interview Prep Chatbot', desc: 'Conduct interactive behavioral/technical verbal drills and get graded feedback.', icon: Speech },
    { name: 'AI Chat Assistant', desc: 'Ask career coaching questions and copy code snippets instantly.', icon: MessageSquare },
    { name: 'Smart Job Matching', desc: 'Filter through local and remote job matches based on profile skills.', icon: Briefcase },
    { name: 'Admin Operations', desc: 'Direct aggregates telemetry and jobs catalog CRUD controls.', icon: Sparkles },
  ];

  const steps = [
    { title: 'Create Profile', desc: 'Register your account and declare your current skills, background, and career interests.' },
    { title: 'Upload Resume', desc: 'Run your document through the ATS analyzer to expose layout and keyword bottlenecks.' },
    { title: 'Acquire Skills', desc: 'Generate a personalized study roadmap and follow daily recommended modules.' },
    { title: 'Interview & Match', desc: 'Practice mock talking points and apply direct to customized match boards.' }
  ];

  const testimonials = [
    { quote: "This tool completely rebuilt my resume! The missing keywords analysis pushed my response rate from 5% to 45% within a month.", author: "Michael C., Full Stack Associate", company: "MetaTech" },
    { quote: "The mock interview chatbot evaluates answers with incredible specificity. It highlighted STAR structure gaps I didn't know existed.", author: "Sophia L., Product Associate", company: "Alpha Labs" },
    { quote: "I generated an 8-week syllabus to learn Docker and Kubernetes. The direct links and project directions were absolutely brilliant.", author: "Devon M., Site Reliability Engineer", company: "Apex Global" }
  ];

  const faqs = [
    { q: "How is the ATS compatibility score computed?", a: "Our AI resume parser matches your text structure, timeline format, and keyword counts against ideal sector baselines, providing corrective items and rating scores out of 100." },
    { q: "Does the mock interview prep tool cover technical code questions?", a: "Yes! It offers dedicated technical pipelines for Software Engineering (React, Node, databases), DevOps (Docker, CI/CD), Data Science (Python, ML), and UX design." },
    { q: "Can I manage and add job listings?", a: "Absolutely. Administrators can log into pre-configured credentials (admin@careerai.com) and utilize the Admin Panel CRUD dashboard to edit listings." },
    { q: "Is the platform responsive on tablet and mobile viewports?", a: "Yes, our layout grid utilizes dynamic Bootstrap-equivalent breakpoints that resize side navigation, card clusters, and charts seamlessly." },
    { q: "Are the learning roadmaps linked to real courses?", a: "Yes, roadmaps recommend high-availability documentation portals, LeetCode modules, GitHub portfolios, and certifications platforms like AWS and Google Cloud." },
    { q: "Can I download the resume analysis feedback?", a: "Yes, our Resume Analyzer provides a direct PDF generation download of your full report so you can review offline." }
  ];

  const toggleFaq = (index) => {
    setActiveFaq(activeFaq === index ? null : index);
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-app)', transition: 'background-color var(--transition-normal)' }}>
      {/* Header bar */}
      <header style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        padding: '1.25rem 2rem', 
        borderBottom: '1px solid var(--border-color)',
        backdropFilter: 'blur(16px)',
        position: 'sticky',
        top: 0,
        zIndex: 50
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 800, color: 'var(--primary)', fontSize: '1.4rem' }}>
          <Sparkles className="animate-float" />
          <span>CAREER AI</span>
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          {user ? (
            <Link to="/dashboard" className="btn btn-primary">Go to Dashboard <ArrowRight size={16} /></Link>
          ) : (
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <Link to="/login" className="btn btn-outline">Login</Link>
              <Link to="/login" className="btn btn-primary">Get Started <ArrowRight size={16} /></Link>
            </div>
          )}
        </div>
      </header>

      {/* Hero */}
      <section className="landing-hero page-wrapper">
        <div className="badge badge-primary animate-fade-in" style={{ marginBottom: '1.5rem' }}>AI-Powered Professional Growth</div>
        <h1 className="animate-fade-in">Supercharge Your Career Paths <br />With <span>Generative Intelligence</span></h1>
        <p className="animate-fade-in" style={{ animationDelay: '0.1s' }}>
          A production-ready environment that leverages simulated reasoning architectures to scan resumes, evaluate mock interviews, draft weekly study tracks, and recommend highly aligned job opportunities.
        </p>
        <div className="animate-fade-in" style={{ animationDelay: '0.2s', display: 'flex', justifyContent: 'center', gap: '1rem' }}>
          {user ? (
            <Link to="/dashboard" className="btn btn-primary">Go to Dashboard <ArrowRight size={16} /></Link>
          ) : (
            <>
              <Link to="/login" className="btn btn-primary" style={{ padding: '0.85rem 2rem' }}>Analyze Resume <ArrowRight size={18} /></Link>
              <a href="#features" className="btn btn-outline" style={{ padding: '0.85rem 2rem' }}>Learn More</a>
            </>
          )}
        </div>
      </section>

      {/* Feature Section */}
      <section id="features" className="page-wrapper" style={{ padding: '4rem 0' }}>
        <h2 style={{ textAlign: 'center', fontSize: '2.25rem', fontWeight: 800, marginBottom: '0.5rem' }}>Core System Architecture</h2>
        <p style={{ textAlign: 'center', color: 'var(--text-muted)', marginBottom: '3rem' }}>Explore our specialized counseling and skill optimization portals.</p>
        
        <div className="landing-grid">
          {features.map((feat, index) => {
            const Icon = feat.icon;
            return (
              <div key={index} className="glass-card hover-glow">
                <div style={{ width: '45px', height: '45px', borderRadius: '8px', background: 'var(--primary-glow)', display: 'flex', alignItems: 'center', justifyContents: 'center', color: 'var(--primary)', marginBottom: '1.25rem', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                  <Icon size={22} />
                </div>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.5rem' }}>{feat.name}</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', lineHeight: 1.5 }}>{feat.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Stepper Guide */}
      <section style={{ background: 'var(--bg-sidebar)', padding: '5rem 0', borderTop: '1px solid var(--border-color)', borderBottom: '1px solid var(--border-color)' }}>
        <div className="page-wrapper">
          <h2 style={{ textAlign: 'center', fontSize: '2.25rem', fontWeight: 800, marginBottom: '0.5rem' }}>How It Works</h2>
          <p style={{ textAlign: 'center', color: 'var(--text-muted)', marginBottom: '4rem' }}>Four automated phases to master your professional target tracks.</p>
          
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2rem', justifyContent: 'space-between' }}>
            {steps.map((step, index) => (
              <div key={index} style={{ flex: '1 1 200px', display: 'flex', flexDirection: 'column', gap: '0.75rem', position: 'relative' }}>
                <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%)', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>
                  {index + 1}
                </div>
                <h3 style={{ fontSize: '1.15rem', fontWeight: 700 }}>{step.title}</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.5 }}>{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="page-wrapper" style={{ padding: '5rem 0' }}>
        <h2 style={{ textAlign: 'center', fontSize: '2.25rem', fontWeight: 800, marginBottom: '0.5rem' }}>Success Stories</h2>
        <p style={{ textAlign: 'center', color: 'var(--text-muted)', marginBottom: '4rem' }}>Candidate results delivered by our career optimization engine.</p>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2rem' }}>
          {testimonials.map((test, index) => (
            <div key={index} className="glass-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <p style={{ fontStyle: 'italic', lineHeight: 1.6, color: 'var(--text-main)', marginBottom: '1.5rem' }}>"{test.quote}"</p>
              <div>
                <p style={{ fontWeight: 600, color: 'var(--primary)' }}>{test.author}</p>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-light)' }}>{test.company}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ accordion */}
      <section className="page-wrapper" style={{ padding: '4rem 0', maxWidth: '800px' }}>
        <h2 style={{ textAlign: 'center', fontSize: '2.25rem', fontWeight: 800, marginBottom: '0.5rem' }}>Frequently Asked Questions</h2>
        <p style={{ textAlign: 'center', color: 'var(--text-muted)', marginBottom: '3rem' }}>Common parameters regarding security, processing, and administrative CRUD features.</p>
        
        <div className="glass-card" style={{ padding: '1rem 2rem' }}>
          {faqs.map((faq, index) => (
            <div key={index} className="accordion-item">
              <div onClick={() => toggleFaq(index)} className="accordion-header">
                <span>{faq.q}</span>
                {activeFaq === index ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
              </div>
              {activeFaq === index && (
                <div className="accordion-body">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer style={{ borderTop: '1px solid var(--border-color)', padding: '3rem 2rem', background: 'var(--bg-sidebar)' }}>
        <div className="page-wrapper" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '2rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '0.75rem' }}>
              <Sparkles />
              <span>CAREER AI</span>
            </div>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-light)', maxWidth: '300px', lineHeight: 1.5 }}>
              A premium generative-inspired MERN suite optimizing recruitment pipelines, candidate roadmaps, and mock interview drills.
            </p>
          </div>
          
          <div style={{ display: 'flex', gap: '3rem' }}>
            <div>
              <h4 style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: '1rem', color: 'var(--text-main)' }}>Platform</h4>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.85rem' }}>
                <li><Link to="/login" style={{ color: 'var(--text-muted)' }}>Resume Scoring</Link></li>
                <li><Link to="/login" style={{ color: 'var(--text-muted)' }}>Roadmap Builder</Link></li>
                <li><Link to="/login" style={{ color: 'var(--text-muted)' }}>Mock Chats</Link></li>
              </ul>
            </div>
            <div>
              <h4 style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: '1rem', color: 'var(--text-main)' }}>Company</h4>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                <li>About Us</li>
                <li>Privacy Policy</li>
                <li>Terms of Service</li>
              </ul>
            </div>
          </div>
        </div>
        <div style={{ textAlign: 'center', marginTop: '3rem', fontSize: '0.8rem', color: 'var(--text-light)' }}>
          &copy; {new Date().getFullYear()} CAREER AI platform. Constructed using React, Mongoose, Express, Node.js, and Lucide. All rights reserved.
        </div>
      </footer>
    </div>
  );
};

export default Landing;
