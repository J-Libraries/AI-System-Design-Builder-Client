import { useDesignStore } from '../store/designStore';

export function ProgressBar() {
  const progress = useDesignStore((state) => state.progress);
  const currentStage = useDesignStore((state) => state.currentStage);

  return (
    <div className="border-t border-slate-700/40 bg-slate-900/70 px-4 py-3 md:px-6 backdrop-blur-md">
      <div className="">
        <div className="mb-2 flex items-center justify-between">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-300 flex items-center gap-2">
            {progress > 0 && progress < 100 && (
              <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-pulse" />
            )}
            {currentStage || 'Initializing...'}
          </p>
          <p className="rounded-lg border border-cyan-500/30 bg-cyan-500/8 px-2.5 py-0.5 text-xs font-semibold text-cyan-200 backdrop-blur-sm">
            {progress}%
          </p>
        </div>
        <div className="progress-bar-track">
          <div
            className="progress-bar-fill"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
}
