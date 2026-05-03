import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { useState, useEffect, Component } from 'react';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Steps from './pages/Steps';
import MapPage from './pages/MapPage';
import ChatPage from './pages/ChatPage';
import QuizPage from './pages/QuizPage';
import TodoPage from './pages/TodoPage';
import VoterSearch from './pages/VoterSearch';
import Rules from './pages/Rules';
import EmailModal from './components/EmailModal';

const TIMELINE = [
  { 
    icon: "📢", 
    title: "Election Announcement", 
    desc: "Election Commission of India announces election dates and schedule through press conference",
    color: "#FF9933"
  },
  { 
    icon: "📋", 
    title: "Model Code of Conduct", 
    desc: "MCC comes into effect immediately after announcement. Political parties must follow strict guidelines",
    color: "#138808"
  },
  { 
    icon: "📝", 
    title: "Nomination Filing", 
    desc: "Candidates file nomination papers at returning officer's office with required documents and security deposit",
    color: "#000080"
  },
  { 
    icon: "🔍", 
    title: "Scrutiny of Nominations", 
    desc: "Returning officer scrutinizes all nomination papers for eligibility and completeness",
    color: "#FF9933"
  },
  { 
    icon: "↩️", 
    title: "Withdrawal of Candidature", 
    desc: "Last date for candidates to withdraw their nominations if they change their mind",
    color: "#138808"
  },
  { 
    icon: "📣", 
    title: "Election Campaign", 
    desc: "Political parties and candidates campaign across constituencies to get votes from citizens",
    color: "#000080"
  },
  { 
    icon: "🔇", 
    title: "Campaign Silence Period", 
    desc: "All campaigning must stop 48 hours before voting day. Violation is punishable by law",
    color: "#FF9933"
  },
  { 
    icon: "🗳️", 
    title: "Voting Day", 
    desc: "Citizens cast their votes at designated polling booths from 7:00 AM to 6:00 PM",
    color: "#138808"
  },
  { 
    icon: "🔒", 
    title: "EVM Sealing", 
    desc: "Electronic Voting Machines are sealed and stored securely under guard after voting ends",
    color: "#000080"
  },
  { 
    icon: "📊", 
    title: "Vote Counting", 
    desc: "Votes are counted on the designated counting day under strict supervision",
    color: "#FF9933"
  },
  { 
    icon: "🏆", 
    title: "Results Declaration", 
    desc: "Winners are officially declared and election certificates are issued by returning officer",
    color: "#138808"
  }
];

const NEARBY_BOOTHS = [
  {
    id: 1,
    name: "Government Higher Secondary School",
    address: "Anna Nagar, Chennai - 600040",
    distance: "0.3 km",
    boothNo: "Booth 12",
    timing: "7:00 AM - 6:00 PM",
    totalVoters: 1245,
    status: "Active"
  },
  {
    id: 2,
    name: "Municipal Primary School",
    address: "T Nagar, Chennai - 600017",
    distance: "0.7 km",
    boothNo: "Booth 15",
    timing: "7:00 AM - 6:00 PM",
    totalVoters: 987,
    status: "Active"
  },
  {
    id: 3,
    name: "Community Hall",
    address: "Adyar, Chennai - 600020",
    distance: "1.2 km",
    boothNo: "Booth 23",
    timing: "7:00 AM - 6:00 PM",
    totalVoters: 1102,
    status: "Active"
  },
  {
    id: 4,
    name: "Panchayat Office Building",
    address: "Velachery, Chennai - 600042",
    distance: "1.8 km",
    boothNo: "Booth 31",
    timing: "7:00 AM - 6:00 PM",
    totalVoters: 876,
    status: "Active"
  }
];

class ErrorBoundary extends Component {
  state = { hasError: false };
  static getDerivedStateFromError(error) { return { hasError: true }; }
  componentDidCatch(error, errorInfo) {
    console.error("App Error:", error, errorInfo);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="app flex-center" style={{ flexDirection: "column", minHeight: "100vh", padding: "40px", textAlign: "center" }}>
          <h2 style={{ fontSize: "2rem", fontWeight: 900, marginBottom: "16px" }}>🗳️ VoteBot</h2>
          <p style={{ color: "var(--text-2)", marginBottom: "24px" }}>Something went wrong. Please refresh the page.</p>
          <button 
            className="btn-primary"
            onClick={() => window.location.reload()}
          >
            Refresh Page
          </button>
          <p style={{ marginTop: "32px", fontSize: "12px", color: "var(--text-3)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "1px" }}>ECI Helpline: 1950</p>
        </div>
      );
    }
    return this.props.children;
  }
}

function AppContent() {
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const { darkMode } = useTheme();

  return (
    <div className={`app ${!darkMode ? 'light' : ''}`}>
      <Router>
        <Navbar onOpenEmail={() => setIsEmailModalOpen(true)} />
        <EmailModal isOpen={isEmailModalOpen} onClose={() => setIsEmailModalOpen(false)} />
        
        <main className="content">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/steps" element={<Steps timelineData={TIMELINE} />} />
            <Route path="/search" element={<VoterSearch />} />
            <Route path="/map" element={<MapPage boothsData={NEARBY_BOOTHS} />} />
            <Route path="/chat" element={<ChatPage />} />
            <Route path="/quiz" element={<QuizPage />} />
            <Route path="/rules" element={<Rules />} />
            <Route path="/todo" element={<TodoPage />} />
          </Routes>
        </main>
      </Router>
    </div>
  );
}

function App() {
  useEffect(() => {
    if (!import.meta.env.VITE_GROQ_API_KEY) {
      console.error("⚠️ VITE_GROQ_API_KEY is missing from .env file!");
      alert("⚠️ API Key missing! Please add VITE_GROQ_API_KEY to your .env file and restart the server.");
    } else {
      console.log("✅ Groq API Key loaded successfully");
    }
  }, []);

  return (
    <ErrorBoundary>
      <ThemeProvider>
        <LanguageProvider>
          <AppContent />
        </LanguageProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
