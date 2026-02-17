import React, { useCallback, useEffect, useMemo } from 'react';
import ReactFlow, {
  Background,
  BackgroundVariant,
  BaseEdge,
  Connection,
  Controls,
  Edge,
  EdgeLabelRenderer,
  EdgeProps,
  Handle,
  MarkerType,
  MiniMap,
  Node,
  Panel,
  Position,
  addEdge,
  getBezierPath,
  useEdgesState,
  useNodesState,
} from 'reactflow';
import 'reactflow/dist/style.css';
import {
  Play,
  Square,
  Database as DatabaseIcon,
  Server,
  ShieldCheck,
  Cloud,
  MessageSquare,
  Activity,
  HardDrive,
  Smartphone,
  Boxes,
} from 'lucide-react';
import { useDesignStore } from '../store/designStore';

type NodeTypeKey = 'gateway' | 'service' | 'database' | 'cache' | 'queue' | 'edge' | 'async' | 'ops' | 'default';

type RawDiagramNode = {
  id: string;
  type?: string;
  position?: { x: number; y: number };
  data?: {
    type?: string;
    label?: string;
    technology?: string;
    description?: string;
    layer?: string;
  };
};

type RawDiagramEdge = {
  id?: string;
  source?: string;
  target?: string;
  from?: string;
  to?: string;
  label?: string;
  animated?: boolean;
};

type NormalizedEdge = {
  id: string;
  source: string;
  target: string;
  label?: string;
  animated?: boolean;
};

type EdgeData = {
  displayLabel: string;
  baseColor: string;
  labelOffsetY?: number;
  curvature?: number;
};

const NODE_WIDTH = 180;
const LAYOUT_X_GAP = 280;
const LAYOUT_Y_GAP = 140;
const LAYOUT_MARGIN_X = 60;
const LAYOUT_MARGIN_Y = 60;

const nodePalette: Record<NodeTypeKey, { border: string; background: string; text: string; legend: string }> = {
  gateway: {
    border: '#a855f7',
    background: 'rgba(168, 85, 247, 0.22)',
    text: '#e9d5ff',
    legend: 'Gateway',
  },
  service: {
    border: '#3b82f6',
    background: 'rgba(59, 130, 246, 0.2)',
    text: '#bfdbfe',
    legend: 'Service',
  },
  database: {
    border: '#fb923c',
    background: 'rgba(251, 146, 60, 0.22)',
    text: '#fed7aa',
    legend: 'Database',
  },
  cache: {
    border: '#22c55e',
    background: 'rgba(34, 197, 94, 0.2)',
    text: '#bbf7d0',
    legend: 'Cache',
  },
  queue: {
    border: '#facc15',
    background: 'rgba(250, 204, 21, 0.2)',
    text: '#fef08a',
    legend: 'Queue',
  },
  edge: {
    border: '#8b5cf6',
    background: 'rgba(139, 92, 246, 0.2)',
    text: '#ddd6fe',
    legend: 'Edge',
  },
  async: {
    border: '#f59e0b',
    background: 'rgba(245, 158, 11, 0.2)',
    text: '#fde68a',
    legend: 'Async',
  },
  ops: {
    border: '#10b981',
    background: 'rgba(16, 185, 129, 0.2)',
    text: '#a7f3d0',
    legend: 'Ops',
  },
  default: {
    border: '#64748b',
    background: 'rgba(100, 116, 139, 0.22)',
    text: '#cbd5e1',
    legend: 'Other',
  },
};

const nodeTypeAliases: Record<string, NodeTypeKey> = {
  gateway: 'gateway',
  ingress: 'gateway',
  loadbalancer: 'gateway',
  'load-balancer': 'gateway',
  alb: 'gateway',
  proxy: 'gateway',
  server: 'service',
  service: 'service',
  api: 'service',
  backend: 'service',
  auth: 'service',
  container: 'service',
  database: 'database',
  db: 'database',
  datastore: 'database',
  storage: 'database',
  documentdb: 'database',
  postgres: 'database',
  cache: 'cache',
  redis: 'cache',
  memcached: 'cache',
  queue: 'queue',
  kafka: 'queue',
  rabbitmq: 'queue',
  sqs: 'queue',
  worker: 'async',
  scheduler: 'async',
  etl: 'async',
  client: 'edge',
  cdn: 'edge',
  dns: 'edge',
  frontend: 'edge',
  external: 'edge',
  observability: 'ops',
  monitoring: 'ops',
  security: 'ops',
  network: 'ops',
};

const normalizeNodeType = (rawType?: string): NodeTypeKey => {
  if (!rawType) {
    return 'default';
  }

  return nodeTypeAliases[rawType.toLowerCase()] ?? 'default';
};

const nodeIcon: Record<NodeTypeKey, React.ComponentType<{ className?: string }>> = {
  gateway: ShieldCheck,
  service: Server,
  database: DatabaseIcon,
  cache: HardDrive,
  queue: MessageSquare,
  edge: Smartphone,
  async: Boxes,
  ops: Activity,
  default: Cloud,
};

const rankFromLayer = (rawLayer?: string): number | null => {
  if (!rawLayer) {
    return null;
  }

  const layer = rawLayer.toUpperCase();
  if (layer.includes('EDGE')) {
    return 0;
  }
  if (layer.includes('SECURITY')) {
    return 1;
  }
  if (layer.includes('APP')) {
    return 2;
  }
  if (layer.includes('ASYNC')) {
    return 3;
  }
  if (layer.includes('DATA')) {
    return 4;
  }
  if (layer.includes('OPS')) {
    return 5;
  }
  return null;
};

const rankFromType = (nodeType: NodeTypeKey): number => {
  switch (nodeType) {
    case 'edge':
      return 0;
    case 'gateway':
      return 1;
    case 'service':
      return 2;
    case 'async':
      return 3;
    case 'queue':
      return 3;
    case 'database':
      return 4;
    case 'cache':
      return 4;
    case 'ops':
      return 5;
    default:
      return 2;
  }
};

const resolveBaseRank = (node: RawDiagramNode): number => {
  const layerRank = rankFromLayer(node.data?.layer);
  if (layerRank !== null) {
    return layerRank;
  }
  const inferredType = normalizeNodeType(node.data?.type ?? node.type);
  return rankFromType(inferredType);
};

const normalizeRawEdges = (edges: RawDiagramEdge[] | undefined): NormalizedEdge[] => {
  if (!edges) {
    return [];
  }

  return edges
    .map((edge, index) => {
      const source = edge.source ?? edge.from;
      const target = edge.target ?? edge.to;
      return {
        id: edge.id ?? `edge-${index}`,
        source: source ?? '',
        target: target ?? '',
        label: edge.label,
        animated: edge.animated,
      };
    })
    .filter((edge) => edge.source && edge.target && edge.source !== edge.target);
};

const computeAutoLayout = (rawNodes: RawDiagramNode[], rawEdges: NormalizedEdge[]) => {
  const nodes = rawNodes.filter((node) => node?.id);
  const ids = Array.from(new Set(nodes.map((node) => node.id)));

  const nodeById = new Map<string, RawDiagramNode>();
  nodes.forEach((node) => {
    nodeById.set(node.id, node);
  });

  const outgoing = new Map<string, Set<string>>();
  const incoming = new Map<string, Set<string>>();

  ids.forEach((id) => {
    outgoing.set(id, new Set<string>());
    incoming.set(id, new Set<string>());
  });

  rawEdges.forEach((edge) => {
    if (!outgoing.has(edge.source) || !incoming.has(edge.target)) {
      return;
    }
    outgoing.get(edge.source)?.add(edge.target);
    incoming.get(edge.target)?.add(edge.source);
  });

  const baseRank = new Map<string, number>();
  ids.forEach((id) => {
    baseRank.set(id, resolveBaseRank(nodeById.get(id) ?? { id }));
  });

  const sortForQueue = (a: string, b: string) => {
    const rankDiff = (baseRank.get(a) ?? 0) - (baseRank.get(b) ?? 0);
    if (rankDiff !== 0) {
      return rankDiff;
    }

    const outDiff = (outgoing.get(b)?.size ?? 0) - (outgoing.get(a)?.size ?? 0);
    if (outDiff !== 0) {
      return outDiff;
    }

    const aLabel = nodeById.get(a)?.data?.label ?? a;
    const bLabel = nodeById.get(b)?.data?.label ?? b;
    return aLabel.localeCompare(bLabel);
  };

  const indegree = new Map<string, number>();
  ids.forEach((id) => {
    indegree.set(id, incoming.get(id)?.size ?? 0);
  });

  const queue = ids.filter((id) => (indegree.get(id) ?? 0) === 0).sort(sortForQueue);
  const ordered: string[] = [];

  while (queue.length > 0) {
    const current = queue.shift();
    if (!current) {
      continue;
    }

    ordered.push(current);

    outgoing.get(current)?.forEach((next) => {
      const nextIndegree = (indegree.get(next) ?? 0) - 1;
      indegree.set(next, nextIndegree);
      if (nextIndegree === 0) {
        queue.push(next);
      }
    });

    queue.sort(sortForQueue);
  }

  if (ordered.length < ids.length) {
    const remaining = ids.filter((id) => !ordered.includes(id)).sort(sortForQueue);
    ordered.push(...remaining);
  }

  const rankById = new Map<string, number>();
  ids.forEach((id) => {
    rankById.set(id, baseRank.get(id) ?? 0);
  });

  ordered.forEach((id) => {
    const currentRank = rankById.get(id) ?? 0;
    outgoing.get(id)?.forEach((next) => {
      const nextBase = baseRank.get(next) ?? 0;
      rankById.set(next, Math.max(rankById.get(next) ?? nextBase, currentRank + 1, nextBase));
    });
  });

  const nodesByRank = new Map<number, string[]>();
  ids.forEach((id) => {
    const rank = rankById.get(id) ?? 0;
    if (!nodesByRank.has(rank)) {
      nodesByRank.set(rank, []);
    }
    nodesByRank.get(rank)?.push(id);
  });

  const sortWithinRank = (a: string, b: string) => {
    const outDiff = (outgoing.get(b)?.size ?? 0) - (outgoing.get(a)?.size ?? 0);
    if (outDiff !== 0) {
      return outDiff;
    }

    const inDiff = (incoming.get(a)?.size ?? 0) - (incoming.get(b)?.size ?? 0);
    if (inDiff !== 0) {
      return inDiff;
    }

    const aLabel = nodeById.get(a)?.data?.label ?? a;
    const bLabel = nodeById.get(b)?.data?.label ?? b;
    return aLabel.localeCompare(bLabel);
  };

  const positions = new Map<string, { x: number; y: number }>();
  Array.from(nodesByRank.keys())
    .sort((a, b) => a - b)
    .forEach((rank) => {
      const rankNodes = nodesByRank.get(rank) ?? [];
      rankNodes.sort(sortWithinRank);

      rankNodes.forEach((id, index) => {
        positions.set(id, {
          x: LAYOUT_MARGIN_X + rank * LAYOUT_X_GAP,
          y: LAYOUT_MARGIN_Y + index * LAYOUT_Y_GAP + (rank % 2 === 0 ? 0 : 26),
        });
      });
    });

  return { positions, rankById };
};

const sanitizeEdgeLabel = (label?: string): string | undefined => {
  if (!label) {
    return undefined;
  }

  const cleaned = label.replace(/\s+/g, ' ').trim();
  if (!cleaned) {
    return undefined;
  }

  return cleaned.length > 84 ? `${cleaned.slice(0, 81)}...` : cleaned;
};

const buildFlowEdges = (rawEdges: NormalizedEdge[], rankById: Map<string, number>): Edge[] => {
  const byPair = new Map<string, NormalizedEdge[]>();

  rawEdges.forEach((edge) => {
    const key = [edge.source, edge.target].sort().join('::');
    if (!byPair.has(key)) {
      byPair.set(key, []);
    }
    byPair.get(key)?.push(edge);
  });

  const flowEdges: Edge[] = [];

  byPair.forEach((pairEdges, pairKey) => {
    const [left, right] = pairKey.split('::');
    const leftToRight = pairEdges.filter((edge) => edge.source === left && edge.target === right);
    const rightToLeft = pairEdges.filter((edge) => edge.source === right && edge.target === left);

    if (leftToRight.length > 0 && rightToLeft.length > 0) {
      const leftRank = rankById.get(left) ?? 0;
      const rightRank = rankById.get(right) ?? 0;

      const forwardEdges = leftRank <= rightRank ? leftToRight : rightToLeft;
      const backwardEdges = leftRank <= rightRank ? rightToLeft : leftToRight;

      const requestLabels = Array.from(
        new Set(
          forwardEdges
            .map((edge) => sanitizeEdgeLabel(edge.label))
            .filter((label): label is string => Boolean(label))
        )
      );
      const responseLabels = Array.from(
        new Set(
          backwardEdges
            .map((edge) => sanitizeEdgeLabel(edge.label))
            .filter((label): label is string => Boolean(label))
        )
      );

      const requestText = requestLabels.length > 0 ? requestLabels.join(' | ') : 'Request path';
      const responseText = responseLabels.length > 0 ? responseLabels.join(' | ') : 'Return path';

      const representative = forwardEdges[0] ?? pairEdges[0];
      const source = representative.source;
      const target = representative.target;

      flowEdges.push({
        id: `bidir-${source}-${target}`,
        type: 'directional',
        source,
        target,
        animated: pairEdges.some((edge) => edge.animated),
        markerStart: {
          type: MarkerType.ArrowClosed,
          color: '#c084fc',
        },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: '#c084fc',
        },
        style: {
          stroke: '#c084fc',
          strokeWidth: 2.4,
        },
        data: {
          displayLabel: `↔ Req: ${requestText} | Res: ${responseText}`,
          baseColor: '#c084fc',
          labelOffsetY: -12,
          curvature: 0.26,
        } as EdgeData,
      });
      return;
    }

    const oneWayEdges = leftToRight.length > 0 ? leftToRight : rightToLeft;
    const labels = Array.from(
      new Set(
        oneWayEdges
          .map((edge) => sanitizeEdgeLabel(edge.label))
          .filter((label): label is string => Boolean(label))
      )
    );

    const representative = oneWayEdges[0] ?? pairEdges[0];

    flowEdges.push({
      id: representative.id,
      type: 'directional',
      source: representative.source,
      target: representative.target,
      animated: oneWayEdges.some((edge) => edge.animated),
      markerEnd: {
        type: MarkerType.ArrowClosed,
        color: '#60a5fa',
      },
      style: {
        stroke: '#60a5fa',
        strokeWidth: 2.2,
      },
      data: {
        displayLabel: `→ ${labels.length > 0 ? labels.join(' | ') : 'Request'}`,
        baseColor: '#60a5fa',
        curvature: 0.22,
      } as EdgeData,
    });
  });

  return flowEdges;
};

const DirectionalEdge = ({
  id,
  sourceX,
  sourceY,
  sourcePosition,
  targetX,
  targetY,
  targetPosition,
  markerStart,
  markerEnd,
  style,
  data,
}: EdgeProps) => {
  const edgeData = (data ?? {}) as EdgeData;
  const [edgePath, labelX, labelY] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
    curvature: edgeData.curvature ?? 0.22,
  });

  const translateY = labelY + (edgeData.labelOffsetY ?? 0);

  return (
    <>
      <BaseEdge id={id} path={edgePath} markerStart={markerStart} markerEnd={markerEnd} style={style} />
      {edgeData.displayLabel ? (
        <EdgeLabelRenderer>
          <div
            className="rounded-md border border-slate-500/40 bg-slate-950/92 px-2 py-1 text-[10px] font-medium leading-snug text-slate-200 shadow-lg"
            style={{
              position: 'absolute',
              transform: `translate(-50%, -50%) translate(${labelX}px, ${translateY}px)`,
              pointerEvents: 'none',
              maxWidth: 300,
              whiteSpace: 'normal',
              textAlign: 'center',
            }}
          >
            {edgeData.displayLabel}
          </div>
        </EdgeLabelRenderer>
      ) : null}
    </>
  );
};

const CustomNode = ({ data }: { data: any }) => {
  const type = normalizeNodeType(data.type);
  const style = nodePalette[type];
  const Icon = nodeIcon[type];

  return (
    <div
      className="group min-w-[150px] rounded-xl border-2 px-3 py-2 shadow-2xl transition-transform duration-200 hover:scale-[1.02] backdrop-blur-md"
      style={{
        borderColor: style.border,
        backgroundColor: style.background,
        boxShadow: `0 0 20px -5px ${style.border}40`,
      }}
    >
      <Handle type="target" position={Position.Left} className="!h-1.5 !w-1.5 !border-0 !bg-slate-300" />

      {type === 'database' ? (
        <div className="mb-1.5">
          <div className="mx-auto h-1.5 w-[92%] rounded-full border border-amber-200/80 bg-amber-100/30" />
          <div className="mx-auto -mt-[1px] h-7 w-[92%] border-x border-amber-200/80 bg-amber-100/10" />
          <div className="mx-auto -mt-[1px] h-1.5 w-[92%] rounded-full border border-amber-200/80 bg-amber-100/30" />
        </div>
      ) : null}

      <div className="flex items-center justify-between gap-1.5">
        <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-300">{style.legend}</p>
        <span
          className="inline-flex items-center justify-center rounded-md border px-1 py-0.5"
          style={{ borderColor: style.border, backgroundColor: 'rgba(15,23,42,0.35)' }}
        >
          <Icon className="h-3 w-3" style={{ color: style.text }} />
        </span>
      </div>

      <div className="mt-1 text-xs font-semibold" style={{ color: style.text }}>
        {data.label}
      </div>

      <div className="mt-1.5 flex flex-wrap gap-1">
        {data.technology ? (
          <span className="rounded-md border border-slate-500/40 bg-slate-900/50 px-1.5 py-0.5 text-[9px] text-slate-200">
            {data.technology}
          </span>
        ) : null}
        {data.layer ? (
          <span className="rounded-md border border-slate-500/40 bg-slate-900/50 px-1.5 py-0.5 text-[9px] text-slate-300">
            {data.layer}
          </span>
        ) : null}
      </div>
      <Handle type="source" position={Position.Right} className="!h-1.5 !w-1.5 !border-0 !bg-slate-300" />
    </div>
  );
};

const nodeTypes = {
  custom: CustomNode,
};

const edgeTypes = {
  directional: DirectionalEdge,
};

export function DiagramCanvas() {
  const diagramMetadata = useDesignStore((state) => state.diagramMetadata);
  const setSelectedNode = useDesignStore((state) => state.setSelectedNode);
  const isAnimating = useDesignStore((state) => state.isAnimating);
  const setIsAnimating = useDesignStore((state) => state.setIsAnimating);

  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  useEffect(() => {
    if (!diagramMetadata) {
      return;
    }

    const rawNodes = (diagramMetadata.nodes ?? []) as RawDiagramNode[];
    const normalizedRawEdges = normalizeRawEdges((diagramMetadata.edges ?? []) as RawDiagramEdge[]);
    const { positions, rankById } = computeAutoLayout(rawNodes, normalizedRawEdges);

    const flowNodes: Node[] = rawNodes.map((node, index) => {
      const nodeType = normalizeNodeType(node.data?.type ?? node.type);
      const positioned = positions.get(node.id);

      return {
        id: node.id,
        type: 'custom',
        sourcePosition: Position.Right,
        targetPosition: Position.Left,
        position: positioned ?? {
          x: LAYOUT_MARGIN_X + (index % 4) * NODE_WIDTH,
          y: LAYOUT_MARGIN_Y + Math.floor(index / 4) * LAYOUT_Y_GAP,
        },
        data: {
          id: node.id,
          type: node.data?.type ?? node.type ?? nodeType,
          label: node.data?.label ?? node.id,
          technology: node.data?.technology,
          description: node.data?.description,
          layer: node.data?.layer,
        },
      };
    });

    const flowEdges: Edge[] = buildFlowEdges(normalizedRawEdges, rankById).filter(
      (edge) => Boolean(edge.source && edge.target)
    );

    setNodes(flowNodes);
    setEdges(flowEdges);
  }, [diagramMetadata, setEdges, setNodes]);

  const legendItems = useMemo(() => {
    return ['edge', 'gateway', 'service', 'database', 'cache', 'queue', 'async', 'ops'].map((type) => {
      const palette = nodePalette[type as NodeTypeKey];
      return {
        label: palette.legend,
        color: palette.border,
      };
    });
  }, []);

  const onConnect = useCallback(
    (params: Connection) => {
      setEdges((existingEdges) => addEdge({ ...params, type: 'directional' }, existingEdges));
    },
    [setEdges]
  );

  const onNodeClick = useCallback(
    (_event: React.MouseEvent, node: Node) => {
      setSelectedNode(node.data as any);
    },
    [setSelectedNode]
  );

  const animateDataFlow = async () => {
    if (isAnimating || edges.length === 0) {
      return;
    }

    setIsAnimating(true);

    for (let index = 0; index < edges.length; index += 1) {
      setEdges((existingEdges) =>
        existingEdges.map((edge, edgeIndex) => {
          const baseColor = ((edge.data as EdgeData | undefined)?.baseColor ?? '#64748b') as string;
          return {
            ...edge,
            animated: edgeIndex === index,
            style: {
              ...edge.style,
              stroke: edgeIndex === index ? '#38bdf8' : baseColor,
              strokeWidth: edgeIndex === index ? 3.4 : 2.2,
            },
          };
        })
      );

      await new Promise((resolve) => setTimeout(resolve, 700));
    }

    setEdges((existingEdges) =>
      existingEdges.map((edge) => {
        const baseColor = ((edge.data as EdgeData | undefined)?.baseColor ?? '#64748b') as string;
        return {
          ...edge,
          animated: false,
          style: {
            ...edge.style,
            stroke: baseColor,
            strokeWidth: 2.2,
          },
        };
      })
    );

    setIsAnimating(false);
  };

  if (!diagramMetadata) {
    return (
      <div className="flex flex-1 items-center justify-center bg-slate-950">
        <div className="flex flex-col items-center">
          <div className="relative mb-4 h-16 w-16">
            <div className="absolute inset-0 animate-ping rounded-full bg-cyan-500/20" />
            <div className="relative h-full w-full animate-spin rounded-full border-4 border-slate-800 border-t-cyan-500" />
          </div>
          <p className="animate-pulse text-sm font-medium tracking-wide text-slate-400">Generating system architecture...</p>
        </div>
      </div>
    );
  }

  return (
    <div id="diagram-canvas" className="relative h-full min-h-[620px] bg-slate-950">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={onNodeClick}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        fitView
        fitViewOptions={{ padding: 0.2, maxZoom: 1.15 }}
        minZoom={0.15}
        maxZoom={2.5}
      >
        <Background variant={BackgroundVariant.Dots} color="#334155" gap={24} size={1.5} />
        <MiniMap
          pannable
          zoomable
          className="!rounded-lg !border !border-slate-700 !bg-slate-900/90"
          nodeColor={(node) => nodePalette[normalizeNodeType(node.data?.type)].border}
          maskColor="rgba(15, 23, 42, 0.65)"
        />
        <Controls showInteractive className="!border-slate-700 !bg-slate-900/90 !text-slate-100" />

        <Panel position="top-left" className="rounded-lg border border-slate-700 bg-slate-900/90 p-3 shadow-xl">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-300">Legend</p>
          <div className="space-y-1.5">
            {legendItems.map((item) => (
              <div key={item.label} className="flex items-center gap-2 text-xs text-slate-300">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                <span>{item.label}</span>
              </div>
            ))}
          </div>

          <div className="mt-3 border-t border-slate-700/80 pt-2 text-[11px] text-slate-300">
            <p className="mb-1 font-semibold uppercase tracking-wide text-slate-400">Flow Semantics</p>
            <p>→ Unidirectional request path</p>
            <p>↔ Bidirectional request and return path</p>
          </div>
        </Panel>

        <Panel position="top-right" className="flex gap-2">
          <button
            onClick={animateDataFlow}
            disabled={isAnimating}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-white shadow-lg transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-600"
          >
            {isAnimating ? (
              <>
                <Square className="h-4 w-4" />
                Animating...
              </>
            ) : (
              <>
                <Play className="h-4 w-4" />
                Simulate Request Flow
              </>
            )}
          </button>
        </Panel>
      </ReactFlow>
    </div>
  );
}
