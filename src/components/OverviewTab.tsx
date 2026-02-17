import React from 'react';
import { SystemDesignDocument } from '../types';
import { EmptyTabState, ListBlock, TextBlock } from './DocumentTabLayout';

export function OverviewTab({ document }: { document: SystemDesignDocument | null }) {
  if (!document) {
    return <EmptyTabState message="Overview will appear once document generation completes." />;
  }

  return (
    <div className="space-y-4">
      <TextBlock title="Summary" content={document.summary || document.overview} />
      <ListBlock title="Assumptions" items={document.assumptions} />
      {!document.summary && !document.overview && !document.assumptions?.length && (
        <EmptyTabState message="No overview data available yet." />
      )}
    </div>
  );
}
