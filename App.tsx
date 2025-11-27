import React, { useState, useEffect, useRef } from 'react';
import { ResumeData, ResumeQuality } from './types';
import { fetchResumes } from './services/geminiService';
import ResumeCard from './components/ResumeCard';
import ResumeDetailModal from './components/ResumeDetailModal';
import { playSound } from './utils/audio';
import { Loader2, RefreshCw, Trophy, Play, X, Check, Eye } from 'lucide-react';

const GAME_DURATION_SECONDS = 6;
const TOTAL_ROUNDS = 10;

export default function App() {
  const [resumes, setResumes] = useState<ResumeData[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [gameStarted, setGameStarted] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION_SECONDS);
  const [results, setResults] = useState<{ id: string; correct: boolean; choice: 'ACCEPTED' | 'REJECTED'; quality: ResumeQuality }[]>([]);
  
  // Ref to track integer seconds for sound ticking
  const lastTickRef = useRef(GAME_DURATION_SECONDS);

  // Triggers animation in the child component
  const [actionTrigger, setActionTrigger] = useState<{ direction: 'left' | 'right'; id: string } | null>(null);

  // Modal State
  const [selectedResume, setSelectedResume] = useState<ResumeData | null>(null);

  const loadGameData = async () => {
    setLoading(true);
    try {
      const data = await fetchResumes();
      // Ensure we have exactly 10 or however many returned
      setResumes(data.slice(0, TOTAL_ROUNDS));
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGameData();
  }, []);

  // Timer Logic
  useEffect(() => {
    // Pause timer if game hasn't started, is over, loading, or MODAL IS OPEN (selectedResume)
    if (!gameStarted || gameOver || loading || selectedResume) return;

    if (timeLeft <= 0) {
      handleTimeOut();
      return;
    }

    const timerId = setInterval(() => {
      setTimeLeft((prev) => {
        const newVal = Math.max(0, prev - 0.1);
        
        // Sound Logic: Tick on integer seconds when time < 4
        const currentInt = Math.ceil(newVal);
        if (currentInt < 4 && currentInt < lastTickRef.current && currentInt > 0) {
          playSound('tick');
        }
        lastTickRef.current = currentInt;

        return newVal;
      });
    }, 100);

    return () => clearInterval(timerId);
  }, [timeLeft, gameStarted, gameOver, loading, selectedResume]);

  const handleTimeOut = () => {
    playSound('reject'); // Timeout sounds like a fail
    processResult('REJECTED', true); 
  };

  const processResult = (action: 'ACCEPTED' | 'REJECTED', isTimeout = false) => {
    const currentResume = resumes[currentIndex];
    if (!currentResume) return;

    // Logic: 
    // Accept (Right) + Good = Correct
    // Reject (Left) + Bad = Correct
    // Timeout = Incorrect
    
    let isCorrect = false;
    if (!isTimeout) {
      if (action === 'ACCEPTED' && currentResume.quality === ResumeQuality.GOOD) isCorrect = true;
      if (action === 'REJECTED' && currentResume.quality === ResumeQuality.BAD) isCorrect = true;
    }

    if (isCorrect) {
      setScore(s => s + 100 + Math.floor(timeLeft * 10)); // Bonus points for speed
    }

    setResults(prev => [...prev, {
      id: currentResume.id,
      correct: isCorrect,
      choice: action,
      quality: currentResume.quality
    }]);

    // Move to next
    if (currentIndex >= resumes.length - 1) {
      setGameOver(true);
      playSound('gameover');
    } else {
      setCurrentIndex(prev => prev + 1);
      setTimeLeft(GAME_DURATION_SECONDS);
      lastTickRef.current = GAME_DURATION_SECONDS; // Reset tick ref
    }
  };

  // Called by ResumeCard AFTER the animation completes
  const handleCardSwiped = (direction: 'left' | 'right') => {
    const action = direction === 'right' ? 'ACCEPTED' : 'REJECTED';
    
    // Play Sound
    playSound(direction === 'right' ? 'hire' : 'reject');

    processResult(action);
    setActionTrigger(null); // Reset trigger
  };

  const handleCardTap = () => {
    if (resumes[currentIndex]) {
      setSelectedResume(resumes[currentIndex]);
    }
  };

  // Called by Buttons to Trigger Animation
  const triggerManualSwipe = (direction: 'left' | 'right') => {
    if (resumes[currentIndex] && !selectedResume) {
      setActionTrigger({ direction, id: resumes[currentIndex].id });
    }
  };

  const restartGame = () => {
    setLoading(true);
    setGameOver(false);
    setGameStarted(false);
    setScore(0);
    setCurrentIndex(0);
    setResults([]);
    setResumes([]);
    setTimeLeft(GAME_DURATION_SECONDS);
    lastTickRef.current = GAME_DURATION_SECONDS;
    setActionTrigger(null);
    setSelectedResume(null);
    loadGameData();
  };

  // --- RENDER STATES ---

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 text-gray-800 p-4">
        <Loader2 className="w-16 h-16 animate-spin mb-4 text-gray-600" />
        <h1 className="text-2xl font-bold mb-2">Sourcing Candidates...</h1>
        <p className="text-sm opacity-75">Checking Singpass records...</p>
      </div>
    );
  }

  if (!gameStarted) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-red-700 to-red-900 text-white p-6 text-center">
        <div className="w-full max-w-md bg-white/10 backdrop-blur-md rounded-xl p-8 border border-white/20 shadow-2xl">
          <Trophy className="w-20 h-20 mx-auto mb-6 text-yellow-400" />
          <h1 className="text-3xl font-extrabold mb-2 tracking-tight">RESUME RUSH: SG</h1>
          <p className="text-lg mb-8 text-gray-200">
            You have <span className="font-bold text-white">6 seconds</span> per candidate.
            <br />
            <span className="text-sm opacity-80">(Tap card to kaypoh details)</span>
            <br /><br />
            Swipe <span className="font-bold text-green-400">RIGHT</span> to HIRE.
            <br />
            Swipe <span className="font-bold text-red-400">LEFT</span> to REJECT.
          </p>
          
          <button 
            onClick={() => {
              // Init audio context on user gesture
              playSound('tick'); 
              setGameStarted(true);
            }}
            className="w-full bg-white text-red-900 font-bold py-4 px-6 rounded-lg shadow-lg hover:bg-gray-100 transform transition hover:scale-105 flex items-center justify-center text-lg"
          >
            <Play className="mr-2 fill-current" /> Start Hiring
          </button>
        </div>
      </div>
    );
  }

  if (gameOver) {
    const correctCount = results.filter(r => r.correct).length;
    return (
      <div className="min-h-screen bg-gray-100 flex flex-col items-center py-10 px-4 overflow-y-auto">
        <div className="w-full max-w-2xl bg-white rounded-xl shadow-xl overflow-hidden border border-gray-200">
          <div className="bg-red-900 p-8 text-center text-white">
            <h2 className="text-3xl font-bold mb-2">Session Complete!</h2>
            <div className="text-6xl font-black mb-2">{score}</div>
            <p className="text-gray-300">Total Score</p>
          </div>
          
          <div className="p-6">
            <div className="flex justify-between items-center mb-6 border-b pb-4">
              <div className="text-center w-1/2 border-r border-gray-200">
                <div className="text-2xl font-bold text-gray-800">{correctCount}/{resumes.length}</div>
                <div className="text-xs text-gray-500 uppercase font-semibold">Accuracy</div>
              </div>
              <div className="text-center w-1/2">
                <div className="text-2xl font-bold text-gray-800">
                  {correctCount > 8 ? 'HR Director' : correctCount > 5 ? 'Recruiter' : 'Intern'}
                </div>
                <div className="text-xs text-gray-500 uppercase font-semibold">Rank</div>
              </div>
            </div>

            <h3 className="font-bold text-gray-700 mb-4 uppercase tracking-wide text-sm">Hiring Decisions:</h3>
            <div className="space-y-3">
              {results.map((res, idx) => {
                const resume = resumes.find(r => r.id === res.id);
                if (!resume) return null;
                return (
                  <div 
                    key={res.id} 
                    className={`flex items-start p-3 rounded border cursor-pointer hover:shadow-md transition ${res.correct ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}
                    onClick={() => setSelectedResume(resume)}
                    title="Click to view full resume"
                  >
                    <div className="mt-1 mr-3">
                      {res.correct ? <Check className="text-green-700 w-5 h-5"/> : <X className="text-red-700 w-5 h-5"/>}
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-gray-900 font-serif">{resume.name}</span>
                        <div className="flex items-center gap-2">
                           <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${resume.quality === 'GOOD' ? 'bg-green-200 text-green-900' : 'bg-red-200 text-red-900'}`}>
                             {resume.quality === 'GOOD' ? 'GOOD' : 'BAD'}
                           </span>
                           <Eye size={14} className="text-gray-400" />
                        </div>
                      </div>
                      <p className="text-sm text-gray-600 mt-1 italic">"{resume.reason}"</p>
                      <div className="mt-2 text-xs text-gray-500">
                        Decision: <span className={res.choice === 'ACCEPTED' ? 'text-green-700 font-bold' : 'text-red-700 font-bold'}>
                          {res.choice === 'ACCEPTED' ? 'HIRED' : 'REJECTED'}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <button 
              onClick={restartGame}
              className="w-full mt-8 bg-gray-900 text-white font-bold py-3 rounded-lg hover:bg-black flex items-center justify-center transition"
            >
              <RefreshCw className="mr-2" /> New Session
            </button>
          </div>
        </div>
        
        {/* Render Modal if viewing history */}
        {selectedResume && (
          <ResumeDetailModal 
            resume={selectedResume} 
            onClose={() => setSelectedResume(null)} 
          />
        )}
      </div>
    );
  }

  // --- GAMEPLAY RENDER ---

  const progressPercent = (timeLeft / GAME_DURATION_SECONDS) * 100;
  const isUrgent = timeLeft < 2 && !gameOver && gameStarted;
  
  // Use Flex-col to ensure Header stack ABOVE cards (no overlap)
  return (
    <div className="min-h-screen bg-gray-200 flex flex-col items-center justify-start font-sans">
      
      {/* Top Bar - Now relative in flex flow, not absolute */}
      <div className="w-full max-w-md p-4 pt-6 z-50">
        <div className="flex justify-between items-center mb-2">
           <div className="flex items-center space-x-2">
             <span className="bg-white px-3 py-1 rounded shadow-sm border border-gray-300 text-gray-700 font-bold text-sm">
               Candidate {currentIndex + 1} / {TOTAL_ROUNDS}
             </span>
           </div>
           <div className="text-xl font-black text-gray-800 drop-shadow-sm">
             ${score}
           </div>
        </div>
        
        {/* Timer Bar with visual seconds text */}
        <div className="relative">
          <div className={`h-4 w-full bg-gray-300 rounded-full overflow-hidden border border-gray-400 shadow-inner ${isUrgent ? 'ring-2 ring-red-400 ring-offset-1' : ''}`}>
            <div 
              className={`h-full transition-all duration-100 ease-linear ${
                timeLeft < 2 ? 'bg-red-600 animate-panic' : timeLeft < 4 ? 'bg-yellow-500' : 'bg-green-600'
              }`}
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          {/* Explicit Timer Text */}
          <div className={`absolute top-5 right-0 text-xs font-bold ${timeLeft < 3 ? 'text-red-600 scale-110' : 'text-gray-500'} transition-transform`}>
            {timeLeft.toFixed(1)}s remaining
          </div>
        </div>
      </div>

      {/* Card Stack Container - Takes available space */}
      <div className="flex-1 w-full max-w-md flex items-start justify-center pt-4 px-4 relative min-h-[580px]">
        {resumes.map((resume, index) => {
          // Optimization: Only render current and next card
          if (index < currentIndex || index > currentIndex + 1) return null;
          
          return (
            <ResumeCard
              key={resume.id}
              data={resume}
              active={index === currentIndex}
              onSwipe={handleCardSwiped}
              onTap={handleCardTap}
              actionTrigger={actionTrigger}
              isUrgent={index === currentIndex ? isUrgent : false}
            />
          );
        })}

        {/* Empty State */}
        {resumes.length === 0 && (
          <div className="text-gray-400 mt-20">No resumes remaining.</div>
        )}
      </div>

      {/* Manual Controls for Desktop/Accessibility - Sticky bottom */}
      <div className="w-full max-w-md p-6 flex justify-center gap-12 z-50 pb-8">
        <button 
          onClick={() => triggerManualSwipe('left')}
          className="w-16 h-16 bg-white rounded-full text-red-600 shadow-xl border border-gray-200 flex items-center justify-center hover:scale-110 transition active:bg-red-50 group"
          aria-label="Reject"
        >
          <X size={32} strokeWidth={3} className="group-hover:text-red-700" />
        </button>
         <button 
          onClick={() => triggerManualSwipe('right')}
          className="w-16 h-16 bg-white rounded-full text-green-600 shadow-xl border border-gray-200 flex items-center justify-center hover:scale-110 transition active:bg-green-50 group"
          aria-label="Hire"
        >
          <Check size={32} strokeWidth={3} className="group-hover:text-green-700" />
        </button>
      </div>
      
      {/* Modal Overlay for Gameplay */}
      {selectedResume && (
        <ResumeDetailModal 
          resume={selectedResume} 
          onClose={() => setSelectedResume(null)} 
        />
      )}

    </div>
  );
}