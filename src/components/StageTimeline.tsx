import React from 'react';
import { useDesignStore } from '../store/designStore';
import { Check, Clock, AlertCircle } from 'lucide-react';

export function StageTimeline() {
  const stages = useDesignStore((state) => state.stages);
  
  const getStageIcon = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return <Check className="w-5 h-5 text-green-400" />;
      case 'IN_PROGRESS':
        return <Clock className="w-5 h-5 text-blue-400 animate-pulse" />;
      case 'FAILED':
        return <AlertCircle className="w-5 h-5 text-red-400" />;
      default:
        return <div className="w-5 h-5 rounded-full border-2 border-slate-600" />;
    }
  };
  
  const getStageColor = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return 'bg-green-500';
      case 'IN_PROGRESS':
        return 'bg-blue-500';
      case 'FAILED':
        return 'bg-red-500';
      default:
        return 'bg-slate-700';
    }
  };
  
  return (
    <div className="bg-slate-800 border-b border-slate-700 px-6 py-4">
      <div className="flex items-center justify-between max-w-7xl mx-auto">
        {stages.map((stage, index) => (
          <React.Fragment key={stage.name}>
            <div className="flex flex-col items-center gap-2">
              <div className="flex items-center justify-center w-10 h-10 rounded-full bg-slate-700">
                {getStageIcon(stage.status)}
              </div>
              <div className="text-center">
                <p className="text-sm font-medium text-slate-200">{stage.name}</p>
                <p className="text-xs text-slate-400 capitalize">{stage.status.toLowerCase().replace('_', ' ')}</p>
              </div>
            </div>
            {index < stages.length - 1 && (
              <div className="flex-1 h-1 mx-4 bg-slate-700 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-500 ${
                    stage.status === 'COMPLETED' ? getStageColor('COMPLETED') : ''
                  }`}
                  style={{
                    width: stage.status === 'COMPLETED' ? '100%' : '0%',
                  }}
                />
              </div>
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}
