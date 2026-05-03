import { useLanguage } from '../context/LanguageContext';

const SLOGANS = {
  en: [
    "Your Vote, Your Voice",
    "Be the Change – Vote Today",
    "Democracy is a festival, celebrate it with a vote",
    "Shape the future with your finger",
    "Every vote counts, make yours matter"
  ],
  ta: [
    "உங்கள் வாக்கு, உங்கள் குரல்",
    "மாற்றமாக இருங்கள் - இன்று வாக்களியுங்கள்",
    "ஜனநாயகம் ஒரு திருவிழா, வாக்களித்து கொண்டாடுங்கள்",
    "உங்கள் விரலால் எதிர்காலத்தை வடிவமைக்கவும்",
    "ஒவ்வொரு வாக்கும் முக்கியம், உங்கள் வாக்கைச் செலுத்துங்கள்"
  ]
};

const SloganTicker = () => {
  const { language } = useLanguage();
  const slogans = SLOGANS[language] || SLOGANS.en;

  return (
    <div className="ticker">
      <span className="ticker-label">ELECTION 2026</span>
      <span className="ticker-text">
        {slogans.join(' • ')} • {slogans.join(' • ')}
      </span>
    </div>
  );
};

export default SloganTicker;
