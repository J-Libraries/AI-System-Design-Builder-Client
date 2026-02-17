import React from 'react';
import { SystemDesignDocument } from '../types';
import { EmptyTabState, TextBlock } from './DocumentTabLayout';

export function DataFlowTab({ document }: { document: SystemDesignDocument | null }) {
  if (!document) {
    return <EmptyTabState message="Data flow is not available yet." />;
  }

  return (
    <div className="space-y-4">
      <TextBlock title="Data Flow Narrative" content={document.dataFlow} />
      {(document.dataFlowScenarios?.length || document.dataFlowSteps?.length) ? (
        <ol className="space-y-3">
          {(document.dataFlowScenarios ||
            document.dataFlowSteps?.slice().sort((a, b) => a.step - b.step) ||
            []
          ).map((step: any, index: number) => (
              <li key={`step-${index}`} className="rounded-xl border border-slate-700 bg-slate-900/70 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-blue-300">Step {index + 1}</p>
                <p className="mt-1 text-sm font-semibold text-slate-100">
                  {step.name || step.title || `${step.from || step.trigger || 'Source'} -> ${step.to || 'Target'}`}
                </p>
                <p className="mt-2 text-sm text-slate-300">
                  {step.description || (Array.isArray(step.steps) ? step.steps.join(' -> ') : '')}
                </p>
                {step.expectedOutcome ? <p className="mt-2 text-xs text-emerald-300">Expected: {step.expectedOutcome}</p> : null}
              </li>
            ))}
        </ol>
      ) : null}
      {!document.dataFlow && !document.dataFlowScenarios?.length && !document.dataFlowSteps?.length && (
        <EmptyTabState message="No data flow steps were returned for this design." />
      )}
    </div>
  );
}
