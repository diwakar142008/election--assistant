import { useEffect, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { ArrowRight, Vote, MapPin, MessageSquare, BrainCircuit, Search, Sparkles, Clock, Gavel } from 'lucide-react';
import { Link } from 'react-router-dom';
import SloganTicker from '../components/SloganTicker';
import { electionApi } from '../services/api';

const Home = () => {
  const { language, t } = useLanguage();
  const [suggestion, setSuggestion] = useState(null);

  useEffect(() => {
    const fetchSuggestions = async () => {
      try {
        const data = await electionApi.getSuggestions();
        setSuggestion(data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchSuggestions();
  }, []);

  const features = [
    { title: t('nav.steps'), icon: Vote, color: 'text-election-saffron', path: '/steps', desc: 'Understand the step-by-step voting process.' },
    { title: t('nav.map'), icon: MapPin, color: 'text-blue-500', path: '/map', desc: 'Find your nearest polling booth easily.' },
    { title: 'Search Voter', icon: Search, color: 'text-green-500', path: '/search', desc: 'Check your name in the official voter list.' },
    { title: t('nav.chat'), icon: MessageSquare, color: 'text-purple-500', path: '/chat', desc: 'Get instant answers from our AI assistant.' },
    { title: 'Election Rules', icon: Gavel, color: 'text-red-500', path: '/rules', desc: 'Essential conduct rules for voting day.' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="hero mb-16">
        <SloganTicker />
        <h1 className="hero-title">
          {t('home.title')}
        </h1>
        <p className="hero-subtitle">
          {t('home.subtitle')}
        </p>
        <div className="flex flex-wrap justify-center gap-4 pt-4">
          <Link to="/chat" className="btn-primary">
            Get Started <ArrowRight size={20} />
          </Link>
          <Link to="/search" className="btn-secondary">
            Check Voter List <Search size={18} />
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-24">
        <div className="lg:col-span-2 features-grid">
          {features.map((feature, i) => {
            const Icon = feature.icon;
            return (
              <Link 
                key={i} 
                to={feature.path}
                className="feature-card"
              >
                <div className={`feature-icon ${feature.color}`}>
                  <Icon size={32} />
                </div>
                <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                  {feature.desc}
                </p>
              </Link>
            );
          })}
        </div>

        <div className="space-y-6">
          <div className="card">
            <div className="flex items-center gap-2 text-purple-600 dark:text-purple-400 font-bold mb-6">
              <Sparkles size={20} /> AI Voting Insight
            </div>
            {suggestion ? (
              <div className="space-y-6">
                <div>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Recommended Time</p>
                  <p className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Clock size={24} className="text-election-saffron" />
                    {suggestion.best_time.time}
                  </p>
                </div>
                <div className="p-4 bg-white/50 dark:bg-slate-800/50 rounded-xl">
                  <p className="text-sm font-medium">{suggestion.best_time.recommendation}</p>
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">Crowd Prediction</p>
                  <div className="space-y-3">
                    {suggestion.all_slots.slice(0, 3).map((slot, i) => (
                      <div key={i} className="flex items-center justify-between text-xs">
                        <span>{slot.time}</span>
                        <span className={`font-bold ${slot.crowd === 'High' ? 'text-red-500' : slot.crowd === 'Low' ? 'text-green-500' : 'text-yellow-500'}`}>
                          {slot.crowd}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="animate-pulse space-y-4">
                <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-1/2"></div>
                <div className="h-20 bg-slate-200 dark:bg-slate-800 rounded"></div>
              </div>
            )}
          </div>
          
          <Link to="/quiz" className="card block" style={{ borderLeft: "4px solid var(--saffron)" }}>
            <div className="flex items-center gap-2 text-election-saffron font-bold mb-2">
              <BrainCircuit size={20} /> Democracy Quiz
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">Test your knowledge and win virtual badges!</p>
            <div className="flex items-center gap-2 font-bold text-sm">
              Take the Quiz <ArrowRight size={16} />
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Home;
