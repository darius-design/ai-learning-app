import React, { useState } from 'react';
import { UserPreferences, Level } from '../types';

interface InputFormProps {
  onSubmit: (prefs: UserPreferences) => void;
  isLoading: boolean;
}

const InputForm: React.FC<InputFormProps> = ({ onSubmit, isLoading }) => {
  const [prefs, setPrefs] = useState<UserPreferences>({
    subject: '',
    level: Level.BEGINNER,
    goal: '',
    timePerDay: '1 hour'
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(prefs);
  };

  return (
    <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-xl overflow-hidden">
      <div className="bg-indigo-600 px-8 py-10 text-white">
        <h2 className="text-3xl font-bold mb-2">Kickstart Your Learning</h2>
        <p className="text-indigo-100">Fill in your details and let LearnPath AI craft the perfect path for you.</p>
      </div>
      
      <form onSubmit={handleSubmit} className="p-8 space-y-6">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">What do you want to learn?</label>
          <input
            required
            type="text"
            placeholder="e.g., Quantum Physics, French, React.js"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
            value={prefs.subject}
            onChange={(e) => setPrefs({ ...prefs, subject: e.target.value })}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Current Level</label>
            <select
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none appearance-none bg-white"
              value={prefs.level}
              onChange={(e) => setPrefs({ ...prefs, level: e.target.value as Level })}
            >
              <option value={Level.BEGINNER}>Beginner</option>
              <option value={Level.INTERMEDIATE}>Intermediate</option>
              <option value={Level.ADVANCED}>Advanced</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Daily Time Commitment</label>
            <input
              required
              type="text"
              placeholder="e.g., 30 mins, 2 hours"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
              value={prefs.timePerDay}
              onChange={(e) => setPrefs({ ...prefs, timePerDay: e.target.value })}
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Specific Learning Goal</label>
          <textarea
            required
            placeholder="What do you want to achieve by the end of this plan?"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none h-32 resize-none"
            value={prefs.goal}
            onChange={(e) => setPrefs({ ...prefs, goal: e.target.value })}
          />
        </div>

        <button
          disabled={isLoading}
          type="submit"
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-xl shadow-lg transform active:scale-95 transition-all flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? (
            <>
              <svg className="animate-spin h-5 w-5 mr-3 text-white" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Generating Your Personal Plan...
            </>
          ) : (
            'Generate Learning Plan'
          )}
        </button>
      </form>
    </div>
  );
};

export default InputForm;