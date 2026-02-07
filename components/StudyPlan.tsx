
import React from 'react';
import { DailySession } from '../types';

interface StudyPlanProps {
  sessions: DailySession[];
}

const StudyPlan: React.FC<StudyPlanProps> = ({ sessions }) => {
  return (
    <div className="space-y-6">
      <h3 className="text-2xl font-bold text-gray-800 mb-4">Daily Study Schedule</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {sessions.map((session) => (
          <div key={session.day} className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm hover:border-indigo-300 transition-colors">
            <div className="bg-gray-50 px-5 py-3 border-b border-gray-200 flex justify-between items-center">
              <span className="font-bold text-indigo-600">Day {session.day}</span>
              <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <div className="p-5">
              <h4 className="font-bold text-gray-900 mb-3">{session.topic}</h4>
              
              <div className="space-y-4">
                <div>
                  <h5 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Activities</h5>
                  <ul className="space-y-2">
                    {session.activities.map((activity, idx) => (
                      <li key={idx} className="flex items-start text-sm text-gray-600">
                        <span className="mr-2 text-indigo-400">•</span>
                        {activity}
                      </li>
                    ))}
                  </ul>
                </div>
                
                <div>
                  <h5 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Daily Goals</h5>
                  <div className="flex flex-wrap gap-2">
                    {session.goals.map((goal, idx) => (
                      <span key={idx} className="text-xs bg-green-50 text-green-700 px-2 py-1 rounded-md border border-green-100">
                        {goal}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default StudyPlan;
