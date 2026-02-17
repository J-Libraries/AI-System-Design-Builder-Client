import React from 'react';
import { SystemDesignDocument } from '../types';
import { EmptyTabState, TextBlock } from './DocumentTabLayout';

export function FailureTab({ document }: { document: SystemDesignDocument | null }) {
  if (!document) {
    return <EmptyTabState message="Failure handling is not available yet." />;
  }

  return (
    <div className="space-y-4">
      <TextBlock title="Failure Handling" content={document.failureHandling} />
      {document.failureScenarios?.length ? (
        <div className="space-y-3">
          {document.failureScenarios.map((scenario, index) => (
            <section key={`${scenario.failure}-${index}`} className="rounded-xl border border-rose-500/20 bg-slate-900/70 p-4">
              <h4 className="text-sm font-semibold text-rose-300">{scenario.failure}</h4>
              <p className="mt-2 text-sm text-slate-300">Mitigation: {scenario.mitigation}</p>
              {scenario.impact ? <p className="mt-2 text-xs text-slate-400">Impact: {scenario.impact}</p> : null}
            </section>
          ))}
        </div>
      ) : null}
      {!document.failureHandling && !document.failureScenarios?.length && <EmptyTabState message="No failure handling metadata was returned for this design." />}
    </div>
  );
}
