import { useState, useEffect } from 'react';
import Groq from 'groq-sdk';
import { X, Send, Copy, RotateCcw, Mail, ExternalLink, Sparkles, Loader2, Check } from 'lucide-react';
import { electionApi } from '../services/api';

const EmailModal = ({ isOpen, onClose }) => {
  const [to, setTo] = useState('contact@eci.gov.in');
  const [subject, setSubject] = useState('');
  const [issueType, setIssueType] = useState('Voter ID Problem');
  const [description, setDescription] = useState('');
  const [generatedEmail, setGeneratedEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  const issueSubjects = {
    'Voter ID Problem': 'Request for Resolution of Voter ID Issue',
    'Booth Malpractice Report': 'Urgent Report of Election Malpractice at Polling Booth',
    'Candidate Violation Report': 'Formal Complaint regarding Candidate Code of Conduct Violation',
    'General Election Query': 'Inquiry regarding Election Process/Details',
    'Request for Information': 'Request for Official Information under ECI Guidelines'
  };


  const handleGenerate = async () => {
    if (!description || description.trim().length < 10) {
      alert("Please describe your issue in at least 10 characters.");
      return;
    }

    if (!import.meta.env.VITE_GROQ_API_KEY) {
      console.error("GROQ API KEY MISSING - Check .env file");
      setError("API key missing. Please add VITE_GROQ_API_KEY to .env file");
      return;
    }

    setLoading(true);
    setGeneratedEmail("");
    setError("");
    
    try {
      const client = new Groq({
        apiKey: import.meta.env.VITE_GROQ_API_KEY,
        dangerouslyAllowBrowser: true
      });

      const response = await client.chat.completions.create({
        model: "meta-llama/llama-4-scout-17b-16e-instruct",
        messages: [
          {
            role: "system",
            content: "You are an expert at writing formal Indian government complaint emails. Write professional, clear, concise emails under 150 words."
          },
          {
            role: "user",
            content: `Write a formal email to ${to} about: ${issueType}.
          Issue details: ${description}
          
          Format:
          Dear Sir/Madam,
          
          [3-4 sentences about the issue]
          
          [Requested action]
          
          Thanking you,
          Yours faithfully,
          [Citizen]`
          }
        ],
        max_tokens: 400,
        temperature: 0.5
      });

      const emailText = response.choices[0]?.message?.content;
      if (emailText) {
        setGeneratedEmail(emailText);
      } else {
        throw new Error("Empty response");
      }

    } catch (error) {
      console.error("Email error:", error);
      setGeneratedEmail(`Dear Sir/Madam,

I am writing to bring to your attention regarding ${issueType}.

${description}

I kindly request you to look into this matter and take necessary action at the earliest.

Thanking you,
Yours faithfully,
[Your Name]
[Your EPIC Number]
[Your Contact Number]`);
    }

    setLoading(false);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedEmail);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const openInGmail = () => {
    window.open(`https://mail.google.com/mail/?view=cm&to=${to}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(generatedEmail)}`);
  };

  const openInMailApp = () => {
    window.location.href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(generatedEmail)}`;
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-white dark:bg-slate-900 w-full max-w-6xl h-[90vh] rounded-3xl shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800 flex flex-col relative">
        <button onClick={onClose} className="absolute top-6 right-6 p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors z-10">
          <X size={24} />
        </button>

        <div className="p-8 border-b dark:border-slate-800 flex items-center gap-3">
          <div className="p-3 bg-blue-500/10 text-blue-500 rounded-2xl">
            <Mail size={24} />
          </div>
          <div>
            <h2 className="text-2xl font-bold">AI Email Composer</h2>
            <p className="text-sm text-slate-500">Draft professional emails to election authorities</p>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 md:p-8">
          <div className="email-wrapper">
            {/* Left Side - Form */}
            <div className="email-form-card space-y-6">
              <div className="space-y-4">
                <div className="form-field">
                  <label className="form-label">To Authority</label>
                <select 
                  value={to} 
                  onChange={(e) => setTo(e.target.value)}
                  className="form-control"
                >
                  <option value="contact@eci.gov.in">Election Commission of India (HQ)</option>
                  <option value="ceo-tamilnadu@eci.gov.in">CEO - Tamil Nadu</option>
                  <option value="ceo-delhi@eci.gov.in">CEO - Delhi</option>
                  <option value="custom">Custom Address...</option>
                </select>
                {to === 'custom' && (
                  <input 
                    placeholder="Enter email address..."
                    className="form-control mt-2"
                    onBlur={(e) => setTo(e.target.value)}
                  />
                )}
              </div>

                <div className="form-field">
                  <label className="form-label">Issue Type</label>
                <select 
                  value={issueType} 
                  onChange={(e) => {
                    const newType = e.target.value;
                    setIssueType(newType);
                    setSubject(issueSubjects[newType] || '');
                  }}
                  className="form-control"
                >
                  {Object.keys(issueSubjects).map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>

                <div className="form-field">
                  <label className="form-label">Subject Line</label>
                <input 
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="form-control"
                />
              </div>

                <div className="form-field">
                  <label className="form-label">Describe Your Issue</label>
                <textarea 
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the details, dates, and locations related to your issue..."
                  className="form-control"
                />
              </div>
            </div>

            {error && (
              <div className="p-3 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 text-xs font-bold rounded-xl animate-in fade-in zoom-in-95">
                ⚠️ {error}
              </div>
            )}

            <button 
              onClick={handleGenerate}
              disabled={loading || !description.trim()}
              className="generate-email-btn w-full mt-6"
            >
              {loading ? <Loader2 className="animate-spin" /> : <Sparkles size={20} />}
              Generate with AI
            </button>
          </div>

            {/* Right Side - Preview */}
            <div className="email-preview-card flex flex-col">
              <div className="flex justify-between items-center mb-4">
                <label className="form-label !mb-0">Preview Draft</label>
              {generatedEmail && (
                <button onClick={() => setGeneratedEmail('')} className="text-xs text-slate-500 hover:text-red-500 flex items-center gap-1">
                  <RotateCcw size={12} /> Clear
                </button>
              )}
            </div>

              <div className="email-preview-box flex-1 relative overflow-y-auto">
              {loading ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
                  <Loader2 size={32} className="animate-spin text-blue-500" />
                  <p className="text-slate-500 animate-pulse">VoteBot is drafting your email...</p>
                </div>
              ) : generatedEmail ? (
                <div className="whitespace-pre-wrap">{generatedEmail}</div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-slate-400 text-center space-y-4">
                  <Sparkles size={48} className="opacity-20" />
                  <p>Your generated email will appear here.<br/>Fill the form and click generate.</p>
                </div>
              )}
            </div>

              {generatedEmail && !loading && (
                <div className="email-action-btns mt-6">
                  <div className="grid grid-cols-2 gap-3">
                    <button onClick={copyToClipboard} className="copy-email-btn">
                      {copied ? <Check size={18} className="text-green-500" /> : <Copy size={18} />} {copied ? 'Copied!' : 'Copy Email'}
                    </button>
                    <button onClick={openInGmail} className="gmail-btn">
                      <ExternalLink size={18} /> Open in Gmail
                    </button>
                  </div>
                  <button onClick={openInMailApp} className="email-action-btn primary p-3 bg-slate-800 text-white rounded-xl flex items-center justify-center gap-2 text-sm font-bold hover:opacity-90 transition-all w-full mt-1">
                    <Mail size={18} /> Open in Default Mail App
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmailModal;
