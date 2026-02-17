import React from 'react';
import { SystemDesignDocument } from '../types';
import { EmptyTabState, TextBlock } from './DocumentTabLayout';

export function TradeoffTab({ document }: { document: SystemDesignDocument | null }) {
  if (!document) {
    return <EmptyTabState message="Tradeoff analysis is not available yet." />;
  }

  return (
    <div className="space-y-4">
      <TextBlock title="Tradeoffs" content={document.tradeoffs} />
      {document.tradeoffDecisions?.length ? (
        <div className="space-y-3">
          {document.tradeoffDecisions.map((decision, index) => (
            <section key={`${decision.decision}-${index}`} className="rounded-xl border border-slate-700 bg-slate-900/70 p-4">
              <h4 className="text-sm font-semibold text-slate-100">{decision.decision}</h4>
              <div className="mt-3 grid gap-3 md:grid-cols-2">
                <div className="rounded-lg border border-green-500/20 bg-green-950/20 p-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-green-300">Pros</p>
                  <ul className="mt-2 space-y-1 text-xs text-green-100">
                    {decision.pros.map((pro, proIndex) => (
                      <li key={`${decision.decision}-pro-${proIndex}`}>{pro}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-lg border border-rose-500/20 bg-rose-950/20 p-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-rose-300">Cons</p>
                  <ul className="mt-2 space-y-1 text-xs text-rose-100">
                    {decision.cons.map((con, conIndex) => (
                      <li key={`${decision.decision}-con-${conIndex}`}>{con}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>
          ))}
        </div>
      ) : null}
      {!document.tradeoffs && !document.tradeoffDecisions?.length && <EmptyTabState message="No tradeoff metadata was returned for this design." />}
    </div>
  );
}
