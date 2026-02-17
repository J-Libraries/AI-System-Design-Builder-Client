import { DiagramMetadata } from '../types';

const normalizeMermaidId = (value: string): string => {
  const candidate = value.replace(/[^A-Za-z0-9_]/g, '_');
  if (!candidate) {
    return 'node';
  }
  return /^[0-9]/.test(candidate) ? `n_${candidate}` : candidate;
};

export const buildMermaidFromMetadata = (metadata?: DiagramMetadata | null): string => {
  if (!metadata?.nodes?.length) {
    return '';
  }

  const lines: string[] = ['flowchart LR'];
  const idMap = new Map<string, string>();
  const classes = new Map<string, string[]>();

  metadata.nodes.forEach((node) => {
    const safeId = normalizeMermaidId(node.id);
    idMap.set(node.id, safeId);
    const label = node.data?.label || node.id;
    lines.push(`    ${safeId}["${label.replace(/"/g, "'")}"]`);

    const rawType = (node.data?.type || node.type || '').toLowerCase();
    const className =
      rawType.includes('gateway') || rawType.includes('cdn') || rawType.includes('client')
        ? 'edge'
        : rawType.includes('database') || rawType.includes('cache') || rawType.includes('storage')
        ? 'data'
        : rawType.includes('queue') || rawType.includes('worker')
        ? 'async'
        : rawType.includes('observability')
        ? 'ops'
        : 'service';

    const bucket = classes.get(className) || [];
    bucket.push(safeId);
    classes.set(className, bucket);
  });

  metadata.edges?.forEach((edge) => {
    const source = idMap.get(edge.source || edge.from || '');
    const target = idMap.get(edge.target || edge.to || '');
    if (!source || !target) {
      return;
    }
    const label = edge.label ? `|${edge.label.replace(/\|/g, '/')}| ` : '';
    lines.push(`    ${source} -->${label}${target}`);
  });

  lines.push('');
  lines.push('    classDef edge fill:#ede9fe,stroke:#6d28d9,color:#4c1d95;');
  lines.push('    classDef service fill:#e2e8f0,stroke:#334155,color:#0f172a;');
  lines.push('    classDef data fill:#ffedd5,stroke:#c2410c,color:#7c2d12;');
  lines.push('    classDef async fill:#fef3c7,stroke:#b45309,color:#78350f;');
  lines.push('    classDef ops fill:#dcfce7,stroke:#15803d,color:#14532d;');

  classes.forEach((nodeIds, className) => {
    if (!nodeIds.length) {
      return;
    }
    lines.push(`    class ${nodeIds.join(',')} ${className};`);
  });

  return lines.join('\n');
};
