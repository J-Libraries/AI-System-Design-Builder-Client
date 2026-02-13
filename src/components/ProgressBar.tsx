import React from 'react';
import { useDesignStore } from '../store/designStore';

export function ProgressBar() {
  const progress = useDesignStore((state) => state.progress);
  const currentStage = useDesignStore((state) => state.currentStage);
  
  return (
    <div className="bg-slate-800 border-t border-slate-700 px-6 py-3">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-2">
          <p className="text-sm text-slate-300">
            {currentStage || 'Initializing...'}
          </p>
          <p className="text-sm font-medium text-slate-200">{progress}%</p>
        </div>
        <div className="w-full h-2 bg-slate-700 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-500 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
}
