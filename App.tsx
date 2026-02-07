import React, { useState, useEffect, useMemo, useRef } from 'react';
import { UserPreferences, LearningPlan, UserProfile, FontSizePreference, SavedPlan } from './types';
import { generateLearningPlan } from './services/gemini';
import InputForm from './components/InputForm';
import Roadmap from './components/Roadmap';
import StudyPlan from './components/StudyPlan';
import Exercises from './components/Exercises';
import Checkpoints from './components/Checkpoints';
import ReviewTests from './components/ReviewTests';
import ProgressDashboard from './components/ProgressDashboard';
import Feedback from './components/Feedback';
import ProfileSettings from './components/ProfileSettings';

type View = 'input' | 'roadmap' | 'plan' | 'exercises' | 'checkpoints' | 'review' | 'progress' | 'profile';

const App: React.FC = () => {
  const [activeView, setActiveView] = useState<View>('input');
  const [isLoading, setIsLoading] = useState(false);
  const [plan, setPlan] = useState<LearningPlan | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [prefs, setPrefs] = useState<UserPreferences | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [currentSavedId, setCurrentSavedId] = useState<string | null>(null);
  
  const searchRef = useRef<HTMLDivElement>(null);

  const [profile, setProfile] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('eduspark_profile');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return {
          ...parsed,
          searchHistory: parsed.searchHistory || [],
          favoriteExercises: parsed.favoriteExercises || []
        };
      } catch (e) {
        console.error("Failed to parse profile", e);
      }
    }
    return {
      preferredSubjects: [],
      mainGoal: '',
      fontSize: 'text-base',
      searchHistory: [],
      favoriteExercises: []
    };
  });

  const [savedPlans, setSavedPlans] = useState<SavedPlan[]>(() => {
    const saved = localStorage.getItem('eduspark_saved_plans');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('eduspark_profile', JSON.stringify(profile));
  }, [profile]);

  useEffect(() => {
    localStorage.setItem('eduspark_saved_plans', JSON.stringify(savedPlans));
  }, [savedPlans]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const addToHistory = (query: string) => {
    const trimmed = query.trim();
    if (!trimmed) return;
    setProfile(prev => {
      const filtered = prev.searchHistory.filter(h => h.toLowerCase() !== trimmed.toLowerCase());
      return {
        ...prev,
        searchHistory: [trimmed, ...filtered].slice(0, 10)
      };
    });
  };

  const saveCurrentPlan = () => {
    if (!plan || !prefs) return;
    
    // Check if we are already viewing a saved plan and just updating it
    if (currentSavedId) {
      setSavedPlans(prev => prev.map(p => 
        p.id === currentSavedId 
          ? { ...p, plan, prefs, date: new Date().toLocaleDateString() } 
          : p
      ));
      alert("Plan updated!");
      return;
    }

    const newSaved: SavedPlan = {
      id: crypto.randomUUID(),
      subject: prefs.subject,
      date: new Date().toLocaleDateString(),
      plan,
      prefs
    };
    setSavedPlans(prev => [newSaved, ...prev]);
    setCurrentSavedId(newSaved.id);
    alert("Plan saved to your library!");
  };

  const loadPlan = (saved: SavedPlan) => {
    setPlan(saved.plan);
    setPrefs(saved.prefs);
    setCurrentSavedId(saved.id);
    setActiveView('roadmap');
  };

  const deletePlan = (id: string) => {
    if (confirm("Are you sure you want to delete this learning plan?")) {
      setSavedPlans(prev => prev.filter(p => p.id !== id));
      if (currentSavedId === id) setCurrentSavedId(null);
    }
  };

  const handleGenerate = async (newPrefs: UserPreferences) => {
    setIsLoading(true);
    setError(null);
    setPrefs(newPrefs);
    setCurrentSavedId(null);
    try {
      const result = await generateLearningPlan(newPrefs);
      setPlan(result);
      setActiveView('roadmap');
    } catch (err) {
      console.error(err);
      setError("Something went wrong while generating your plan. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const filteredPlan = useMemo(() => {
    if (!plan || !searchQuery.trim()) return plan;
    const query = searchQuery.toLowerCase();

    return {
      ...plan,
      roadmap: plan.roadmap.filter(s => s.title.toLowerCase().includes(query) || s.description.toLowerCase().includes(query)),
      dailyPlan: plan.dailyPlan.filter(s => s.topic.toLowerCase().includes(query) || s.activities.some(a => a.toLowerCase().includes(query))),
      exercises: plan.exercises.filter(e => e.question.toLowerCase().includes(query)),
      checkpoints: plan.checkpoints.filter(c => c.title.toLowerCase().includes(query) || c.tasks.some(t => t.toLowerCase().includes(query))),
      reviewTests: plan.reviewTests.filter(rt => rt.title.toLowerCase().includes(query))
    };
  }, [plan, searchQuery]);

  const isAlreadySaved = !!currentSavedId;

  const NavItem = ({ view, label, icon }: { view: View, label: string, icon: React.ReactNode }) => (
    <button
      onClick={() => { setActiveView(view); setSearchQuery(''); }}
      className={`flex items-center space-x-2 px-6 py-4 border-b-2 transition-all whitespace-nowrap ${
        activeView === view
          ? 'border-indigo-600 text-indigo-600 font-bold'
          : 'border-transparent text-gray-500 hover:text-gray-700'
      }`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );

  return (
    <div className={`min-h-screen pb-20 ${profile.fontSize}`}>
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-20 flex items-center justify-between gap-4">
          <div className="flex items-center space-x-2 cursor-pointer flex-shrink-0" onClick={() => setActiveView('input')}>
            <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600 hidden sm:block">
              LearnPath AI
            </h1>
          </div>
          
          {plan && activeView !== 'input' && activeView !== 'profile' && (
            <div className="flex-1 max-w-md relative group" ref={searchRef}>
              <input
                type="text"
                placeholder={`Search in ${activeView}...`}
                className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-100 rounded-full focus:bg-white focus:ring-2 focus:ring-indigo-100 focus:border-indigo-300 outline-none transition-all text-sm"
                value={searchQuery}
                onFocus={() => setShowSuggestions(true)}
                onBlur={() => {
                  if (searchQuery) addToHistory(searchQuery);
                }}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <svg className="absolute left-3.5 top-2.5 w-4 h-4 text-gray-400 group-focus-within:text-indigo-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>

              {/* Search Suggestions */}
              {showSuggestions && profile.searchHistory.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-100 rounded-2xl shadow-xl overflow-hidden z-[60] animate-in fade-in slide-in-from-top-2">
                  <div className="px-4 py-2 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Recent Searches</span>
                    <button 
                      onClick={() => setProfile(p => ({...p, searchHistory: []}))}
                      className="text-[10px] text-indigo-600 font-bold hover:underline"
                    >
                      Clear
                    </button>
                  </div>
                  {profile.searchHistory.map((h, i) => (
                    <button
                      key={i}
                      className="w-full text-left px-4 py-2.5 hover:bg-indigo-50 text-sm text-gray-700 flex items-center"
                      onMouseDown={(e) => e.preventDefault()} // Prevent blur before click
                      onClick={() => {
                        setSearchQuery(h);
                        setShowSuggestions(false);
                      }}
                    >
                      <svg className="w-3.5 h-3.5 mr-3 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      {h}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="flex items-center space-x-4">
            {plan && activeView !== 'input' && activeView !== 'profile' && (
              <button
                onClick={saveCurrentPlan}
                className={`p-2.5 rounded-full border transition-all shadow-sm ${
                  isAlreadySaved 
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-600' 
                  : 'bg-white border-gray-100 text-gray-500 hover:text-indigo-600'
                }`}
                title={isAlreadySaved ? "Plan is saved" : "Save this plan"}
              >
                {isAlreadySaved ? (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                  </svg>
                ) : (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
                  </svg>
                )}
              </button>
            )}
            <button
              onClick={() => setActiveView('profile')}
              className={`p-2.5 rounded-full border transition-all ${
                activeView === 'profile'
                  ? 'bg-indigo-600 border-indigo-600 text-white'
                  : 'bg-white border-gray-100 text-gray-500 hover:bg-gray-50'
              }`}
              title="Profile & Settings"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </button>
            {plan && (
              <button 
                onClick={() => { setPlan(null); setActiveView('input'); setCurrentSavedId(null); }}
                className="text-xs font-black uppercase tracking-widest text-indigo-600 hover:text-indigo-800 transition-colors hidden md:block"
              >
                New Journey
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-12">
        {activeView === 'input' && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <InputForm onSubmit={handleGenerate} isLoading={isLoading} />
            {error && (
              <div className="max-w-2xl mx-auto mt-6 bg-red-50 text-red-700 p-4 rounded-xl border border-red-100 flex items-center space-x-3">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p>{error}</p>
              </div>
            )}
          </div>
        )}

        {activeView === 'profile' && (
          <ProfileSettings 
            profile={profile} 
            onUpdate={setProfile} 
            savedPlans={savedPlans}
            onLoadPlan={loadPlan}
            onDeletePlan={deletePlan}
            currentPlan={plan}
          />
        )}

        {plan && activeView !== 'input' && activeView !== 'profile' && filteredPlan && (
          <div className="space-y-10">
            <div className="bg-indigo-900 text-white rounded-3xl p-8 md:p-12 shadow-2xl relative overflow-hidden">
               <div className="absolute top-0 right-0 p-8 opacity-10">
                 <svg className="w-48 h-48" fill="currentColor" viewBox="0 0 24 24">
                   <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                 </svg>
               </div>
               <div className="relative z-10">
                <span className="inline-block px-4 py-1 bg-indigo-500 rounded-full text-xs font-bold tracking-widest uppercase mb-4">Your Custom Curriculum</span>
                <h2 className="text-4xl font-bold mb-4">{prefs?.subject}</h2>
                <div className="flex flex-wrap gap-6 text-indigo-100">
                  <div className="flex items-center space-x-2">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
                    <span>{prefs?.level} Level</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                    <span>{prefs?.timePerDay} Daily</span>
                  </div>
                </div>
               </div>
            </div>

            <nav className="flex overflow-x-auto bg-white rounded-2xl shadow-sm border border-gray-100 sticky top-[80px] z-40 no-scrollbar scroll-smooth">
              <NavItem 
                view="roadmap" 
                label="Roadmap" 
                icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" /></svg>} 
              />
              <NavItem 
                view="plan" 
                label="Daily Plan" 
                icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2-2v12a2 2 0 002 2z" /></svg>} 
              />
              <NavItem 
                view="checkpoints" 
                label="Checkpoints" 
                icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" /></svg>} 
              />
              <NavItem 
                view="review" 
                label="Review Tests" 
                icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>} 
              />
              <NavItem 
                view="exercises" 
                label="Quick Practice" 
                icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>} 
              />
              <NavItem 
                view="progress" 
                label="Analytics" 
                icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>} 
              />
            </nav>

            <div className="animate-in fade-in duration-300">
              {activeView === 'roadmap' && <Roadmap steps={filteredPlan.roadmap} />}
              {activeView === 'plan' && <StudyPlan sessions={filteredPlan.dailyPlan} />}
              {activeView === 'checkpoints' && <Checkpoints checkpoints={filteredPlan.checkpoints} />}
              {activeView === 'review' && (
                <ReviewTests 
                  tests={filteredPlan.reviewTests} 
                  profile={profile}
                  onUpdateProfile={setProfile}
                />
              )}
              {activeView === 'exercises' && (
                <Exercises 
                  exercises={filteredPlan.exercises} 
                  profile={profile}
                  onUpdateProfile={setProfile}
                />
              )}
              {activeView === 'progress' && (
                <ProgressDashboard 
                  metrics={plan.progressTracking.metrics} 
                  milestones={plan.progressTracking.milestones} 
                />
              )}
            </div>

            <Feedback />
          </div>
        )}
      </main>

      <footer className="fixed bottom-0 left-0 right-0 py-3 bg-white border-t border-gray-100 text-center text-xs text-gray-400 z-10">
        AI-generated educational pathways tailored just for you. &copy; 2024 LearnPath AI
      </footer>
    </div>
  );
};

export default App;