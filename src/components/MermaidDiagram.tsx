import React, { useEffect, useId, useMemo, useState } from 'react';
import { DiagramMetadata } from '../types';
import { buildMermaidFromMetadata } from '../utils/diagram';

interface MermaidDiagramProps {
  title?: string;
  metadata?: DiagramMetadata | null;
  className?: string;
}

export function MermaidDiagram({ title = 'Architecture Diagram', metadata, className }: MermaidDiagramProps) {
  const elementId = useId().replace(/:/g, '-');
  const [svg, setSvg] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const mermaidSource = useMemo(() => {
    const provided = metadata?.mermaid?.trim();
    if (provided) {
      return provided;
    }
    return buildMermaidFromMetadata(metadata);
  }, [metadata]);

  useEffect(() => {
    let active = true;
    const render = async () => {
      if (!mermaidSource) {
        setSvg('');
        setError('Diagram data is not available yet.');
        return;
      }

      try {
        const mermaid = (await import('mermaid')).default;
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: 'loose',
          theme: 'default',
          flowchart: { curve: 'basis' },
        });

        const rendered = await mermaid.render(`diagram-${elementId}`, mermaidSource);
        if (!active) {
          return;
        }
        setSvg(rendered.svg);
        setError(null);
      } catch (renderError) {
        if (!active) {
          return;
        }
        setSvg('');
        setError('Unable to render architecture diagram.');
      }
    };

    render();
    return () => {
      active = false;
    };
  }, [elementId, mermaidSource]);

  return (
    <section className={`rounded-xl border border-slate-700 bg-white p-4 ${className || ''}`}>
      <h4 className="mb-3 text-sm font-semibold text-slate-800">{title}</h4>
      {error ? (
        <p className="text-sm text-slate-500">{error}</p>
      ) : (
        <div className="overflow-auto rounded-lg border border-slate-200 bg-white p-3">
          <div className="min-w-[720px]" dangerouslySetInnerHTML={{ __html: svg }} />
        </div>
      )}
    </section>
  );
}
