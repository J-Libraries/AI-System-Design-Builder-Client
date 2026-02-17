import React from 'react';
import { SystemDesignDocument } from '../types';
import { EmptyTabState, TextBlock } from './DocumentTabLayout';
import { DiagramPreviewCard } from './DiagramPreviewCard';
import { MermaidDiagram } from './MermaidDiagram';

export function LLDTab({ document }: { document: SystemDesignDocument | null }) {
  const content = document?.lowLevelDesign;
  const structuredLld = document?.lld;

  return (
    <div className="space-y-4">
      {content ? <TextBlock title="Low Level Design (Textual)" content={content} /> : null}

      {structuredLld?.length ? (
        <div className="space-y-3">
          {structuredLld.map((item, index) => (
            <section key={`${item.componentName || 'component'}-${index}`} className="rounded-xl border border-slate-700 bg-slate-900/70 p-4">
              <h4 className="text-sm font-semibold text-slate-100">{item.componentName || `Component ${index + 1}`}</h4>
              {item.moduleDescription ? <p className="mt-2 text-sm text-slate-300">{item.moduleDescription}</p> : null}
              {item.classes?.length ? <p className="mt-2 text-xs text-blue-300">Classes: {item.classes.join(', ')}</p> : null}
              {item.interfaces?.length ? <p className="mt-1 text-xs text-cyan-300">Interfaces: {item.interfaces.join(', ')}</p> : null}
              {item.sequence?.length ? <p className="mt-1 text-xs text-slate-400">Sequence: {item.sequence.join(' -> ')}</p> : null}
            </section>
          ))}
        </div>
      ) : null}

      <MermaidDiagram title="Low Level Architecture (Visual)" metadata={document?.diagramMetadata} />
      <DiagramPreviewCard title="Low Level Design (Diagrammatic)" metadata={document?.diagramMetadata} />

      {!content && !structuredLld?.length && <EmptyTabState message="Low-level design is not available yet." />}
    </div>
  );
}
