import React from 'react';
import { SystemDesignDocument } from '../types';
import { EmptyTabState, TextBlock } from './DocumentTabLayout';

export function ScalingTab({ document }: { document: SystemDesignDocument | null }) {
  if (!document) {
    return <EmptyTabState message="Scaling strategy is not available yet." />;
  }

  return (
    <div className="space-y-4">
      <TextBlock title="Scaling Strategy" content={document.scalingStrategy} />
      {document.scalingStrategies?.length ? (
        <div className="space-y-3">
          {document.scalingStrategies.map((item, index) => (
            <section key={`${item.title}-${index}`} className="rounded-xl border border-slate-700 bg-slate-900/70 p-4">
              <h4 className="font-semibold text-slate-100">{item.title}</h4>
              <p className="mt-2 text-sm text-slate-300">{item.strategy}</p>
              {item.threshold ? <p className="mt-2 text-xs text-blue-300">Trigger: {item.threshold}</p> : null}
            </section>
          ))}
        </div>
      ) : null}
      {!document.scalingStrategy && !document.scalingStrategies?.length && <EmptyTabState message="No scaling strategy metadata was returned for this design." />}
    </div>
  );
}
