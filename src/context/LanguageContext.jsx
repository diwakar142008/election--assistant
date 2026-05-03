import { createContext, useContext, useState, useEffect } from 'react';

const LanguageContext = createContext();

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState(() => {
    return localStorage.getItem('language') || 'en';
  });

  const translations = {
    en: {
      nav: { home: "Home", steps: "Steps", search: "Search", map: "Map", chat: "Assistant", quiz: "Quiz", todo: "Tasks" },
      home: { title: "Election Guide Assistant", subtitle: "Your comprehensive guide to Indian democracy." },
      common: { loading: "Loading...", error: "An error occurred", retry: "Retry" }
    },
    ta: {
      nav: { home: "முகப்பு", steps: "படிகள்", search: "தேடல்", map: "வரைபடம்", chat: "உதவியாளர்", quiz: "வினாடி வினா", todo: "பணிகள்" },
      home: { title: "தேர்தல் வழிகாட்டி உதவியாளர்", subtitle: "இந்திய ஜனநாயகம் குறித்த உங்கள் விரிவான வழிகாட்டி." },
      common: { loading: "ஏற்றுகிறது...", error: "பிழை ஏற்பட்டது", retry: "மீண்டும் முயலுங்கள்" }
    }
  };

  useEffect(() => {
    localStorage.setItem('language', language);
  }, [language]);

  const toggleLanguage = () => setLanguage(prev => (prev === 'en' ? 'ta' : 'en'));

  const t = (key) => {
    const keys = key.split('.');
    let result = translations[language];
    for (const k of keys) {
      if (result[k]) result = result[k];
      else return key;
    }
    return result;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
