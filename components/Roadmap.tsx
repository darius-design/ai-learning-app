
import React from 'react';
import { RoadmapStep } from '../types';

interface RoadmapProps {
  steps: RoadmapStep[];
}

const Roadmap: React.FC<RoadmapProps> = ({ steps }) => {
  return (
    <div className="space-y-8">
      <h3 className="text-2xl font-bold text-gray-800 mb-6">Learning Journey Roadmap</h3>
      <div className="relative">
        {/* Connecting Line */}
        <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-indigo-100 ml-[-1px]"></div>
        
        <div className="space-y-12">
          {steps.map((step, index) => (
            <div key={step.id} className="relative flex items-start group">
              <div className="absolute left-0 mt-1.5 w-8 h-8 rounded-full bg-indigo-600 border-4 border-white flex items-center justify-center text-white text-xs font-bold z-10 shadow-md">
                {index + 1}
              </div>
              <div className="ml-12 bg-white p-6 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow w-full">
                <div className="flex justify-between items-start mb-2">
                  <h4 className="text-lg font-bold text-gray-900">{step.title}</h4>
                  <span className="text-xs font-medium px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded-full">
                    {step.estimatedDuration}
                  </span>
                </div>
                <p className="text-gray-600 leading-relaxed">{step.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Roadmap;
