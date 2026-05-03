import { useState } from 'react';
import { Gavel, AlertTriangle, ShieldCheck, Phone, AppWindow, Globe, Info, MessageSquare, Scale, BookOpen, Send, ShieldAlert } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import Groq from "groq-sdk";

const Rules = () => {
  const { language } = useLanguage();
  const [violationInput, setViolationInput] = useState("");
  const [violationResult, setViolationResult] = useState(null);
  const [violationLoading, setViolationLoading] = useState(false);

  // Section 1: Violations
  const violations = [
    { title: "Bribing voters", law: "Section 171B IPC", penalty: "1 year jail + fine", severity: "High", icon: ShieldAlert },
    { title: "Booth capturing", law: "Section 135A RPA 1951", penalty: "3 years jail", severity: "High", icon: ShieldAlert },
    { title: "Campaigning within 48 hours", law: "Section 126 RPA 1951", penalty: "2 years jail", severity: "High", icon: ShieldAlert },
    { title: "Voting more than once", law: "Section 62(5) RPA 1951", penalty: "Disqualification", severity: "High", icon: ShieldAlert },
    { title: "Defacing public property", law: "Section 127A RPA 1951", penalty: "Fine", severity: "Medium", icon: AlertTriangle },
    { title: "Using govt resources", law: "MCC Violation", penalty: "Disqualification", severity: "High", icon: ShieldAlert },
    { title: "Carrying weapons", law: "Section 134B RPA 1951", penalty: "2 years jail", severity: "High", icon: ShieldAlert },
    { title: "Impersonating a voter", law: "Section 171D IPC", penalty: "1 year jail", severity: "Medium", icon: AlertTriangle },
    { title: "Exit poll violation", law: "Section 126A RPA 1951", penalty: "2 years jail", severity: "Medium", icon: AlertTriangle },
    { title: "Spreading fake news", law: "IT Act Section 66", penalty: "3 years jail", severity: "High", icon: ShieldAlert },
  ];

  // Section 4: Rights
  const rights = [
    { title: "Right to Vote", law: "Article 326", desc: "Every citizen above 18 has the right to vote." },
    { title: "Secret Ballot", law: "Rules 1961", desc: "No one can see who you voted for." },
    { title: "Right to NOTA", law: "SC Judgment 2013", desc: "Right to reject all candidates." },
    { title: "Know Your Candidate", law: "Article 19(1)(a)", desc: "Right to know criminal records." },
    { title: "Right to Complain", law: "ECI Guidelines", desc: "Right to report any malpractice." },
  ];

  const checkViolation = async (e) => {
    if (e) e.preventDefault();
    
    if (!violationInput || violationInput.trim().length < 5) {
      alert("Please describe the situation in detail.");
      return;
    }

    if (!import.meta.env.VITE_GROQ_API_KEY) {
      console.error("GROQ API KEY MISSING - Check .env file");
      alert("API key missing. Please add VITE_GROQ_API_KEY to .env file");
      return;
    }

    setViolationLoading(true);
    setViolationResult(null);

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
            content: `You are an Indian election law expert.
            Analyze situations and respond in this EXACT JSON format only, no other text:
            {
              "isViolation": true/false,
              "severity": "High/Medium/Low/None",
              "lawViolated": "specific section or None",
              "explanation": "2-3 sentences explaining",
              "punishment": "punishment or None",
              "action": "what person should do"
            }`
          },
          {
            role: "user",
            content: `Check if this violates Indian election rules: "${violationInput}"`
          }
        ],
        max_tokens: 400,
        temperature: 0.2
      });

      const resultText = response.choices[0]?.message?.content || "";
      
      try {
        const jsonMatch = resultText.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]);
          setViolationResult(parsed);
        } else {
          throw new Error("No JSON found");
        }
      } catch (parseError) {
        setViolationResult({
          isViolation: false,
          severity: "Unknown",
          lawViolated: "Could not determine",
          explanation: resultText,
          punishment: "Please consult ECI",
          action: "Call 1950 for guidance"
        });
      }

    } catch (error) {
      console.error("Violation check error:", error);
      setViolationResult({
        isViolation: null,
        severity: "Unknown",
        lawViolated: "API Error",
        explanation: "Could not connect to AI. Please try again.",
        punishment: "N/A",
        action: "Call ECI helpline: 1950 or visit eci.gov.in"
      });
    }

    setViolationLoading(false);
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'High': return 'severity-high';
      case 'Medium': return 'severity-medium';
      case 'Low': return 'severity-low';
      default: return 'severity-low';
    }
  };

  return (
    <div className="rules-container">
      <div className="text-center space-y-4 mb-8">
        <h2 className="text-4xl md:text-6xl font-black tracking-tight">
          <span className="bg-gradient-to-r from-red-500 to-orange-500 bg-clip-text text-transparent">
            Know Your Limits
          </span>
        </h2>
        <p className="text-xl text-slate-500 max-w-2xl mx-auto">
          Understand election violations, penalties, and your fundamental rights as a voter.
        </p>
      </div>

      <section>
        <h3 className="text-2xl font-bold mb-8 flex items-center gap-2">
          <ShieldAlert className="text-red-500" /> Major Rule Violations
        </h3>
        <div className="violations-grid">
          {(violations || []).map((v, i) => (
            <div key={i} className="violation-card">
              <div className="violation-header">
                <div className={`p-2 rounded-lg border ${getSeverityColor(v.severity)}`}>
                  <v.icon size={20} />
                </div>
                <span className={`severity-badge ${getSeverityColor(v.severity)}`}>
                  {v.severity}
                </span>
              </div>
              <h4 className="text-lg font-bold mb-2">{v.title}</h4>
              <div className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
                <p className="v-law">
                  <Scale size={14} className="text-slate-400" /> {v.law}
                </p>
                <p className="flex items-center gap-2">
                  <Gavel size={14} className="text-slate-400" /> {v.penalty}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="violation-checker">
        <div className="max-w-3xl mx-auto space-y-8">
          <div className="text-center space-y-2">
            <h3 className="text-3xl font-bold flex items-center justify-center gap-3">
              <MessageSquare className="text-election-saffron" /> AI Violation Checker
            </h3>
            <p className="text-slate-500 dark:text-slate-400">Describe a situation to check if it violates election rules</p>
          </div>
          
          <form onSubmit={checkViolation} className="space-y-4">
            <textarea 
              value={violationInput}
              onChange={(e) => setViolationInput(e.target.value)}
              className="checker-textarea"
              placeholder="Example: Someone is distributing cash near the polling booth..."
            />
            <button 
              disabled={violationLoading || !violationInput.trim()}
              className="check-btn"
            >
              {violationLoading ? "Analyzing..." : "Check for Violation"} <Send size={20} />
            </button>
          </form>

          {violationResult && (
            <div className="animate-in fade-in slide-in-from-bottom-4">
              <div className={`violation-result ${violationResult.isViolation ? 'violation' : 'clean'}`}>
                <div className="space-y-6">
                  <div className="flex items-center justify-between flex-wrap gap-4">
                    <div className="flex items-center gap-3">
                      <span className={`px-4 py-2 rounded-xl text-sm font-black uppercase tracking-widest border ${violationResult.isViolation ? 'bg-red-500 text-white border-red-500' : 'bg-green-500 text-white border-green-500'}`}>
                        {violationResult.isViolation ? '⚠️ VIOLATION DETECTED' : '✅ NO VIOLATION'}
                      </span>
                      {violationResult.severity && (
                        <span className={`px-4 py-2 rounded-xl text-sm font-black uppercase tracking-widest border ${getSeverityColor(violationResult.severity)}`}>
                          Severity: {violationResult.severity}
                        </span>
                      )}
                    </div>
                    {violationResult.isViolation && (
                      <div className="flex gap-2">
                        <a href="tel:1950" className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-xl font-bold text-xs hover:bg-red-700 transition-all">
                          <Phone size={14} /> Call 1950
                        </a>
                        <a href="https://cvigil.eci.gov.in" target="_blank" rel="noreferrer" className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-xl font-bold text-xs hover:opacity-90 transition-all">
                          <AppWindow size={14} /> cVIGIL App
                        </a>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-4 text-sm">
                    <div className="flex gap-3">
                      <Scale className="text-slate-400 shrink-0" size={18} />
                      <p><strong>Law Violated:</strong> {violationResult.lawViolated}</p>
                    </div>
                    <div className="flex gap-3">
                      <Info className="text-slate-400 shrink-0" size={18} />
                      <p><strong>Explanation:</strong> {violationResult.explanation}</p>
                    </div>
                    <div className="flex gap-3">
                      <ShieldAlert className="text-slate-400 shrink-0" size={18} />
                      <p><strong>Punishment:</strong> {violationResult.punishment}</p>
                    </div>
                    <div className="flex gap-3">
                      <ShieldCheck className="text-election-green shrink-0" size={18} />
                      <p><strong>Recommended Action:</strong> {violationResult.action}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-12 mt-12">
        <div className="report-section">
          <h3 className="text-2xl font-bold flex items-center gap-2 mb-6">
            <Info className="text-blue-500" /> How to Report?
          </h3>
          <div className="report-cards space-y-4">
            <div className="report-card p-6 flex items-center gap-6" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '24px' }}>
              <div className="p-4 bg-blue-500/10 text-blue-500 rounded-2xl">
                <Phone size={32} />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">ECI Helpline</p>
                <p className="text-3xl font-black">1950</p>
                <p className="text-xs text-slate-400">Toll-free across India</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="report-card p-6 space-y-4 text-center" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '24px' }}>
                <AppWindow className="mx-auto text-election-green" size={32} />
                <p className="font-bold text-sm">cVIGIL App</p>
                <p className="text-[10px] text-slate-500">Live reporting with photos/videos</p>
              </div>
              <div className="report-card p-6 space-y-4 text-center" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '24px' }}>
                <Globe className="mx-auto text-purple-500" size={32} />
                <p className="font-bold text-sm">NGS Portal</p>
                <p className="text-[10px] text-slate-500">National Grievance Services</p>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-8">
          <h3 className="text-2xl font-bold flex items-center gap-2 mb-6">
            <BookOpen className="text-election-green" /> Know Your Rights
          </h3>
          <div className="rights-list space-y-3">
            {(rights || []).map((r, i) => (
              <div key={i} className="right-item p-4 flex gap-4" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '16px' }}>
                <div className="p-2 bg-slate-100 dark:bg-slate-800 rounded-lg text-slate-500 h-fit mt-1">
                  <ShieldCheck size={18} />
                </div>
                <div>
                  <h4 className="font-bold text-sm">{r.title} <span className="text-[10px] font-mono text-slate-400 ml-2">({r.law})</span></h4>
                  <p className="text-xs text-slate-500 mt-1">{r.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Rules;
