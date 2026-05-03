import { useState, useEffect, useRef } from 'react';
import Groq from 'groq-sdk';
import { Send, Trash2, Copy, Check, Volume2, Mic, MicOff, VolumeX, Sparkles, HelpCircle, Link as LinkIcon, ExternalLink, X, ChevronUp } from 'lucide-react';
import { electionApi } from '../services/api';
import { useLanguage } from '../context/LanguageContext';

const OFFICIAL_LINKS = [
  { title: "Register as Voter", url: "https://voters.eci.gov.in", icon: "🗳️", desc: "Official voter registration portal", keywords: ["voter id", "register", "apply", "new voter"] },
  { title: "Check Voter List", url: "https://electoralsearch.eci.gov.in", icon: "🔍", desc: "Search your name in voter list", keywords: ["search", "check list", "voter search", "name in list"] },
  { title: "Download Voter ID", url: "https://www.nvsp.in", icon: "📄", desc: "NVSP - Download e-EPIC card", keywords: ["voter id", "download", "epic", "e-epic"] },
  { title: "File Complaint", url: "https://pgportal.gov.in", icon: "📝", desc: "National Grievance Services", keywords: ["complaint", "report", "grievance", "issue"] },
  { title: "cVIGIL App", url: "https://cvigil.eci.gov.in", icon: "📸", desc: "Report election violations", keywords: ["complaint", "report", "violation", "cvigil", "malpractice"] },
  { title: "Know Your Candidate", url: "https://myneta.info", icon: "👤", desc: "Check candidate criminal records", keywords: ["candidate", "criminal", "myneta", "affidavit"] },
  { title: "Election Results", url: "https://results.eci.gov.in", icon: "📊", desc: "Official ECI results portal", keywords: ["result", "counting", "who won", "lead"] },
  { title: "Voter Helpline", url: "tel:1950", icon: "📞", desc: "Call 1950 - Toll free helpline", keywords: ["help", "call", "1950", "support"] }
];

const ChatPage = () => {
  const { language } = useLanguage();
  const [messages, setMessages] = useState([
    { role: "assistant", content: language === 'en' 
        ? "Namaste! 🙏 I'm **VoteBot** — your AI-powered Indian Election Assistant. How can I help you today?"
        : "நமஸ்தே! 🙏 நான் **VoteBot** — உங்கள் AI-மூலம் இயங்கும் இந்திய தேர்தல் உதவியாளர். இன்று நான் உங்களுக்கு எப்படி உதவ முடியும்?" 
    }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState(null);
  const [isListening, setIsListening] = useState(false);
  const [speakingIndex, setSpeakingIndex] = useState(null);
  const [autoRead, setAutoRead] = useState(true);
  const [suggestions, setSuggestions] = useState(["Tell me more", "How to register?", "Election Laws"]);
  const [highlightedLinks, setHighlightedLinks] = useState([]);
  const [showMobileLinks, setShowMobileLinks] = useState(false);
  const scrollRef = useRef(null);

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const recognition = useRef(null);

  useEffect(() => {
    if (SpeechRecognition) {
      recognition.current = new SpeechRecognition();
      recognition.current.continuous = false;
      recognition.current.interimResults = false;
      recognition.current.lang = language === 'en' ? 'en-IN' : 'ta-IN';

      recognition.current.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setInput(transcript);
        setIsListening(false);
      };

      recognition.current.onerror = () => setIsListening(false);
      recognition.current.onend = () => setIsListening(false);
    }
  }, [language]);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const detectTopics = (text) => {
    const lowerText = text.toLowerCase();
    const matches = OFFICIAL_LINKS.filter(link => 
      link.keywords.some(keyword => lowerText.includes(keyword))
    ).map(link => link.title);
    setHighlightedLinks(matches);
  };

  const handleSend = async (e, text = null) => {
    if (e) e.preventDefault();
    const userText = text || input.trim();
    if (!userText || loading) return;

    if (!import.meta.env.VITE_GROQ_API_KEY) {
      console.error("GROQ API KEY MISSING - Check .env file");
      setMessages(prev => [...prev, { role: "assistant", content: "API key missing. Please add VITE_GROQ_API_KEY to .env file" }]);
      return;
    }

    window.speechSynthesis.cancel();
    setSpeakingIndex(null);
    setSuggestions([]);

    const userMessage = { role: 'user', content: userText };
    setMessages(prev => [...prev, userMessage, { role: 'assistant', content: '' }]);
    if (!text) setInput("");
    setLoading(true);

    try {
      const client = new Groq({
        apiKey: import.meta.env.VITE_GROQ_API_KEY,
        dangerouslyAllowBrowser: true
      });

      const systemPrompt = `You are VoteBot, an expert friendly Indian election assistant.
    Format responses with bullet points when listing items.
    Keep responses under 200 words.
    Use simple language everyone understands.
    Add relevant emojis occasionally.
    End with: "Want to know more about: [related topic]?"
    ${language === "ta" ? "Always respond in Tamil language." : ""}`;

      const response = await client.chat.completions.create({
        model: "meta-llama/llama-4-scout-17b-16e-instruct",
        messages: [
          { role: "system", content: systemPrompt },
          ...messages.map(m => ({ role: m.role, content: m.content })),
          userMessage
        ],
        max_tokens: 1024,
        temperature: 0.7
      });

      const reply = response.choices[0]?.message?.content || "I could not process that. Please try again.";
      
      setMessages(prev => {
        const updated = [...prev];
        updated[updated.length - 1] = { role: 'assistant', content: reply };
        return updated;
      });

      if (autoRead) speak(reply, messages.length + 1);
      detectTopics(reply);

      // Update suggestions
      const match = reply.match(/Want to know more about: (.*?)\?/i);
      if (match) {
        setSuggestions([`Tell me more about ${match[1]}`, "How do I report this?", "What are the penalties?"]);
      } else {
        setSuggestions(["Rules for voting", "Booth details", "NOTA info"]);
      }

    } catch (error) {
      console.error("Chat error:", error);
      setMessages(prev => {
        const updated = [...prev];
        updated[updated.length - 1] = { 
          role: "assistant", 
          content: `I'm having trouble connecting. Here are some quick answers:
          
- Voter Registration: Visit voters.eci.gov.in
- Check Voter List: electoralsearch.eci.gov.in  
- ECI Helpline: Call 1950 (toll-free)
- Report Violation: Use cVIGIL app
- Download Voter ID: nvsp.in` 
        };
        return updated;
      });
    } finally {
      setLoading(false);
    }
  };

  const speak = (text, index) => {
    if (speakingIndex === index) {
      window.speechSynthesis.cancel();
      setSpeakingIndex(null);
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();
    let selectedVoice = language === 'en' 
      ? voices.find(v => v.lang.startsWith('en-IN') && v.name.includes('Google')) || voices.find(v => v.lang.startsWith('en-IN'))
      : voices.find(v => v.lang.startsWith('ta'));
    
    if (selectedVoice) utterance.voice = selectedVoice;
    utterance.lang = language === 'en' ? 'en-IN' : 'ta-IN';
    utterance.onend = () => setSpeakingIndex(null);
    setSpeakingIndex(index);
    window.speechSynthesis.speak(utterance);
  };

  const toggleListening = () => {
    window.speechSynthesis.cancel();
    setSpeakingIndex(null);
    if (isListening) {
      recognition.current?.stop();
    } else {
      setIsListening(true);
      recognition.current?.start();
    }
  };

  const copyToClipboard = (text, index) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div className="chat-layout">
      <div className="chat-main" ref={scrollRef}>
        <div className="messages">
          {(messages || []).map((msg, i) => (
            <div key={i} className={`message ${msg.role === 'user' ? 'user' : 'assistant'}`}>
              <div className="msg-avatar">
                {msg.role === 'user' ? '👤' : '🤖'}
              </div>
              <div className="msg-bubble">
                <div className="prose prose-slate dark:prose-invert max-w-none text-sm md:text-base whitespace-pre-wrap" style={{ color: 'inherit' }}>
                  {msg.content}
                </div>
                
                {msg.role === 'assistant' && msg.content && (
                  <div style={{display: 'flex', gap: '8px', marginTop: '12px'}}>
                    <button onClick={() => speak(msg.content, i)} className="btn-secondary" style={{ padding: '4px 8px' }}>
                      <Volume2 size={14} />
                    </button>
                    <button onClick={() => copyToClipboard(msg.content, i)} className="btn-secondary relative" style={{ padding: '4px 8px' }}>
                      {copiedIndex === i ? <Check size={14} className="text-green-500" /> : <Copy size={14} />}
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
          {loading && !messages[messages.length-1].content && (
            <div className="message assistant">
              <div className="msg-avatar">🤖</div>
              <div className="msg-bubble" style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
                <div className="w-2 h-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                <div className="w-2 h-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                <div className="w-2 h-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          )}
        </div>
        <div className="p-4 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
          {!loading && (suggestions || []).length > 0 && (
            <div className="quick-topics" style={{ marginBottom: '16px' }}>
              {(suggestions || []).map((s, i) => (
                <button key={i} onClick={(e) => handleSend(e, s)} className="topic-chip">
                  {s}
                </button>
              ))}
            </div>
          )}

          <form onSubmit={handleSend} className="chat-input-row">
            <button type="button" onClick={() => setMessages([messages[0]])} className="clear-btn" title="Clear Chat">
              <Trash2 size={20} />
            </button>
            <button type="button" onClick={toggleListening} className={`mic-btn ${isListening ? 'active' : ''}`} title="Voice Input">
              {isListening ? <MicOff size={20} /> : <Mic size={20} />}
            </button>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask VoteBot about elections..."
              className="chat-input"
            />
            <button type="submit" disabled={!input.trim() || loading} className="send-btn">
              <Send size={20} />
            </button>
          </form>
        </div>
      </div>
      
      {/* Voice Read Toggle (Bottom Left) */}
      <button 
        className="btn-secondary"
        style={{position: 'fixed', bottom: '20px', left: '20px', zIndex: 60, background: autoRead ? 'var(--saffron)' : 'var(--bg-card)', color: autoRead ? 'white' : 'var(--text-2)', padding: '12px', borderRadius: '50%'}}
        onClick={() => setAutoRead(!autoRead)}
      >
        {autoRead ? <Volume2 size={24} /> : <VolumeX size={24} />}
      </button>
    </div>
  );
};

export default ChatPage;
