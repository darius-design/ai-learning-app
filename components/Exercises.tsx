
import React, { useState, useMemo } from 'react';
import { Exercise, Difficulty, UserProfile } from '../types';
import { generateSpeech } from '../services/gemini';

interface ExercisesProps {
  exercises: Exercise[];
  profile: UserProfile;
  onUpdateProfile: (profile: UserProfile) => void;
  onResult?: (id: string, isCorrect: boolean) => void;
}

function decodeBase64(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

const Exercises: React.FC<ExercisesProps> = ({ exercises, profile, onUpdateProfile, onResult }) => {
  const [activeTab, setActiveTab] = useState<Difficulty | 'all'>('all');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [loadingAudio, setLoadingAudio] = useState<Record<string, boolean>>({});

  const filteredExercises = useMemo(() => {
    return activeTab === 'all' 
      ? exercises 
      : exercises.filter(ex => ex.difficulty === activeTab);
  }, [exercises, activeTab]);

  const handleTabChange = (tab: Difficulty | 'all') => {
    setActiveTab(tab);
    setCurrentIndex(0);
  };

  const currentEx = filteredExercises[currentIndex];

  const handleSelect = (id: string, option: string) => {
    if (revealed[id]) return;
    setSelectedAnswers({ ...selectedAnswers, [id]: option });
  };

  const handleCheck = (id: string) => {
    setRevealed({ ...revealed, [id]: true });
    if (onResult) {
      const isCorrect = selectedAnswers[id] === exercises.find(e => e.id === id)?.answer;
      onResult(id, isCorrect);
    }
  };

  const toggleFavorite = (id: string) => {
    const isFavorited = profile.favoriteExercises.includes(id);
    const newFavorites = isFavorited 
      ? profile.favoriteExercises.filter(favId => favId !== id)
      : [...profile.favoriteExercises, id];
    
    onUpdateProfile({
      ...profile,
      favoriteExercises: newFavorites
    });
  };

  const handlePlayExplanation = async (id: string, explanation: string, answer: string) => {
    if (loadingAudio[id]) return;
    setLoadingAudio({ ...loadingAudio, [id]: true });

    try {
      const speechData = await generateSpeech(`The correct answer is ${answer}. ${explanation}`);
      if (speechData) {
        const AudioContextClass = (window as any).AudioContext || (window as any).webkitAudioContext;
        const audioCtx = new AudioContextClass({ sampleRate: 24000 });
        const decodedBytes = decodeBase64(speechData);
        const audioBuffer = await decodeAudioData(decodedBytes, audioCtx, 24000, 1);
        
        const source = audioCtx.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(audioCtx.destination);
        source.start();
      }
    } catch (err) {
      console.error("Error playing audio explanation:", err);
    } finally {
      setLoadingAudio({ ...loadingAudio, [id]: false });
    }
  };

  const getDifficultyColor = (diff: Difficulty) => {
    switch(diff) {
      case 'easy': return 'text-green-600 bg-green-50 border-green-100';
      case 'medium': return 'text-amber-600 bg-amber-50 border-amber-100';
      case 'hard': return 'text-rose-600 bg-rose-50 border-rose-100';
      default: return 'text-gray-600 bg-gray-50 border-gray-100';
    }
  };

  if (!currentEx) {
    return (
      <div className="bg-white p-12 rounded-3xl text-center border border-gray-100 shadow-sm" role="status">
        <div className="text-4xl mb-4" aria-hidden="true">✨</div>
        <p className="text-gray-500 font-medium">No exercises found for this category.</p>
        <button 
          onClick={() => handleTabChange('all')}
          className="mt-4 text-indigo-600 font-bold hover:underline"
          aria-label="Clear filter and view all exercises"
        >
          View all exercises
        </button>
      </div>
    );
  }

  const progress = filteredExercises.length > 0 ? ((currentIndex + 1) / filteredExercises.length) * 100 : 0;
  const isFavorited = profile.favoriteExercises.includes(currentEx.id);

  return (
    <div className="space-y-6 max-w-4xl mx-auto" role="region" aria-label="Practice Exercise Session">
      <div className="flex flex-wrap items-center justify-between gap-4 px-2">
        <h3 className="text-2xl font-bold text-gray-800 flex items-center">
          Practice Hub <span className="ml-3 text-sm font-normal text-gray-400" aria-label={`${filteredExercises.length} items available`}>({filteredExercises.length} items)</span>
        </h3>
        <div className="flex bg-white p-1.5 rounded-2xl shadow-sm border border-gray-100" role="tablist" aria-label="Filter by difficulty">
          {(['all', 'easy', 'medium', 'hard'] as const).map(tab => (
            <button
              key={tab}
              role="tab"
              aria-selected={activeTab === tab}
              aria-controls="exercise-panel"
              id={`tab-${tab}`}
              onClick={() => handleTabChange(tab)}
              className={`px-4 py-2 rounded-xl text-sm font-bold capitalize transition-all ${
                activeTab === tab 
                  ? 'bg-indigo-600 text-white shadow-md' 
                  : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="px-2">
        <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden" role="progressbar" aria-valuenow={Math.round(progress)} aria-valuemin={0} aria-valuemax={100} aria-label="Session progress">
          <div 
            className="h-full bg-indigo-500 transition-all duration-500 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="flex justify-between mt-2 text-[10px] uppercase font-bold tracking-wider text-gray-400">
          <span>Exercise {currentIndex + 1} of {filteredExercises.length}</span>
          <span>{Math.round(progress)}% Complete</span>
        </div>
      </div>

      <div id="exercise-panel" role="tabpanel" aria-labelledby={`tab-${activeTab}`} className="bg-white p-8 md:p-12 rounded-[2.5rem] border border-gray-100 shadow-xl relative overflow-hidden transition-all">
        <div className="absolute -top-24 -right-24 w-64 h-64 bg-indigo-50 rounded-full opacity-30 blur-3xl pointer-events-none" aria-hidden="true" />
        <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-purple-50 rounded-full opacity-30 blur-3xl pointer-events-none" aria-hidden="true" />

        <div className="relative z-10">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center space-x-3">
              <span className={`px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest border ${getDifficultyColor(currentEx.difficulty)}`}>
                {currentEx.difficulty}
              </span>
              <button
                onClick={() => toggleFavorite(currentEx.id)}
                className={`p-2 rounded-full transition-all transform active:scale-90 ${
                  isFavorited ? 'text-yellow-500 bg-yellow-50' : 'text-gray-300 hover:text-gray-400 bg-gray-50'
                }`}
                aria-label={isFavorited ? "Remove from favorites" : "Add to favorites"}
                title={isFavorited ? "Remove from favorites" : "Mark as challenging/helpful"}
              >
                <svg className="w-6 h-6" fill={isFavorited ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.175 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.482-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                </svg>
              </button>
            </div>
            <div className="flex items-center text-gray-400 text-sm font-medium" aria-hidden="true">
              <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              Quick Focus
            </div>
          </div>

          <h4 className="text-2xl md:text-3xl font-bold text-gray-800 leading-snug mb-10">
            {currentEx.question}
          </h4>

          {currentEx.type === 'multiple-choice' && currentEx.options && (
            <div className="grid grid-cols-1 gap-4 mt-6" role="radiogroup" aria-label="Select an answer">
              {currentEx.options.map((option, idx) => {
                const isSelected = selectedAnswers[currentEx.id] === option;
                const isCorrect = option === currentEx.answer;
                const isRevealed = revealed[currentEx.id];
                const letter = String.fromCharCode(65 + idx);
                
                let buttonClass = "group w-full text-left p-6 rounded-2xl border-2 transition-all duration-300 transform active:scale-[0.98] ";
                if (isRevealed) {
                  if (isCorrect) buttonClass += "bg-emerald-50 border-emerald-500 text-emerald-800 shadow-emerald-100 shadow-inner";
                  else if (isSelected) buttonClass += "bg-rose-50 border-rose-500 text-rose-800";
                  else buttonClass += "bg-white border-gray-50 text-gray-300 opacity-60";
                } else {
                  buttonClass += isSelected 
                    ? "bg-indigo-50 border-indigo-500 text-indigo-700 shadow-indigo-100 shadow-md" 
                    : "bg-white border-gray-100 hover:border-indigo-200 hover:bg-gray-50 text-gray-700 hover:shadow-sm";
                }

                return (
                  <button
                    key={idx}
                    role="radio"
                    aria-checked={isSelected}
                    aria-label={`${letter}: ${option}`}
                    disabled={isRevealed}
                    onClick={() => handleSelect(currentEx.id, option)}
                    className={buttonClass}
                  >
                    <div className="flex items-center">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center mr-4 text-sm font-bold transition-colors ${
                        isSelected ? 'bg-indigo-500 text-white' : 'bg-gray-100 text-gray-400 group-hover:bg-indigo-100'
                      }`} aria-hidden="true">
                        {letter}
                      </div>
                      <span className="font-semibold">{option}</span>
                      {isRevealed && isCorrect && (
                        <svg className="w-6 h-6 ml-auto text-emerald-500" fill="currentColor" viewBox="0 0 20 20" aria-label="Correct answer">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {currentEx.type === 'short-answer' && (
            <div className="mt-6">
              <label htmlFor={`answer-${currentEx.id}`} className="sr-only">Your Answer</label>
              <input
                id={`answer-${currentEx.id}`}
                disabled={revealed[currentEx.id]}
                type="text"
                placeholder="Type your answer here..."
                className="w-full p-6 text-lg rounded-2xl border-2 border-gray-100 focus:border-indigo-500 focus:bg-indigo-50/20 outline-none transition-all"
                value={selectedAnswers[currentEx.id] || ''}
                onChange={(e) => setSelectedAnswers({ ...selectedAnswers, [currentEx.id]: e.target.value })}
                aria-describedby={revealed[currentEx.id] ? `feedback-${currentEx.id}` : undefined}
              />
            </div>
          )}

          <div className="mt-12 h-min transition-all duration-500">
            {!revealed[currentEx.id] ? (
              <button
                onClick={() => handleCheck(currentEx.id)}
                disabled={!selectedAnswers[currentEx.id]}
                className="w-full md:w-auto bg-gray-900 text-white font-black py-4 px-12 rounded-2xl hover:bg-black transition-all shadow-xl shadow-gray-200 transform active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed"
                aria-label="Check if your selected answer is correct"
              >
                Check My Answer
              </button>
            ) : (
              <div 
                id={`feedback-${currentEx.id}`} 
                role="alert" 
                className={`p-8 rounded-3xl border-2 ${selectedAnswers[currentEx.id] === currentEx.answer ? 'bg-emerald-50 border-emerald-100' : 'bg-amber-50 border-amber-100'}`}
              >
                <div className="flex flex-col md:flex-row justify-between items-start gap-4 mb-6">
                  <div>
                    <h5 className={`text-xl font-black mb-1 ${selectedAnswers[currentEx.id] === currentEx.answer ? 'text-emerald-800' : 'text-amber-800'}`}>
                      {selectedAnswers[currentEx.id] === currentEx.answer ? '🎉 Spot on!' : '💡 Almost there!'}
                    </h5>
                    <p className="text-gray-600 font-medium">
                      Correct Answer: <span className="font-bold text-gray-900">{currentEx.answer}</span>
                    </p>
                  </div>
                  <button
                    onClick={() => handlePlayExplanation(currentEx.id, currentEx.explanation, currentEx.answer)}
                    disabled={loadingAudio[currentEx.id]}
                    className="flex items-center space-x-2 text-indigo-700 hover:text-indigo-900 font-black text-sm bg-white px-5 py-2.5 rounded-2xl shadow-sm border border-indigo-50 transition-all hover:shadow-md active:scale-95 disabled:opacity-50"
                    aria-label={loadingAudio[currentEx.id] ? "Loading explanation audio" : "Listen to an audio explanation of the answer"}
                  >
                    {loadingAudio[currentEx.id] ? (
                      <span aria-hidden="true">Tuning in...</span>
                    ) : (
                      <>
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/>
                        </svg>
                        <span>Explain Out Loud</span>
                      </>
                    )}
                  </button>
                </div>
                <div className="bg-white/60 backdrop-blur-sm p-5 rounded-2xl border border-white/50 text-gray-700 text-sm leading-relaxed italic">
                  <span className="font-bold not-italic block mb-1 text-gray-500 uppercase tracking-tighter text-[10px]">Deep Dive</span>
                  {currentEx.explanation}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between px-2 pt-4" role="navigation" aria-label="Exercise pagination">
        <button
          onClick={() => setCurrentIndex(prev => Math.max(0, prev - 1))}
          disabled={currentIndex === 0}
          className="flex items-center space-x-2 px-6 py-3 rounded-2xl bg-white border border-gray-100 text-gray-600 font-bold hover:bg-gray-50 transition-all disabled:opacity-20 disabled:cursor-not-allowed shadow-sm"
          aria-label="Previous exercise"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" /></svg>
          <span>Back</span>
        </button>
        
        <div className="hidden md:flex items-center space-x-2">
          {filteredExercises.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentIndex(idx)}
              className={`w-3 h-3 rounded-full transition-all duration-300 ${
                currentIndex === idx ? 'bg-indigo-600 w-8' : 'bg-gray-200 hover:bg-gray-300'
              }`}
              aria-label={`Go to exercise ${idx + 1}`}
              aria-current={currentIndex === idx ? 'step' : undefined}
            />
          ))}
        </div>

        <button
          onClick={() => setCurrentIndex(prev => Math.min(filteredExercises.length - 1, prev + 1))}
          disabled={currentIndex === filteredExercises.length - 1}
          className="flex items-center space-x-2 px-6 py-3 rounded-2xl bg-indigo-600 text-white font-bold hover:bg-indigo-700 transition-all disabled:opacity-20 disabled:cursor-not-allowed shadow-md shadow-indigo-100"
          aria-label="Next exercise"
        >
          <span>Next</span>
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" /></svg>
        </button>
      </div>
    </div>
  );
};

export default Exercises;
