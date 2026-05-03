import { Link, useLocation } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { Sun, Moon } from 'lucide-react';

const Navbar = ({ onOpenEmail }) => {
  const { darkMode, toggleDarkMode } = useTheme();
  const { language, toggleLanguage, t } = useLanguage();
  const location = useLocation();

  const navItems = [
    { name: t('nav.home'), path: '/' },
    { name: t('nav.steps'), path: '/steps' },
    { name: t('nav.search'), path: '/search' },
    { name: t('nav.map'), path: '/map' },
    { name: t('nav.chat'), path: '/chat' },
    { name: t('nav.quiz'), path: '/quiz' },
    { name: 'Rules', path: '/rules' },
    { name: t('nav.todo'), path: '/todo' },
  ];

  return (
    <>
      <header className="header">
        <div className="header-left">
          <span className="logo">VoteBot</span>
          <span className="subtitle">Indian Election Assistant</span>
        </div>
        <div className="header-right">
          <button className="lang-btn" onClick={onOpenEmail}>Email</button>
          <button className="lang-btn" onClick={toggleLanguage}>
            {language === 'en' ? 'EN' : 'TA'}
          </button>
          <button className="theme-btn" onClick={toggleDarkMode}>
            {darkMode ? <Sun size={16} /> : <Moon size={16} />}
          </button>
        </div>
      </header>
      <div className="tabs">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`tab ${isActive ? 'active' : ''}`}
            >
              {item.name}
            </Link>
          );
        })}
      </div>
    </>
  );
};

export default Navbar;
