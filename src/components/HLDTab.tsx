import React from 'react';
import { SystemDesignDocument } from '../types';
import { EmptyTabState, TextBlock } from './DocumentTabLayout';
import { DiagramPreviewCard } from './DiagramPreviewCard';
import { MermaidDiagram } from './MermaidDiagram';

export function HLDTab({ document }: { document: SystemDesignDocument | null }) {
  const content = document?.hld || document?.highLevelDesign;
  if (!document) {
    return <EmptyTabState message="High-level design is not available yet." />;
  }

  return (
    <div className="space-y-4">
      {content ? <TextBlock title="High Level Architecture (Textual)" content={content} /> : <EmptyTabState message="High-level design text is not available yet." />}
      <MermaidDiagram title="High Level Architecture (Visual)" metadata={document.diagramMetadata} />
      <DiagramPreviewCard title="High Level Architecture (Diagrammatic)" metadata={document.diagramMetadata} />
    </div>
  );
}
