import React, { useMemo } from 'react';
import { DiagramMetadata } from '../types';

interface DiagramPreviewCardProps {
  title: string;
  metadata?: DiagramMetadata | null;
}

type PositionedNode = {
  id: string;
  type?: string;
  label?: string;
  x: number;
  y: number;
};

const WIDTH = 760;
const HEIGHT = 300;

export function DiagramPreviewCard({ title, metadata }: DiagramPreviewCardProps) {
  const { nodes, edges } = useMemo(() => {
    if (!metadata?.nodes?.length) {
      return { nodes: [] as PositionedNode[], edges: [] as DiagramMetadata['edges'] };
    }

    const cols = Math.max(1, Math.ceil(Math.sqrt(metadata.nodes.length)));
    const rows = Math.max(1, Math.ceil(metadata.nodes.length / cols));
    const xGap = WIDTH / (cols + 1);
    const yGap = HEIGHT / (rows + 1);

    const positioned: PositionedNode[] = metadata.nodes.map((node, index) => {
      const row = Math.floor(index / cols);
      const col = index % cols;
      return {
        id: node.id,
        type: node.type,
        label: node.data?.label || node.id,
        x: (col + 1) * xGap,
        y: (row + 1) * yGap,
      };
    });

    return { nodes: positioned, edges: metadata.edges || [] };
  }, [metadata]);

  const nodeById = useMemo(() => {
    const map = new Map<string, PositionedNode>();
    nodes.forEach((node) => map.set(node.id, node));
    return map;
  }, [nodes]);

  return (
    <section className="rounded-xl border border-slate-700 bg-slate-900/70 p-4">
      <h4 className="mb-3 text-sm font-semibold text-slate-100">{title}</h4>
      {!nodes.length ? (
        <p className="text-sm text-slate-400">Diagram metadata is not available yet.</p>
      ) : (
        <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="h-[220px] w-full rounded-lg border border-slate-700 bg-slate-950">
          <defs>
            <marker id="arrowHead" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
              <path d="M0,0 L8,4 L0,8 z" fill="#64748b" />
            </marker>
          </defs>

          {edges.map((edge, index) => {
            const sourceId = edge.source || edge.from;
            const targetId = edge.target || edge.to;
            if (!sourceId || !targetId) {
              return null;
            }
            const sourceNode = nodeById.get(sourceId);
            const targetNode = nodeById.get(targetId);
            if (!sourceNode || !targetNode) {
              return null;
            }
            const midX = (sourceNode.x + targetNode.x) / 2;
            const midY = (sourceNode.y + targetNode.y) / 2;
            return (
              <g key={`${sourceId}-${targetId}-${index}`}>
                <line
                  x1={sourceNode.x}
                  y1={sourceNode.y}
                  x2={targetNode.x}
                  y2={targetNode.y}
                  stroke="#64748b"
                  strokeWidth={2}
                  markerEnd="url(#arrowHead)"
                />
                {edge.label ? (
                  <text x={midX} y={midY - 6} textAnchor="middle" className="fill-slate-300 text-[10px]">
                    {edge.label}
                  </text>
                ) : null}
              </g>
            );
          })}

          {nodes.map((node) => (
            <g key={node.id}>
              <rect
                x={node.x - 62}
                y={node.y - 20}
                width={124}
                height={40}
                rx={10}
                fill={
                  (node.type || '').toLowerCase().includes('database')
                    ? '#7c2d12'
                    : (node.type || '').toLowerCase().includes('queue')
                    ? '#854d0e'
                    : (node.type || '').toLowerCase().includes('cache')
                    ? '#166534'
                    : '#1e40af'
                }
                stroke="#cbd5e1"
                strokeWidth={1.2}
              />
              <text x={node.x} y={node.y + 4} textAnchor="middle" className="fill-white text-[11px]">
                {node.label}
              </text>
            </g>
          ))}
        </svg>
      )}
    </section>
  );
}
