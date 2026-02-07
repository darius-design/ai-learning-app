
import React, { useState } from 'react';
import { UserProfile, FontSizePreference, SavedPlan, LearningPlan } from '../types';

interface ProfileSettingsProps {
  profile: UserProfile;
  onUpdate: (profile: UserProfile) => void;
  savedPlans: SavedPlan[];
  onLoadPlan: (plan: SavedPlan) => void;
  onDeletePlan: (id: string) => void;
  currentPlan: LearningPlan | null;
}

const ProfileSettings: React.FC<ProfileSettingsProps> = ({ 
  profile, 
  onUpdate, 
  savedPlans, 
  onLoadPlan, 
  onDeletePlan,
  currentPlan
}) => {
  const [newSubject, setNewSubject] = useState('');
  const [planSearch, setPlanSearch] = useState('');

  const addSubject = () => {
    if (newSubject.trim() && !profile.preferredSubjects.includes(newSubject.trim())) {
      onUpdate({
        ...profile,
        preferredSubjects: [...profile.preferredSubjects, newSubject.trim()]
      });
      setNewSubject('');
    }
  };

  const removeSubject = (subject: string) => {
    onUpdate({
      ...profile,
      preferredSubjects: profile.preferredSubjects.filter(s => s !== subject)
    });
  };

  const clearHistory = () => {
    onUpdate({
      ...profile,
      searchHistory: []
    });
  };

  const clearFavorites = () => {
    onUpdate({
      ...profile,
      favoriteExercises: []
    });
  };

  const filteredSavedPlans = savedPlans.filter(p => 
    p.subject.toLowerCase().includes(planSearch.toLowerCase()) ||
    p.prefs.goal.toLowerCase().includes(planSearch.toLowerCase())
  );

  // Find favorited exercises from the current plan to display them nicely
  const favoritedFromCurrent = currentPlan?.exercises.filter(ex => profile.favoriteExercises.includes(ex.id)) || [];

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4">
      <div className="bg-white rounded-[2.5rem] shadow-xl border border-gray-100 overflow-hidden">
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-8 md:p-12 text-white">
          <h2 className="text-3xl font-bold mb-2">My Learning Hub</h2>
          <p className="text-indigo-100 opacity-90">Personalize your environment and manage your saved curricula.</p>
        </div>

        <div className="p-8 md:p-12 space-y-10">
          {/* Saved Plans Section */}
          <section>
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
              <h3 className="text-xl font-bold text-gray-800 flex items-center">
                <svg className="w-5 h-5 mr-2 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
                Saved Curricula
              </h3>
              {savedPlans.length > 3 && (
                <div className="relative">
                  <input 
                    type="text" 
                    placeholder="Search plans..." 
                    className="pl-8 pr-4 py-1.5 bg-gray-50 border border-gray-100 rounded-lg text-sm outline-none focus:ring-1 focus:ring-indigo-300"
                    value={planSearch}
                    onChange={(e) => setPlanSearch(e.target.value)}
                  />
                  <svg className="absolute left-2.5 top-2 w-3.5 h-3.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                </div>
              )}
            </div>
            
            {savedPlans.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredSavedPlans.map(saved => (
                  <div key={saved.id} className="bg-white p-6 rounded-2xl border border-gray-100 flex flex-col justify-between group hover:border-indigo-300 hover:shadow-md transition-all">
                    <div>
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-bold text-gray-900 group-hover:text-indigo-600 transition-colors">{saved.subject}</h4>
                        <span className="text-[10px] bg-indigo-50 px-2 py-1 rounded-full border border-indigo-100 text-indigo-500 font-bold uppercase">{saved.prefs.level}</span>
                      </div>
                      <p className="text-xs text-gray-500 mb-4 line-clamp-2 italic">"{saved.prefs.goal}"</p>
                    </div>
                    <div className="flex items-center justify-between pt-4 border-t border-gray-50">
                      <span className="text-[10px] text-gray-400 font-medium">Saved: {saved.date}</span>
                      <div className="flex space-x-2">
                        <button 
                          onClick={() => onLoadPlan(saved)}
                          className="text-xs bg-indigo-600 text-white font-black py-2 px-6 rounded-lg hover:bg-indigo-700 transition-all shadow-sm"
                        >
                          Launch
                        </button>
                        <button 
                          onClick={() => onDeletePlan(saved.id)}
                          className="p-2 text-gray-300 hover:text-red-500 transition-colors"
                          title="Delete Plan"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
                {filteredSavedPlans.length === 0 && (
                  <div className="col-span-full py-8 text-center bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
                    <p className="text-gray-400">No matching plans found.</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center p-12 bg-gray-50 rounded-[2rem] border-2 border-dashed border-gray-200">
                <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm">
                  <svg className="w-8 h-8 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                  </svg>
                </div>
                <h4 className="text-gray-900 font-bold mb-1">Your library is empty</h4>
                <p className="text-gray-400 text-sm max-w-xs mx-auto">Generate a learning plan and click the save icon to store it here for offline access.</p>
              </div>
            )}
          </section>

          {/* Favorite Exercises Section */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-gray-800 flex items-center">
                <svg className="w-5 h-5 mr-2 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.48-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
                Challenging Exercises
              </h3>
              {profile.favoriteExercises.length > 0 && (
                <button onClick={clearFavorites} className="text-xs text-indigo-600 font-bold hover:underline">Clear List</button>
              )}
            </div>
            
            {profile.favoriteExercises.length > 0 ? (
              <div className="space-y-3">
                {favoritedFromCurrent.length > 0 ? (
                  <div className="grid grid-cols-1 gap-3">
                    {favoritedFromCurrent.map(ex => (
                      <div key={ex.id} className="p-4 bg-gray-50 border border-gray-100 rounded-2xl flex items-start space-x-4">
                        <div className="w-8 h-8 rounded-full bg-yellow-100 flex items-center justify-center text-yellow-600 flex-shrink-0">
                          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" /></svg>
                        </div>
                        <div>
                          <p className="text-sm font-bold text-gray-800 line-clamp-2">{ex.question}</p>
                          <span className={`inline-block mt-2 text-[10px] uppercase font-black tracking-widest ${
                            ex.difficulty === 'easy' ? 'text-green-500' : ex.difficulty === 'medium' ? 'text-amber-500' : 'text-rose-500'
                          }`}>
                            {ex.difficulty}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100 text-center">
                    <p className="text-sm text-gray-500 font-medium">You have {profile.favoriteExercises.length} favorites saved from other plans.</p>
                    <p className="text-xs text-gray-400 mt-1">Open those plans to view the specific questions.</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-gray-50 p-6 rounded-2xl border-2 border-dashed border-gray-200 text-center italic text-gray-400 text-sm">
                No exercises favorited yet.
              </div>
            )}
          </section>

          {/* Search History Section */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-gray-800 flex items-center">
                <svg className="w-5 h-5 mr-2 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Recent Search Terms
              </h3>
              {profile.searchHistory.length > 0 && (
                <button onClick={clearHistory} className="text-xs text-indigo-600 font-bold hover:underline">Clear History</button>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {profile.searchHistory.length > 0 ? (
                profile.searchHistory.map((query, i) => (
                  <span key={i} className="bg-gray-100 text-gray-600 px-4 py-1.5 rounded-full text-sm font-medium border border-gray-200">
                    {query}
                  </span>
                ))
              ) : (
                <p className="text-gray-400 italic text-sm">Your search history is clean.</p>
              )}
            </div>
          </section>

          {/* Preferred Subjects Section */}
          <section>
            <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
              <svg className="w-5 h-5 mr-2 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
              My Interest Profile
            </h3>
            <div className="flex flex-wrap gap-2 mb-4">
              {profile.preferredSubjects.map(subject => (
                <span key={subject} className="flex items-center bg-indigo-50 text-indigo-700 px-4 py-2 rounded-full text-sm font-semibold border border-indigo-100">
                  {subject}
                  <button onClick={() => removeSubject(subject)} className="ml-2 text-indigo-400 hover:text-indigo-600" aria-label={`Remove ${subject}`}>
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"/></svg>
                  </button>
                </span>
              ))}
              {profile.preferredSubjects.length === 0 && <p className="text-gray-400 italic text-sm">No interests defined.</p>}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Add a field of study..."
                className="flex-1 px-4 py-2 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                value={newSubject}
                onChange={e => setNewSubject(e.target.value)}
                onKeyPress={e => e.key === 'Enter' && addSubject()}
              />
              <button onClick={addSubject} className="bg-indigo-600 text-white px-6 py-2 rounded-xl font-bold hover:bg-indigo-700 transition-colors text-sm">Add</button>
            </div>
          </section>

          {/* Goals Section */}
          <section>
            <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
              <svg className="w-5 h-5 mr-2 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              My Educational North Star
            </h3>
            <textarea
              className="w-full p-4 border border-gray-200 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 h-24 resize-none text-gray-700 text-sm italic"
              placeholder="What is the ultimate goal of your learning journey?"
              value={profile.mainGoal}
              onChange={e => onUpdate({ ...profile, mainGoal: e.target.value })}
            />
          </section>

          {/* UI Preferences Section */}
          <section>
            <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
              <svg className="w-5 h-5 mr-2 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
              Accessibility & UI
            </h3>
            <div className="space-y-4">
              <label className="block text-sm font-semibold text-gray-600">Interface Scale (Font Size)</label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {(['text-sm', 'text-base', 'text-lg', 'text-xl'] as FontSizePreference[]).map(size => (
                  <button
                    key={size}
                    onClick={() => onUpdate({ ...profile, fontSize: size })}
                    className={`p-4 rounded-xl border-2 transition-all text-center ${
                      profile.fontSize === size
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-700 font-bold'
                        : 'border-gray-100 hover:border-gray-200 text-gray-500'
                    }`}
                  >
                    <span className={size}>Aa</span>
                    <p className="mt-1 text-[10px] uppercase tracking-tighter">{size.replace('text-', '')}</p>
                  </button>
                ))}
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default ProfileSettings;
