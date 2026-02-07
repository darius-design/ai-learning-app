
import React, { useState, useMemo } from 'react';
import { ReviewTest, UserProfile } from '../types';
import Exercises from './Exercises';

interface ReviewTestsProps {
  tests: ReviewTest[];
  profile: UserProfile;
  onUpdateProfile: (profile: UserProfile) => void;
}

const ReviewTests: React.FC<ReviewTestsProps> = ({ tests, profile, onUpdateProfile }) => {
  const [activeTestId, setActiveTestId] = useState<string | null>(tests[0]?.id || null);
  // Track scores: TestID -> ExerciseID -> IsCorrect
  const [testScores, setTestScores] = useState<Record<string, Record<string, boolean>>>({});

  const handleExerciseResult = (testId: string, exerciseId: string, isCorrect: boolean) => {
    setTestScores(prev => ({
      ...prev,
      [testId]: {
        ...(prev[testId] || {}),
        [exerciseId]: isCorrect
      }
    }));
  };

  const activeTest = useMemo(() => tests.find(t => t.id === activeTestId), [tests, activeTestId]);
  
  const scoreStats = useMemo(() => {
    if (!activeTest) return { correct: 0, total: 0, attempted: 0, percentage: 0 };
    const results = testScores[activeTest.id] || {};
    const total = activeTest.questions.length;
    const attempted = Object.keys(results).length;
    const correct = Object.values(results).filter(Boolean).length;
    return {
      correct,
      total,
      attempted,
      percentage: total > 0 ? Math.round((correct / total) * 100) : 0
    };
  }, [activeTest, testScores]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h3 className="text-2xl font-bold text-gray-800">Review Assessments</h3>
        <div className="flex space-x-2 bg-gray-100 p-1 rounded-xl">
          {tests.map((test) => (
            <button
              key={test.id}
              onClick={() => setActiveTestId(test.id)}
              className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${
                activeTestId === test.id
                  ? 'bg-white text-indigo-600 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {test.title}
            </button>
          ))}
        </div>
      </div>

      {activeTest && (
        <div className="animate-in fade-in slide-in-from-top-2 duration-300 space-y-6">
          {/* Score Banner */}
          <div className={`p-6 rounded-[2rem] border-2 transition-all duration-500 flex flex-col md:flex-row items-center justify-between gap-6 ${
            scoreStats.attempted === scoreStats.total 
              ? 'bg-indigo-900 border-indigo-700 text-white shadow-xl' 
              : 'bg-white border-indigo-100 text-indigo-900 shadow-sm'
          }`}>
            <div className="flex items-center space-x-5">
              <div className={`w-16 h-16 rounded-2xl flex items-center justify-center font-black text-2xl shadow-inner ${
                scoreStats.attempted === scoreStats.total ? 'bg-indigo-800 text-white' : 'bg-indigo-50 text-indigo-600'
              }`}>
                {scoreStats.percentage}%
              </div>
              <div>
                <h4 className="font-black text-xl leading-tight">
                  {scoreStats.attempted === scoreStats.total 
                    ? (scoreStats.percentage >= 80 ? '🏆 Mastering It!' : '💪 Keep Pushing!') 
                    : 'Ongoing Assessment'}
                </h4>
                <p className={`text-sm opacity-80 ${scoreStats.attempted === scoreStats.total ? 'text-indigo-100' : 'text-indigo-500'}`}>
                  Score: <span className="font-bold">{scoreStats.correct}</span> / {scoreStats.total} questions correct
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <div className="text-right hidden sm:block">
                <p className="text-[10px] font-black uppercase tracking-widest opacity-60">Test Progress</p>
                <p className="font-bold">{scoreStats.attempted} of {scoreStats.total} Answered</p>
              </div>
              <div className={`w-12 h-12 rounded-full border-4 flex items-center justify-center font-bold text-xs ${
                scoreStats.attempted === scoreStats.total ? 'border-indigo-400' : 'border-indigo-100'
              }`}>
                {scoreStats.attempted}/{scoreStats.total}
              </div>
            </div>
          </div>

          <div className="mb-6 p-4 bg-indigo-50 rounded-xl border border-indigo-100 flex items-center space-x-3 text-indigo-700">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-sm font-medium">This comprehensive test evaluates your grasp of the curriculum. Your final score will be tallied as you check each answer.</p>
          </div>

          <Exercises 
            exercises={activeTest.questions} 
            profile={profile}
            onUpdateProfile={onUpdateProfile}
            onResult={(exId, isCorrect) => handleExerciseResult(activeTest.id, exId, isCorrect)}
          />
        </div>
      )}
    </div>
  );
};

export default ReviewTests;
