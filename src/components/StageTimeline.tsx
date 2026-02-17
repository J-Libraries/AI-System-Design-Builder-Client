import React from 'react';
import { Check, Clock, AlertCircle, Sparkles } from 'lucide-react';
import { useDesignStore } from '../store/designStore';

export function StageTimeline() {
  const stages = useDesignStore((state) => state.stages);

  const getStageIcon = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return <Check className="h-4 w-4 text-emerald-300" />;
      case 'IN_PROGRESS':
        return <Clock className="h-4 w-4 animate-pulse text-cyan-300" />;
      case 'FAILED':
        return <AlertCircle className="h-4 w-4 text-rose-300" />;
      default:
        return <div className="h-2 w-2 rounded-full bg-slate-500" />;
    }
  };

  const stageClasses = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return 'stage-chip completed';
      case 'IN_PROGRESS':
        return 'stage-chip in-progress';
      case 'FAILED':
        return 'stage-chip failed';
      default:
        return 'stage-chip pending';
    }
  };

  const prettyStatus = (status: string) =>
    status === 'IN_PROGRESS' ? 'In progress' : status.charAt(0) + status.slice(1).toLowerCase();

  return (
    <div className="border-b border-white/5 bg-slate-900/20 px-4 py-3 md:px-6 backdrop-blur-xl">
      <div className="">
        <div className="mb-2 flex items-center justify-between">
          <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-500">
            <Sparkles className="h-3 w-3 text-cyan-400" />
            Generation Timeline
          </p>
          <p className="text-[10px] text-slate-500 font-medium">Live stage updates</p>
        </div>
        <div className="hide-scrollbar overflow-x-auto">
          <div className="flex min-w-max items-center gap-2 pb-1">
            {stages.map((stage, index) => (
              <React.Fragment key={stage.name}>
                <div className={stageClasses(stage.status)}>
                  <div className={`flex h-6 w-6 items-center justify-center rounded-lg ${stage.status === 'COMPLETED' ? 'bg-emerald-500/10' :
                    stage.status === 'IN_PROGRESS' ? 'bg-cyan-500/10' :
                      stage.status === 'FAILED' ? 'bg-rose-500/10' : 'bg-slate-800/50'
                    }`}>
                    {getStageIcon(stage.status)}
                  </div>
                  <div>
                    <p className={`text-[10px] font-bold uppercase tracking-wider ${stage.status === 'PENDING' ? 'text-slate-500' : 'text-slate-200'
                      }`}>{stage.name}</p>
                    <p className="text-[10px] capitalize text-slate-400/60">{prettyStatus(stage.status)}</p>
                  </div>
                </div>
                {index < stages.length - 1 && (
                  <div className="h-px w-6" style={{
                    background: stage.status === 'COMPLETED'
                      ? 'linear-gradient(90deg, rgba(16,185,129,0.4), rgba(6,182,212,0.2))'
                      : 'rgba(71,85,105,0.2)'
                  }} />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
