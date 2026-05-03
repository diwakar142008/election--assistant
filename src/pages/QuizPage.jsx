import { useEffect, useState, useRef } from 'react';
import { electionApi } from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import { Trophy, RefreshCcw, CheckCircle2, XCircle, ArrowRight, Clock } from 'lucide-react';

const QuizPage = () => {
  const { t } = useLanguage();
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [showResult, setShowResult] = useState(false);
  const [loading, setLoading] = useState(true);
  const [timer, setTimer] = useState(30);
  const timerRef = useRef(null);
  const handleAnswerRef = useRef();
  useEffect(() => {
    const fetchQuiz = async () => {
      const fallbackQuestions = [
        {
          q: "What is the minimum voting age in India?",
          options: ["16 Years", "18 Years", "21 Years", "25 Years"],
          answer: 1,
          explanation: "The 61st Constitutional Amendment Act (1988) lowered the voting age from 21 to 18 years."
        },
        {
          q: "What does EVM stand for?",
          options: ["Electronic Voting Machine", "Electoral Voting Mechanism", "Election Verification Machine", "Electronic Verification Method"],
          answer: 0,
          explanation: "EVM stands for Electronic Voting Machine, used widely in Indian elections for recording votes securely."
        },
        {
          q: "What is NOTA?",
          options: ["National Organization of Trade Associations", "None of the Above", "Notice of Taxation Act", "Non-Official Trading Agreement"],
          answer: 1,
          explanation: "NOTA (None of the Above) allows voters to express their rejection of all contesting candidates."
        },
        {
          q: "Who is responsible for conducting elections in India?",
          options: ["Supreme Court of India", "Parliament", "Election Commission of India", "President of India"],
          answer: 2,
          explanation: "The Election Commission of India (ECI) is an autonomous constitutional authority responsible for administering election processes in India."
        },
        {
          q: "What is the model code of conduct?",
          options: ["Dress code for politicians", "Guidelines for election campaigns", "Rules for news channels", "Voting instructions for citizens"],
          answer: 1,
          explanation: "It's a set of guidelines issued by the ECI to regulate political parties and candidates prior to elections."
        }
      ];

      try {
        const data = await electionApi.getQuiz();
        if (data && data.length > 0) {
          setQuestions(data);
        } else {
          setQuestions(fallbackQuestions);
        }
      } catch (err) {
        console.error(err);
        setQuestions(fallbackQuestions);
      } finally {
        setLoading(false);
      }
    };
    
    fetchQuiz();
  }, []);

  const handleAnswer = (optionIndex) => {
    if (selectedOption !== null) return;
    clearInterval(timerRef.current);
    setSelectedOption(optionIndex);
    if (optionIndex === questions[currentIndex]?.answer) {
      setScore(s => s + 1);
    }
  };
  
  useEffect(() => {
    handleAnswerRef.current = handleAnswer;
  });

  useEffect(() => {
    if (loading || showResult || selectedOption !== null) return;

    timerRef.current = setInterval(() => {
      setTimer((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          handleAnswerRef.current(-1); // Timeout
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timerRef.current);
  }, [currentIndex, loading, showResult, selectedOption]);

  const nextQuestion = () => {
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex(i => i + 1);
      setSelectedOption(null);
      setTimer(30);
    } else {
      setShowResult(true);
    }
  };

  const restartQuiz = () => {
    setCurrentIndex(0);
    setScore(0);
    setSelectedOption(null);
    setShowResult(false);
    setTimer(30);
  };

  if (loading) return (
    <div className="flex-center" style={{ minHeight: "60vh" }}>
      <div className="w-12 h-12 border-4 border-election-saffron border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (showResult) return (
    <div className="quiz-result-screen">
      <div className="result-trophy">🏆</div>
      <h2 className="result-title">Quiz Completed!</h2>
      <div className="result-score">{score} / {questions.length}</div>
      <p className="result-message">Test your knowledge again and try to beat your score!</p>
      <div className="result-buttons">
        <button onClick={restartQuiz} className="btn-primary">
          <RefreshCcw size={18} /> Try Again
        </button>
      </div>
    </div>
  );

  const currentQ = questions[currentIndex];
  const progress = ((currentIndex + 1) / questions.length) * 100;

  return (
    <div className="quiz-wrapper">
      <div className="quiz-meta">
        <span>Question {currentIndex + 1} of {questions.length}</span>
        <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Clock size={16} /> Timer: {timer}s</span>
        <span>Score: {score}</span>
      </div>

      <div className="quiz-progress-bar-wrap">
        <div className="quiz-progress-fill" style={{ width: `${progress}%` }} />
      </div>

      <h2 className="quiz-question-text">{currentQ.q}</h2>
      
      <div className="quiz-options-grid">
        {(currentQ?.options || []).map((opt, i) => {
          const isCorrect = i === currentQ.answer;
          const isSelected = i === selectedOption;
          
          let btnClass = "quiz-option-btn";
          if (selectedOption !== null) {
            if (isCorrect) btnClass += " correct";
            else if (isSelected) btnClass += " wrong";
          }

          const letter = String.fromCharCode(65 + i);

          return (
            <button 
              key={i} 
              onClick={() => handleAnswer(i)}
              disabled={selectedOption !== null}
              className={btnClass}
            >
              <span className="option-letter">{letter}</span>
              {opt}
              {selectedOption !== null && isCorrect && <CheckCircle2 size={20} style={{ marginLeft: 'auto' }} />}
              {selectedOption !== null && isSelected && !isCorrect && <XCircle size={20} style={{ marginLeft: 'auto' }} />}
            </button>
          );
        })}
      </div>

      {selectedOption !== null && (
        <div className="card mt-4" style={{ animation: 'fadeUp 0.3s ease' }}>
          <p className="fw-bold mb-4" style={{ color: selectedOption === -1 ? 'var(--red)' : 'var(--saffron)' }}>
            {selectedOption === -1 ? '⏰ Time Out!' : '📝 Explanation:'}
          </p>
          <p style={{ color: 'var(--text-2)', lineHeight: '1.6', marginBottom: '20px' }}>{currentQ.explanation}</p>
          <button onClick={nextQuestion} className="btn-primary" style={{ marginLeft: 'auto' }}>
            {currentIndex + 1 === questions.length ? 'Show Results' : 'Next Question'} <ArrowRight size={18} />
          </button>
        </div>
      )}
    </div>
  );
};

export default QuizPage;
