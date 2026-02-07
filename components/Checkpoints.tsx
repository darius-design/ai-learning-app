
import React, { useState } from 'react';
import { Checkpoint } from '../types';

interface CheckpointsProps {
  checkpoints: Checkpoint[];
}

const Checkpoints: React.FC<CheckpointsProps> = ({ checkpoints }) => {
  const [completedTasks, setCompletedTasks] = useState<Record<string, boolean>>({});

  const toggleTask = (checkpointId: string, taskIdx: number) => {
    const key = `${checkpointId}-${taskIdx}`;
    setCompletedTasks(prev => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="space-y-8">
      <h3 className="text-2xl font-bold text-gray-800">Learning Checkpoints</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {checkpoints.map((cp) => (
          <div key={cp.id} className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center space-x-3 mb-4">
              <div className="bg-orange-100 p-2 rounded-lg">
                <svg className="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <h4 className="font-bold text-gray-900">{cp.title}</h4>
                <p className="text-xs text-gray-500">{cp.description}</p>
              </div>
            </div>
            
            <div className="space-y-3">
              {cp.tasks.map((task, idx) => {
                const isCompleted = completedTasks[`${cp.id}-${idx}`];
                return (
                  <label key={idx} className="flex items-start p-3 bg-gray-50 rounded-xl cursor-pointer hover:bg-gray-100 transition-colors group">
                    <input
                      type="checkbox"
                      className="mt-1 w-5 h-5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                      checked={!!isCompleted}
                      onChange={() => toggleTask(cp.id, idx)}
                    />
                    <span className={`ml-3 text-sm transition-all ${isCompleted ? 'line-through text-gray-400' : 'text-gray-700 font-medium'}`}>
                      {task}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Checkpoints;
